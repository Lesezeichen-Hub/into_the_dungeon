// The audio clock keeps individual hits and echoes in time even between video frames.
window.createGameAudio = function createGameAudio(storageKey) {
  "use strict";
  const toggle = document.getElementById("sound-toggle");
  const slider = document.getElementById("volume");
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  let context, master, mix, noise, combat=false, madness=0, speech;
  let theme, timer, playing = false, beat = 0;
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
    clearTimeout(timer);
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
      if (!timer && playing) ambience();
    } catch { unavailable(); }
  }

  function adjustVolume() {
    if (master) master.gain.setTargetAtTime(muted ? 0 : volume / 100, context.currentTime, .012);
  }

  function configure(level) {
    silenceVoice();
    muted = level === 0;
    if (!muted) volume = level;
    controls();
    try { localStorage.setItem(storageKey, JSON.stringify({ volume, muted })); }
    catch { /* Changes still apply for this session. */ }
    if (muted) {
      clearTimeout(timer);
      timer = null;
    } else start();
    adjustVolume();
  }

  // Every voice has its own pitch sweep and click-free amplitude envelope.
  function voice(type, frequency, end, duration, level, delay = 0, attack = .005, pan=0) {
    const time = context.currentTime + delay;
    const hiss = type === "noise";
    const source = hiss ? context.createBufferSource() : context.createOscillator();
    let node = source;
    if (hiss) {
      source.buffer = noise;
      source.loop = true;
      node = context.createBiquadFilter();
      node.type = "bandpass";
      node.Q.value = .75;
      source.connect(node);
    } else source.type = type;
    node.frequency.setValueAtTime(frequency, time);
    node.frequency.exponentialRampToValueAtTime(end, time + duration);
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(level, time + attack);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    node.connect(envelope);
    if(pan&&context.createStereoPanner){
      const stereo=context.createStereoPanner();
      stereo.pan.value=pan;envelope.connect(stereo).connect(mix);
    }else envelope.connect(mix);
    if (hiss) source.start(time, Math.random());
    else source.start(time);
    source.stop(time + duration);
  }

  function chime(pitch, level, duration, delay = 0) {
    for (const [ratio, weight] of [[1, 1], [2.01, .46], [2.73, .21], [4.1, .12]]) {
      const hz = pitch * ratio;
      voice("sine", hz, hz * .997, duration / Math.sqrt(ratio), level * weight, delay);
    }
  }

  function ambience() {
    const pitch = { gallows: 73.42, ink: 55, iron: 61.74, moss: 82.41, ember: 65.41 }[theme];
    const interval = [1, 1.5, 1.19, 1, 1.498, 1.122, 1, .75][beat % 8];
    voice("triangle", pitch, pitch * .996, 8, .048, 0, 1.8);
    voice("sine", pitch * 2 * interval, pitch * 2.01 * interval, 7, .036, .2, 1.5);
    voice("noise", 230, 550, 6, .067, 0, 1.4);
    if (theme === "ink") {
      const drop = 560 + 250 * Math.random();
      voice("sine", drop, drop * 2, .22, .051, 1 + Math.random());
    } else if (theme === "gallows" && beat % 3 === 0) {
      chime(146.84, .04, 4.3, .4);
    } else if (beat % 2 === 0) {
      voice("noise", 2900, 650, .53, .037, .9);
    }
    const tempo=combat?.32:.5;
    const tune=combat?[1,1,1.06,1,1.5,1.33,1.19,.75]:[1,1.5,2,1.78,1.19,1.5,1,.75];
    tune.forEach((v,i)=>{
      const f=pitch*v*(beat%2?1:1.5);
      voice("triangle",f,f*(1+madness*.001*Math.sin(i)),tempo*2,.045,i*tempo,.04);
      if(combat&&i%2===0)voice("sine",105,38,.22,.11,i*tempo);
      if(i%3===0)chime(f*3,.018,1.1,i*tempo);
    });
    beat++;
    timer = setTimeout(ambience, tempo*8000);
  }

  function scene(nextTheme, active, danger, insanity) {
    combat=danger;madness=insanity;
    if (theme === nextTheme && active === playing) return;
    silenceVoice();
    theme = nextTheme;
    playing = active;
    beat = 0;
    clearTimeout(timer);
    timer = null;
    if (context && !muted && playing && !document.hidden && !toggle.disabled) ambience();
  }

  function play(event, delay = 0) {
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
      case "hand":
        for (const hz of [146.83, 220, 293.66, 369.99, 440]) {
          voice("triangle", hz * .985, hz, 1.95, .09, delay, .48);
        }
        burst(2200, 74, 1.16, .46, .71);
        tone(141, 37, .88, .33, .71);
        chime(587, .14, 1.45, delay + .76);
        break;
      case "bomb":
        tone(421, 145, .35, .074);
        burst(2100, 81, .94, .64, .32);
        tone(159, 32, .78, .43, .32, "triangle");
        break;
      case "step":
        burst(590 + Math.random() * 180, 125, .22, .32);
        burst(2100, 680, .12, .09, .06);
        tone(104 + Math.random() * 10, 48, .15, .11);
        break;
      case "equip":
      case "disarm":
        burst(3200, 900, .1, .14);
        chime(event === "equip" ? 640 : 1050, .043, .22, delay + .05);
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
      silenceVoice();
      clearTimeout(timer);
      timer = null;
      context?.suspend().catch(unavailable);
    } else if (context) start();
  });
  function direction(p,e){
    if(!context||muted||toggle.disabled||document.hidden)return;
    const [dx,dy]=Dungeon.directions[p.dir];
    const pan=Math.sign((e.y-p.y)*dx-(e.x-p.x)*dy);
    voice("noise",630,95,.47,.25,0,.03,pan*.9);
    voice("triangle",116,42,.49,.11,0,.02,pan*.9);
  }
  function silenceVoice(){
    if(speech)window.speechSynthesis?.cancel();
    speech=null;
  }
  function whisper(){
    if(!context||muted||toggle.disabled||document.hidden)return;
    // Keep the game offline even when the OS offers network-backed voices.
    const synth=window.speechSynthesis;
    const voiceDE=synth?.getVoices().find(v=>v.localService&&/^de(-|$)/i.test(v.lang));
    if(voiceDE&&!synth.speaking&&!synth.pending){
      const words=["Hinter dir.","Schau mich an.","Sie hören dich.","Geh tiefer."];
      const phrase=new SpeechSynthesisUtterance(words[Math.floor(Math.random()*words.length)]);
      phrase.voice=voiceDE;
      phrase.lang=voiceDE.lang;
      phrase.rate=.72;phrase.pitch=.45;phrase.volume=volume*.002;
      phrase.onend=phrase.onerror=()=>{if(speech===phrase)speech=null;};
      speech=phrase;synth.speak(phrase);
    }
    for(let i=0;i<6;i++){
      const hz=[1700,460,2700,900,410,1300][i];
      voice("noise",hz,hz*.65,.31,.085,i*.15,.06,i*.36-.9);
    }
  }
  return { start, scene, play,direction,whisper };
};
