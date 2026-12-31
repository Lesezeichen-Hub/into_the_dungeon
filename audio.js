// The audio clock keeps individual hits and echoes in time even between video frames.
window.createGameAudio = function createGameAudio(storageKey) {
  "use strict";
  const toggle = document.getElementById("sound-toggle");
  const slider = document.getElementById("volume");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let context, master, mix, noise, soundscape, currentScene, silence=false;
  let muted = false;
  let volume = Number(slider.value);
  const recent = new Map();

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Number.isInteger(saved?.volume) && saved.volume > 0 && saved.volume <= 100) {
      volume = saved.volume;
      muted = saved.muted === true;
    }
  } catch { /* Private browsing can restrict storage. */ }

  function controls() {
    toggle.textContent = muted ? "Ton aus" : "Ton an";
    toggle.setAttribute("aria-pressed", String(!muted));
    toggle.title = muted ? "Ton einschalten" : "Ton ausschalten";
    slider.value = muted ? 0 : volume;
    slider.setAttribute("aria-valuetext", slider.value + " %");
  }

  function unavailable() {
    toggle.disabled = slider.disabled = true;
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
  }

  function start() {
    if (muted || document.hidden || toggle.disabled) return;
    try {
      if (!context) {
        setup();
        adjustVolume();
      }
      if (context.state === "suspended" || context.state === "interrupted") {
        context.resume().catch(unavailable);
      }
      if(currentScene)soundscape.update(currentScene);
    } catch { unavailable(); }
  }

  function adjustVolume() {
    if (master) master.gain.setTargetAtTime(muted ? 0 : volume / 100, context.currentTime, .012);
  }

  function configure(level) {
    muted = level === 0;
    if (!muted) volume = level;
    controls();
    try { localStorage.setItem(storageKey, JSON.stringify({ volume, muted })); }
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
    envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    node.connect(envelope);
    const bus=options.bus??mix;
    if(pan&&context.createStereoPanner){
      const stereo=context.createStereoPanner();
      stereo.pan.value=pan;envelope.connect(stereo).connect(bus);
    }else envelope.connect(bus);
    if (hiss) source.start(time, Math.random());
    else source.start(time);
    source.stop(time + duration);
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
    if(!currentScene||muted||document.hidden||toggle.disabled)soundscape.stop();
    else soundscape.update(currentScene);
  }

  function step(state,floor){
    if(silence)return;
    if(!context||muted||toggle.disabled||document.hidden)return;
    DungeonSoundscape.step(voice,DungeonSoundscape.surface(state,floor));
  }

  function play(event, delay = 0) {
    if(silence&&event!=="scream")return;
    if (!context || muted || toggle.disabled || document.hidden) return;
    // Crowds and key repeat can trigger many identical events within one frame.
    const time = context.currentTime;
    if (time - (recent.get(event) ?? -1) < .045) return;
    recent.set(event, time);
    const burst = (hz, end, length, level, offset = 0, attack) =>
      voice("noise", hz, end, length, level, delay + offset, attack);
    const tone = (hz, end, length, level, offset = 0, type = "sine") =>
      voice(type, hz, end, length, level, delay + offset);
    const notes = (pitches, spacing) => pitches.forEach((hz, i) => chime(hz, .105, .68, delay + i * spacing));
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
        burst(420, 4000, .28, .34, 0, .065);
        chime(876, .065, .42, .12);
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
        burst(450,95,.38,.42,0,.12);
        tone(148,31,.46,.32,.23);
        burst(1350,90,.33,.32,.24);
        break;
      case "longbow":
        tone(290,85,.18,.16,.08,"triangle");
        burst(6900,740,.27,.25,.1);
        chime(1244,.08,.54,delay+.22);
        break;
      case "chain":
        for(let i=0;i<5;i++){
          burst(4100,940,.12,.19,.075*i);
          chime(i%2?784:1175,.055,.23,delay+.075*i);
        }
        break;
      case "gorgon":
        burst(2300,6400,.55,.23,0,.19);
        for(const hz of [630,651,1260])tone(hz,hz/2,.45,.05,.22,"triangle");
        break;
      case "labrys":
        for(const t of [0,.16])burst(280,2450,.26,.38,t,.11);
        chime(196,.17,.57,delay+.3);
        break;
      case "fang":
        tone(185,47,.34,.12,0,"sawtooth");
        for(const t of [.09,.14,.18])burst(1900,150,.13,.26,t);
        break;
      case "tendrils":
        for(let i=0;i<6;i++)tone(64+i*19,290-i*32,.21,.095,.075*i,"triangle");
        burst(780,85,.47,.29,.26);
        break;
      case "sabbath":
        tone(59,166,.38,.2,0,"triangle");
        burst(1450,85,.63,.54,.27);
        tone(145,28,.58,.28,.3);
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
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      soundscape?.stop();
      context?.suspend().catch(unavailable);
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
  return { start, scene, play, direction, step, clash };
};
