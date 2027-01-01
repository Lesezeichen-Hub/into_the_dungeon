// The audio clock keeps individual hits and echoes in time even between video frames.
window.createGameAudio = function createGameAudio(storageKey) {
  "use strict";
  const toggle = document.getElementById("sound-toggle");
  const slider = document.getElementById("volume");
  const atmosphere = document.getElementById("ambience");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let context, master, mix, noise, soundscape, currentScene, silence=false;
  let resuming=false;
  let muted = false;
  let volume = Number(slider.value);
  let ambience = Number(atmosphere.value);
  const recent = new Map();
  // Environmental gesture, then a short pitched signature for each discovery.
  const cues={
    evolve:["growl",98,147,196],rally:["squeak",554,440],raise:["choir",82,98,165],
    fuse:["gurgle",174,117,73],legend:["bell",294,440,587,880],curio:["drop",659,988],
    "pet-head":["breath",207,123],"pet-chest":["cutlery",392,587],
    "strain-albino":["drop",494,740],"strain-crystal":["crack",784,1046],
    "strain-fiend":["growl",130,98],"strain-pest":["gurgle",220,110],"strain-shade":["whisper",277,196],
    "mut-double":["growl",147,156,98],"mut-undying":["choir",98,147,196,233],
    "mut-brood":["rustle",466,415,370],"mut-blind":["knock",131,123],
    "mut-eater":["gurgle",185,98],"mut-shards":["crack",880,1175,698],
    "mut-mirror":["bell",494,740,494],"mut-rot":["breath",196,139,92],
    "wonder-dealer":["gurgle",330,247],"wonder-eye":["scrape",740,784],
    "wonder-throne":["bell",147,220,294],"wonder-door":["creak",110,82],
    "wonder-demon":["whisper",277,196,131],"wonder-twins":["choir",311,622,311],
    "wonder-bars":["chains",73,82],"wonder-supper":["cutlery",392,349,330],
    "wonder-maw":["growl",98,73],"world-gods":["bell",98,147,196,185],
    "world-skin":["gurgle",98,104,130],"world-fair":["squeak",554,415,659,622,440],
    "world-gears":["chains",131,262,131,392],"world-unborn":["paper",233,349,466,698],
    "world-garden":["rustle",392,494,659],"world-reverse":["choir",587,440,294,220,147]
  };

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isInteger(saved?.volume) && saved.volume > 0 && saved.volume <= 100) {
      volume = saved.volume;
      muted = saved.muted === true;
      if (Number.isInteger(saved.ambience) && saved.ambience >= 0 && saved.ambience <= 100) {
        ambience = saved.ambience;
      }
    }
  } catch { /* Private browsing can restrict storage. */ }

  function controls() {
    toggle.textContent = muted ? "Ton aus" : "Ton an";
    toggle.setAttribute("aria-pressed", String(!muted));
    toggle.title = muted ? "Ton einschalten" : "Ton ausschalten";
    slider.value = muted ? 0 : volume;
    slider.setAttribute("aria-valuetext", slider.value + " %");
    atmosphere.value = ambience;
    atmosphere.setAttribute("aria-valuetext", ambience + " %");
  }

  function unavailable() {
    toggle.disabled = slider.disabled = atmosphere.disabled = true;
    toggle.textContent = "Ton fehlt";
    toggle.title = "Dieser Browser konnte den Spielton nicht starten.";
    soundscape?.stop();
  }

  function setup() {
    context = new AudioEngine();
    master = context.createGain();
    master.gain.value = 0;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -12;
    limiter.ratio.value = 6;
    limiter.knee.value = 8;
    mix = context.createGain();
    mix.connect(limiter).connect(master).connect(context.destination);

    // A short, damped cave reflection. The feedback decays after each echo.
    const echo = context.createDelay();
    echo.delayTime.value = .174;
    const damp = context.createBiquadFilter();
    damp.frequency.value = 1640;
    const feedback = context.createGain();
    feedback.gain.value = .24;
    mix.connect(echo).connect(damp).connect(feedback);
    feedback.connect(echo);
    feedback.connect(limiter);

    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    soundscape=DungeonSoundscape.create(context,mix,limiter,feedback.gain,voice);
    context.onstatechange = resumeAudio;
  }

  // The OS can interrupt output while the game stays visible and idle.
  function resumeAudio() {
    if (resuming || muted || document.hidden || toggle.disabled) return;
    if (context.state !== "suspended" && context.state !== "interrupted") return;
    resuming=true;
    context.resume().catch(() => {
      // Some browsers require a fresh user gesture. Keep the controls usable.
    }).finally(() => { resuming=false; });
  }

  function start() {
    if (muted || document.hidden || toggle.disabled) return;
    try {
      if (!context) {
        setup();
        adjustVolume();
      }
      resumeAudio();
      if(currentScene && ambience) soundscape.update(currentScene, ambience);
      else soundscape.stop();
    } catch { unavailable(); }
  }

  function adjustVolume() {
    if (master) master.gain.setTargetAtTime(muted ? 0 : volume / 100, context.currentTime, .012);
  }

  function configure(level) {
    muted = level === 0;
    if (!muted) volume = level;
    controls();
    try { localStorage.setItem(storageKey, JSON.stringify({ volume, muted, ambience })); }
    catch { /* Changes still apply for this session. */ }
    if (muted) soundscape?.stop();
    else start();
    adjustVolume();
  }

  // Every voice has its own pitch sweep and click-free amplitude envelope.
  function voice(type, frequency, end, duration, level, delay = 0, attack = .005, pan=0, options={}) {
    const time = context.currentTime + delay;
    const hiss = type === "noise";
    const source = hiss ? context.createBufferSource() : context.createOscillator();
    let node = source;
    if (hiss) {
      source.buffer = noise;
      source.loop = true;
      node = context.createBiquadFilter();
      node.type = "bandpass";
      node.Q.value = options.q??.75;
      source.connect(node);
    } else source.type = type;
    node.frequency.setValueAtTime(frequency, time);
    node.frequency.exponentialRampToValueAtTime(end, time + duration);
    if(options.waver){
      // Drift in cents, with faster irregular vibration on strained creature calls.
      const {rate,depth}=options.waver;
      const cycle=rate*duration*2*Math.PI;
      const curve=Float32Array.from({length:192},(_,i)=>{
        const phase=cycle*i/191;
        return depth*(Math.sin(phase+.54*Math.sin(phase*.31))+.32*Math.sin(phase*1.76));
      });
      node.detune.setValueCurveAtTime(curve,time,duration);
    }
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(level, time + attack);
    if(options.hold)envelope.gain.setValueAtTime(level,time+options.hold);
    if(!options.sustain) envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    node.connect(envelope);
    const bus=options.bus??mix;
    if(pan&&context.createStereoPanner){
      const stereo=context.createStereoPanner();
      stereo.pan.value=pan;envelope.connect(stereo).connect(bus);
    }else envelope.connect(bus);
    if (hiss) source.start(time, Math.random());
    else source.start(time);
    if(!options.sustain) source.stop(time + duration);
    return source;
  }

  function chime(pitch, level, duration, delay = 0) {
    for (const [ratio, weight] of [[1, 1], [2.01, .46], [2.73, .21], [4.1, .12]]) {
      const hz = pitch * ratio;
      voice("sine", hz, hz * .997, duration / Math.sqrt(ratio), level * weight, delay);
    }
  }

  function scene(state,floor,maxHealth) {
    silence=state.status==="playing"&&state.level.phenomenon?.kind==="silence";
    currentScene=state.status==="playing"&&!silence?DungeonSoundscape.listen(state,floor,maxHealth):null;
    if(!soundscape)return;
    if(!currentScene||!ambience||muted||document.hidden||toggle.disabled)soundscape.stop();
    else soundscape.update(currentScene, ambience);
  }

  function step(state,floor){
    if(silence)return;
    if(!context||muted||toggle.disabled||document.hidden)return;
    DungeonSoundscape.step(voice,DungeonSoundscape.surface(state,floor));
  }

  function weapon(kind, impact, hit) {
    play(kind, 0, {impact, hit});
    if (hit) play("hit", impact);
  }

  function play(event, delay = 0, {impact, hit, equip} = {}) {
    if (Dungeon.weapons[event]?.boss) impact ??= .42 * Dungeon.weapons[event].duration / 1000;
    // Silver Silence suppresses the dungeon, including monsters using weapon sounds.
    if(silence && impact == null && !["scream","hit","critical","execution","equip","throw","bomb"].includes(event))return;
    if (!context || muted || toggle.disabled || document.hidden) return;
    // Crowds and key repeat can trigger many identical events within one frame.
    const time = context.currentTime;
    if (time - (recent.get(event) ?? -1) < .045) return;
    recent.set(event, time);
    if (impact != null || event === "bomb") soundscape.duck();
    const burst = (hz, end, length, level, offset = 0, attack) =>
      voice("noise", hz, end, length, level, delay + offset, attack);
    const tone = (hz, end, length, level, offset = 0, type = "sine") =>
      voice(type, hz, end, length, level, delay + offset);
    const notes = (pitches, spacing) => pitches.forEach((hz, i) => chime(hz, .105, .68, delay + i * spacing));
    if(Object.hasOwn(cues,event)){
      const [gesture,...pitches]=cues[event];
      DungeonSoundscape.gesture(voice,gesture,0,.8);
      notes(pitches,event.startsWith("world-")?.175:.092);
      return;
    }
    switch (event) {
      case "scream":
        burst(840,3800,.69,.15,0,.13);
        for(const hz of [448,471,911]){
          tone(hz*.65,hz,.22,.038,0,"sawtooth");
          tone(hz,hz*.34,.93,.041,.19,"triangle");
        }
        break;
      case "door":
        DungeonSoundscape.gesture(voice,currentScene?.kind==="flesh"?"growl":"creak",0);
        break;
      case "rubble":
        DungeonSoundscape.gesture(voice,"rubble",0);
        break;
      case "forge":
        for(const offset of [0,.17,.41]){
          burst(4100,440,.11,.21,offset);
          tone(217,85,.18,.19,offset,"triangle");
          chime(957,.074,.34,delay+offset);
        }
        break;
      case "bind":
        burst(160, 2400, .66, .32, 0, .12);
        tone(74, 296, .54, .16, 0, "triangle");
        notes([196, 233, 392], .12);
        break;
      case "bite":
        burst(950, 85, .21, .4);
        tone(133, 47, .28, .17, 0, "triangle");
        burst(3800, 670, .1, .32, .12);
        break;
      case "wither":
        burst(1400, 70, .69, .36);
        tone(233, 41, .7, .14, 0, "triangle");
        break;
      case "sword":
        burst(420, 4000, .29, .46, 0, .073);
        chime(876, .108, .48, .12);
        break;
      case "axe":
        burst(1700, 145, .48, .54, .03, .12);
        tone(155, 44, .29, .28, .23, "triangle");
        break;
      case "spear":
        burst(3500, 710, .23, .29);
        tone(640, 134, .14, .09, .11, "triangle");
        break;
      case "organ":
        for (let i = 0; i < 7; i++) {
          burst(3200, 460, .075, .32, i * .046);
          tone(280 + i * 32, 75, .12, .13, i * .046, "triangle");
        }
        break;
      case "hook":
        for (let i = 0; i < 7; i++) chime(780 + i % 3 * 233, .065, .15, delay + .065 * i);
        burst(2800, 330, .27, .23, .31);
        break;
      case "maw":
        burst(270, 1600, .98, .59, 0, .14);
        tone(83, 39, .87, .24, 0, "triangle");
        break;
      case "storm":
        for (let i = 0; i < 4; i++) {
          burst(5600, 250, .19, .4, i * .1);
          tone(970, 84, .1, .057, i * .1, "sawtooth");
        }
        tone(114, 38, .79, .29, .26);
        break;
      case "chalice":
      case "heal":
        for (let i = 0; i < 5; i++) tone(140 + 50 * i, 410 + 80 * i, .19, .09, .067 * i);
        if (event === "chalice") tone(184, 60, .8, .14, 0, "triangle");
        else chime(659, .09, .56, delay + .28);
        break;
      case "doom":
      case "bell":
        chime(event === "doom" ? 98 : 174.61, .26, 2.4, delay);
        tone(66, 42, .93, .2);
        break;
      case "eye":
        burst(850, 5800, .61, .2, 0, .13);
        notes([932, 1397, 1864, 2093], .07);
        break;
      case "wheel":
        tone(108, 367, .43, .071, 0, "sawtooth");
        tone(367, 84, .51, .08, .42, "sawtooth");
        for (let i = 0; i < 12; i++) burst(1830, 450, .095, .17, .068 * i);
        break;
      case "club":
        burst(360,1520,.42,.49,0,.15);
        tone(324,82,.31,.16,.07,"triangle");
        tone(150,33,.52,.31,impact);
        burst(1800,90,.33,.39,impact);
        // Splintering wood on contact.
        if(hit) for(const t of [0,.028,.071,.14]) burst(3100,380,.1,.26,impact+t);
        break;
      case "longbow":
        voice("triangle",183,390,.15,.13,delay,.074);
        for(const hz of [328,334,656]) tone(hz,hz*.77,.38,.106,.085,"triangle");
        burst(6900,740,.27,.33,.1);
        voice("sine",1730,720,.26,.055,delay+.1,.061,.42);
        chime(1244,.085,.64,delay+impact);
        if(hit) tone(410,115,.21,.17,impact,"triangle");
        break;
      case "chain":
        for(let i=0;i<6;i++){
          const at=delay+impact*i/5, pan=i*.28-.7;
          voice("noise",4100,940,.15,.28,at,.004,pan);
          for(const m of [1,1.57,2.69]){
            const hz=(i%2?784:1175)*m;
            voice("sine",hz,hz*.98,.34,.094/m,at,.003,pan);
          }
        }
        burst(530,2500,.26,.37,impact-.14,.1);
        chime(hit?294:587,.14,.81,delay+impact);
        break;
      case "gorgon":
        burst(2300,6400,.55,.3,0,.19);
        for(const hz of [630,651,1260]){
          voice("triangle",hz*.45,hz,.44,.063,delay,.14,0,{waver:{rate:11,depth:37},hold:impact});
          tone(hz,hz/2,.49,.079,impact,"triangle");
        }
        if(hit) for(let i=0;i<5;i++) chime(760+i*164,.054,.36,delay+impact+.034*i);
        break;
      case "labrys":
        for(const side of [-1,1]){
          const at=delay+(side<0?0:impact*.55);
          voice("noise",280,3400,.31,.45,at,.1,side*.7);
          voice("triangle",512,102,.28,.112,at,.077,side*.52);
        }
        chime(196,.18,.76,delay+impact);
        if(hit) chime(522,.099,.96,delay+impact+.035);
        break;
      case "fang":
        for(const hz of [122,241,367]){
          voice("triangle",hz*1.35,hz*.5,.41,.126,delay,.042,0,{waver:{rate:26,depth:157},hold:impact});
        }
        burst(880,210,.31,.39,0,.07);
        for(const t of [0,.039,.082]) burst(3150,150,.16,.35,impact+t);
        if(hit) tone(263,60,.22,.21,impact,"sawtooth");
        break;
      case "tendrils":
        for(const side of [-1,0,1]){
          const at=delay+.107*(side+1);
          voice("triangle",96+side*23,504,.27,.158,at,.063,side*.72);
          voice("noise",1350,184,.32,.37,at+.08,.042,side*.72);
          voice("sine",490,96,.23,.13,at+.14,.006,side*.72);
        }
        if(hit) burst(1800,75,.47,.36,impact);
        break;
      case "sabbath":
        for(const hz of [110,164,221]){
          voice("triangle",hz*.8,hz*1.5,.57,.063,delay,.16,0,{waver:{rate:5,depth:31},hold:impact});
        }
        burst(580,3100,.52,.23,0,.29);
        burst(1450,85,.75,.45,impact);
        tone(145,28,.58,.24,impact);
        if(hit) for(let i=0;i<7;i++) burst(3800,510,.12,.22,impact+i*.066);
        break;
      case "hand":
        for (const hz of [146.83, 220, 293.66, 369.99, 440]) {
          voice("triangle", hz * .985, hz, 1.95, .09, delay, .48);
        }
        burst(2200, 74, 1.16, .46, .71);
        tone(141, 37, .88, .33, .71);
        chime(587, .14, 1.45, delay + .76);
        break;
      case "throw":
        tone(421, 145, .35, .074);
        break;
      case "bomb":
        burst(2100, 81, .94, .64);
        tone(159, 32, .78, .43, 0, "triangle");
        break;
      case "equip":
        if (equip && Dungeon.weapons[equip]?.boss) {
          const pitch = {club:146, longbow:659, chain:466, gorgon:784, labrys:220, fang:110, tendrils:311, sabbath:174}[equip];
          burst(1600, 330, .18, .24);
          tone(pitch*.72, pitch, .16, .12, 0, "triangle");
          chime(pitch, .092, .44, delay+.08);
          break;
        }
        // Ordinary equipment shares the short latch sound.
      case "disarm":
        burst(3200, 900, .1, .14);
        chime(event === "equip" ? 640 : 1050, .043, .22, delay + .05);
        break;
      case "critical":
        burst(4800,550,.17,.22);
        tone(215,39,.32,.19,0,"triangle");
        chime(825,.055,.39,delay+.025);
        break;
      case "execution":
        burst(1950,92,.88,.36);
        tone(170,32,1.14,.33,0,"triangle");
        chime(73.42,.19,2.2,delay+.12);
        chime(110,.12,1.65,delay+.36);
        break;
      case "hit":
      case "hurt":
        burst(1450, 154, .22, .48);
        tone(event === "hurt" ? 117 : 184, 45, .29, .22, 0, "triangle");
        break;
      case "trap":
        burst(1100, 5100, .16, .35);
        chime(490, .11, .38, delay);
        break;
      case "torch": burst(3100, 240, .54, .43); break;
      case "omen": notes([440, 329.63, 220], .1); break;
      case "loot": notes([658, 988, 1318], .062); break;
      case "level": notes([293.66, 370, 440, 587.33], .105); break;
      case "descent": notes([220, 164.81, 110], .16); break;
      case "victory": notes([293.66, 440, 587, 740, 880, 1175], .145); break;
      case "defeat": tone(203, 38, 1.9, .21, .08, "triangle"); break;
    }
  }

  controls();
  if (!AudioEngine) unavailable();
  toggle.addEventListener("click", event => {
    configure(muted ? volume : 0);
    play("equip");
    if (event.detail > 0) toggle.blur();
  });
  slider.addEventListener("pointerup", () => slider.blur());
  slider.addEventListener("input", () => configure(Number(slider.value)));
  slider.addEventListener("change", () => play("equip"));
  atmosphere.addEventListener("pointerup", () => atmosphere.blur());
  atmosphere.addEventListener("input", () => {
    ambience = Number(atmosphere.value);
    configure(muted ? 0 : volume);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      soundscape?.stop();
      context?.suspend().catch(() => {
        if (!document.hidden) resumeAudio();
      });
    } else if (context) start();
  });
  function direction(p,e){
    if(silence)return;
    if(!context||muted||toggle.disabled||document.hidden)return;
    const pan=DungeonSoundscape.bearing(p,e);
    voice("noise",630,95,.47,.25,0,.03,pan);
    voice("triangle",116,42,.49,.11,0,.02,pan);
  }
  function clash(p,target,delay){
    if(silence)return;
    if(!context||muted||toggle.disabled||document.hidden)return;
    const pan=DungeonSoundscape.bearing(p,target);
    const distance=Math.hypot(target.x-p.x,target.y-p.y);
    const gain=1/(1+distance*.27);
    const at=Math.max(0,delay);
    const id="clash:"+Math.sign(pan);
    const time=context.currentTime+at;
    if(time-(recent.get(id)??-1)<.09)return;
    recent.set(id,time);
    voice("noise",3100,380,.21,gain*.31,at,.006,pan);
    voice("triangle",164,54,.24,gain*.15,at,.008,pan);
    voice("sine",890,870,.38,gain*.05,at,.003,pan);
  }
  // The cut, landing and final close-up share the film's clock. Route them
  // through one fade so skipping also silences notes that haven't started yet.
  function entrance(enemy){
    if(silence||muted||document.hidden||toggle.disabled||!context)return;
    const bus=context.createGain();
    bus.connect(mix);
    soundscape.duck();
    const score={
      baphomet:["choir","growl",65],medusa:["rustle","whisper",147],
      troll:["rubble","knock",49],centaur:["rustle","creak",110],
      krampus:["bell","chains",98],minotaur:["scrape","growl",55],
      oracle:["gurgle","choir",73],fenrir:["wind","crack",82],
      cathedral:["breath","moan",58],god:["choir","bell",123]
    };
    const [opening,accent,root]=score[enemy.kind]??["chains","growl",61];
    const emit=(type,hz,end,len,amp,delay=0,attack=.012,pan=0,options={})=>
      voice(type,hz,end,len,amp,delay,attack,pan,{...options,bus});
    const length=BossEntrance.duration/1000;
    const gesture=(id,at,pan)=>DungeonSoundscape.gesture((type,hz,end,len,amp,delay,...args)=>
      emit(type,hz,end,len,amp,at*length+(delay??0),...args),id,pan,.76);
    gesture(opening,0,-.38);
    emit("triangle",root*.49,root,2.38,.10,0,.68);
    emit("noise",120,enemy.kind==="medusa"?6200:870,2.27,.22,0,1.92);
    if(enemy.kind==="baphomet")emit("noise",2400,90,2.9,.37,.31,.43);
    if(enemy.kind==="centaur"||enemy.kind==="minotaur")for(let i=0;i<8;i++){
      emit("triangle",142,49,.16,.12,.32+i*.217,.006,.75-i*.16);
    }
    if(enemy.kind==="medusa")for(const side of [-1,1]){
      emit("noise",3700,6200,1.15,.18,side<0?.29:1.04,.26,side*.71,{q:3});
    }
    gesture(accent,.33,.32);
    emit("sine",132,32,1.1,.36,.48*length);
    emit("noise",1900,87,.68,.36,.48*length);
    gesture(enemy.kind==="fenrir"?"moan":enemy.kind==="medusa"?"breath":"growl",.51,0);
    for(const ratio of [1,1.5,2.01,3])emit("triangle",root*ratio*1.04,root*ratio,1.45,.12/ratio,.68*length);
    if(enemy.affix&&cues["mut-"+enemy.affix])gesture(cues["mut-"+enemy.affix][0],.68,0);
    return ()=>bus.gain.setTargetAtTime(0,context.currentTime,.012);
  }
  return { start, scene, play, weapon, direction, step, clash, entrance };
};
