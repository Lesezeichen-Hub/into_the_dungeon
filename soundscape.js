// A snapshot of the audible world. No calls to the expedition's random generator.
window.DungeonSoundscape = (() => {
  "use strict";
  const {directions, key, isFloor, sections, entrance}=Dungeon;
  function roomAt({level,player:p},floor){
    return sections[level.sections?.[p.y][p.x]]??entrance(floor);
  }

  function surface(state,floor){
    const {level:l,player:p}=state;
    if(l.upper)return "wood";
    const tile=l.props.find(t=>t.x===p.x&&t.y===p.y&&["water","bones","blood"].includes(t.type));
    if(tile)return tile.type;
    const {architecture,style}=roomAt(state,floor);
    if(architecture==="lake")return p.x===l.start.x||p.y%6===0?"wood":"water";
    return ({library:"wood",abyss:"wood",feast:"cloth",ice:"ice",bones:"bones",
      flesh:"blood",woods:"earth",forest:"earth",ichor:"blood",gulletHall:"blood",ossuary:"bones",
      stacks:"wood",mine:"wood",spores:"earth",web:"cloth"})[architecture]??(style==="none"?"stone":"earth");
  }

  function bearing(p,t){
    const [dx,dy]=directions[p.dir],x=t.x-p.x,y=t.y-p.y;
    return .9*(y*dx-x*dy)/Math.max(1,Math.hypot(x,y));
  }

  function listen(state,floor,maxHealth){
    const {level:l,player:p}=state;
    const room=roomAt(state,floor);
    const kind=room.architecture??(room.style==="none"?"stone":room.style);
    const doors=new Map(l.props.filter(t=>t.type==="door"||t.type==="barricade").map(t=>[key(t.x,t.y),t]));
    let door;
    // Follow open passages around corners. A door or a wall cuts the direct sound path.
    const queue=[{x:p.x,y:p.y,d:0}],paths=new Map([[key(p.x,p.y),0]]);
    for(let i=0;i<queue.length;i++){
      const {x,y,d}=queue[i];
      if(d===7)continue;
      for(const [a,b] of directions){
        const id=key(x+a,y+b);
        if(paths.has(id)||!isFloor(l,x+a,y+b))continue;
        if(doors.has(id)){
          if(!door&&d<3)door={d:d+1,pan:bearing(p,doors.get(id))};
          continue;
        }
        queue.push({x:x+a,y:y+b,d:d+1});
        paths.set(id,d+1);
      }
    }
    function nearest(list,range,valid){
      let best;
      for(const t of list){
        if(!valid(t))continue;
        const d=paths.get(key(t.x,t.y));
        if(d<=range&&(!best||d<best.d))best={d,pan:bearing(p,t),kind:t.kind??t.type??"torch"};
      }
      return best;
    }
    const foe=nearest(l.enemies,7,e=>e.hp>0&&!e.iced&&!e.frozen);
    const fire=nearest([...l.torches,...l.props],4,t=>!t.type||t.type==="forge"||t.type==="fire");
    const health=p.health/maxHealth;
    const dark=l.phenomenon?.kind==="night"||floor.theme==="ink"&&!p.light;
    const threat=foe?Math.max(0,1-(foe.d-1)/5):0;
    return {kind,theme:floor.theme,foe,fire,door,threat,dark,health,
      space:Math.min(1,(room.height-1)*.25+(l.upper?.2:0)),
      pressure:Math.max(threat*.74,Math.max(0,1-health)*.56,dark?.55:0)};
  }

  // Stereo impulse response with early reflections and a darker diffuse tail.
  function hall(context,mix,output){
    const rate=context.sampleRate;
    const response=context.createBuffer(2,Math.floor(rate*2.7),rate);
    for(let channel=0;channel<2;channel++){
      const data=response.getChannelData(channel);
      let lp=0;
      for(let i=Math.floor(rate*.036);i<data.length;i++){
        const t=i/rate;
        lp+=(Math.random()*2-1-lp)*(.33/(1+t*4));
        data[i]=lp*Math.exp(-2.2*t)*Math.min(1,(t-.036)*25);
      }
      for(const t of [.042,.073,.12,.19])data[Math.floor(rate*(t+channel*.008))]+=1.7-t*5;
    }
    const reverb=context.createConvolver(),send=context.createGain();
    reverb.buffer=response;
    send.gain.value=0;
    mix.connect(send).connect(reverb).connect(output);
    return send.gain;
  }

  const sounds={
    feast:["cutlery","creak","whisper"], bones:["rattle","choir","bell"], glass:["bell","choir","whisper"],
    flesh:["breath","gurgle","moan"], ice:["crack","wind","drop"], abyss:["wind","creak","moan"],
    forest:["rustle","drop","gurgle"], woods:["rustle","creak","wind"], roots:["creak","rustle"],
    fungi:["drop","gurgle"],wild:["rustle","creak","drop"], library:["paper","whisper","creak"],
    prison:["chains","moan","rattle"],city:["creak","bell","wind"],lake:["drop","wind","gurgle"],
    ichor:["choir","breath","gurgle"],stacks:["paper","creak","whisper"],web:["rustle","squeak","creak"],
    mine:["rubble","chains","drop"],ossuary:["rattle","choir"],spores:["rustle","gurgle","drop"],
    stars:["wind","bell","choir"],foundry:["chains","rubble","crack"],
    inverted:["choir","bell","moan"],gulletHall:["gurgle","breath","moan"],
    tentacles:["gurgle","whisper","choir","breath"],stone:["chains","drop","creak","whisper","moan","rubble"]
  };
  const creatures={
    rat:"squeak",slime:"gurgle",skeleton:"rattle",sentinel:"chains",digger:"chains",swarm:"rustle",
    confessor:"whisper",faceless:"breath",twin:"whisper",thief:"rattle",god:"choir",cathedral:"moan",
    troll:"growl",centaur:"creak",krampus:"chains",medusa:"rustle",minotaur:"breath",fenrir:"growl",oracle:"gurgle",baphomet:"choir"
  };
  const pitch={gallows:73.42,ink:55,iron:61.74,moss:82.41,ember:65.41};
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const range=(a,b)=>a+Math.random()*(b-a);

  // The sounds are made of short gestures. Detune and space the partials anew each time.
  function gesture(emit,name,pan,gain=1){
    const k=range(.85,1.14);
    const tone=(f,end,len,amp,delay=0,attack=.008,type="sine")=>
      emit(type,f*k,end*k,len,amp*gain,delay,attack,pan);
    const air=(f,end,len,amp,delay=0,attack=.03,q=1)=>
      emit("noise",f*k,end*k,len,amp*gain,delay,attack,pan,{q});
    switch(name){
      case "knock":
        for(const at of [0,.28,range(.72,1.08)]){
          tone(171,66,.32,.1,at,.006,"triangle");
          air(640,170,.28,.22,at,.004);
        }
        break;
      case "rubble":
        air(165,64,2.4,.4,0,.24);
        tone(74,38,1.73,.11,0,.14,"triangle");
        for(let i=0;i<8;i++){
          const at=range(.15,1.46);
          air(range(880,3100),260,.28,.17,at,.003);
          tone(range(208,486),115,.13,.045,at);
        }
        break;
      case "chains":case "cutlery":case "rattle":{
        const metal=name!=="rattle",base=name==="chains"?540:name==="cutlery"?1170:320;
        let at=0;
        for(let i=0;i<5;i++){
          const f=base*range(.91,1.08);
          air(3200,620,.145,.16,at,.002);
          for(const m of [1,1.59,2.67])tone(f*m,f*m*.986,metal?.49:.086,.023/m,at,.003);
          at+=range(.045,.21);
        }
        break;
      }
      case "breath":case "whisper":{
        const hiss=name==="whisper";
        air(390,980,1.85,.21,0,.54,2.4);
        for(let i=0;i<3;i++){
          const at=i*.29;
          air(hiss?3900:1300,620,.54,.093,at,.13,3);
          air(770,1800,.61,.09,at+.076,.15,6);
        }
        break;
      }
      case "growl":case "moan":case "choir":{
        const growl=name==="growl",choir=name==="choir";
        const f=k*(growl?65:choir?198:143),len=growl?1.65:4.7;
        for(const m of choir?[1,1.014,1.49,2.035]:[1,2.02,3.015,4.07]){
          const end=f*m*(choir?1.044:.68);
          const waver={rate:growl?17:range(3.2,5.6),depth:growl?145:31};
          emit("triangle",f*m,end,len,.037*gain/m,range(0,.1),len*.25,pan,{waver,hold:len*.44});
        }
        air(470,130,len,.21,0,len*.28,3);
        air(1070,590,len,.12,0,len*.35,5);
        break;
      }
      case "scrape":{
        const base=range(143,227);
        for(const m of [1,1.018,2.68,4.32]){
          const waver={rate:range(.53,1.3),depth:range(28,66)};
          emit("triangle",base*m,base*m*1.24,5.8,.019*gain/m**.6,0,2.7,pan,{waver});
        }
        air(560,1740,4,.099,.12,2.4,6);
        air(2100,450,3,.109,1.8,.61,4);
        break;
      }
      case "wind":
        air(180,720,5,.22,0,1.6,2);
        air(640,245,4,.09,.9,1.4,9);
        break;
      case "bell":
        for(const m of [1,2.03,2.68,4.11])tone(123*m,122*m,5/m**.5,.064/m);
        break;
      case "paper":case "rustle":
        for(let i=0;i<6;i++)air(name==="paper"?3400:1540,range(550,2700),.39,.075,i*.137,.067);
        break;
      case "creak":
        for(let i=0;i<9;i++){
          const f=177+75*Math.sin(.51*i)+range(0,23);
          tone(f,f*.94,.29,.031,i*.094,.029,"triangle");
          air(720,350,.16,.12,i*.094,.012,4);
        }
        break;
      case "crack":
        air(4400,390,.54,.28,0,.003);
        tone(155,40,.95,.095);
        for(let i=0;i<5;i++)tone(1600+i*289,920+i*110,.42,.025,i*.06);
        break;
      case "squeak":
        tone(1430,2210,.17,.036,0,.04,"triangle");
        tone(2060,1150,.19,.021,.12,.02);
        break;
      case "drop":case "gurgle":{
        const wet=name==="gurgle";
        for(let i=0;i<(wet?7:2);i++){
          const f=wet?range(80,212):range(430,760);
          tone(f,f*2.38,.19,wet?.057:.063,i*(wet?.087:.62),.011);
          air(980,320,.19,.075,i*(wet?.087:.62),.007);
        }
        break;
      }
    }
  }

  function step(voice,material,delay=0){
    const k=range(.9,1.1);
    const hit=(f,to,len,level,offset=0,type="noise")=>voice(type,f*k,to*k,len,level,delay+offset);
    hit(material==="wood"?143:103,48,.16,material==="cloth"?.062:.11,0,"sine");
    switch(material){
      case "wood":
        hit(440,140,.18,.23);hit(232,164,.21,.062,.032,"triangle");hit(810,320,.24,.1,.07);
        break;
      case "earth":case "cloth":
        hit(460,160,.24,.22);hit(2100,690,.19,material==="earth"?.19:.06,.042);
        break;
      case "ice":case "bones":
        hit(1100,430,.19,.19);
        for(let i=0;i<4;i++){
          const f=range(710,1600)*(material==="ice"?1.9:.54);
          hit(3500,620,.09,.13,i*.034);hit(f,f*.87,material==="ice"?.28:.12,.029,i*.034,"sine");
        }
        break;
      case "water":case "blood":
        hit(1220,310,.32,.26);
        for(let i=0;i<3;i++){
          const f=range(90,240)*(material==="water"?2:1);
          hit(f,f*2,.14,.053,i*.041,"sine");
        }
        break;
      default:
        hit(645,125,.22,.32);hit(2100,680,.12,.09,.06);
    }
  }

  function create(context,mix,output,echo,voice){
    const hallGain=hall(context,mix,output);
    const bed=context.createGain();
    bed.gain.value=0;
    bed.connect(mix);
    function channel(){
      const input=context.createGain(),pan=context.createStereoPanner?.();
      if(pan)input.connect(pan).connect(bed);
      else input.connect(bed);
      return {input,pan};
    }
    const stalker=channel(),flame=channel();
    const voices=new Set();
    function send(bus){
      return (type,f,end,len,amp,delay,attack,pan,options)=>{
        const source=voice(type,f,end,len,amp,delay,attack,pan,{...options,bus});
        voices.add(source);
        source.onended=()=>voices.delete(source);
      };
    }
    const ambient=send(bed),monster=send(stalker.input),fire=send(flame.input);
    let timer,scene,previous,beat=0;
    let droneAt=0,eventAt=0,foeAt=0,fireAt=0,heartAt=0,musicAt=0,dreadAt=0;
    const target=(param,value,speed=.18)=>param.setTargetAtTime(value,context.currentTime,speed);
    function move(channel,point,amount){
      target(channel.input.gain,point?amount:0,.085);
      if(channel.pan&&point)target(channel.pan.pan,point.pan,.06);
    }
    function update(next){
      if(next===scene)return;
      const now=context.currentTime;
      const fresh=!scene||scene.theme!==next.theme;
      if(fresh||next.kind!==scene.kind){
        eventAt=fresh?now+.85:Math.min(eventAt,now+range(.45,1.4));
        if(fresh){
          droneAt=now;
          dreadAt=now+range(2.4,4);
        }
      }
      if(fresh||next.space!==scene.space){
        target(hallGain,.13+.62*next.space);
        target(echo,.105+.125*next.space);
      }
      if(next.dark&&!scene?.dark)dreadAt=now+.25;
      if(next.door&&!scene?.door)eventAt=Math.min(eventAt,now+.65);
      if(next.foe&&next.foe.kind!==scene?.foe?.kind)foeAt=Math.min(foeAt,now+.42);
      if(!scene?.threat&&next.threat)musicAt=now;
      if(next.health<.32&&(!scene||scene.health>=.32))heartAt=now;
      move(stalker,next.foe,next.foe?1.18-.124*next.foe.d:0);
      move(flame,next.fire,next.fire?1-.19*next.fire.d:0);
      scene=next;
      if(timer==null){
        target(bed.gain,1,.1);
        tick();
      }
    }
    function tick(){
      const now=context.currentTime;
      const {kind,theme,dark,foe,health,pressure,threat}=scene;
      const root=pitch[theme]??65.41;
      if(now>=droneAt){
        const pan=range(-.63,.63);
        const ratio=pick([1,1,1.498,.75,1.189]);
        const f=root*ratio;
        const wind=kind==="abyss"||kind==="ice"||kind==="woods"||kind==="stars";
        // Crossfade long, beating overtones instead of restarting on every step.
        ambient("triangle",root,root*.992,10,.046,0,2.4,-pan,{hold:5});
        ambient("sine",f*2,f*1.98,9,.022,0,2,pan,{hold:4});
        ambient("sine",f*2+1.24,f*2.013,9,.017,0,2.4,-pan,{hold:4});
        ambient("noise",wind?420:190,wind?920:370,9,wind?.113:.078,0,2.3,pan,{hold:4,q:2});
        ambient("noise",wind?690:490,170,8,.117,0,2.6,-pan,{hold:4,q:4});
        droneAt=now+range(4.6,5.5);
      }
      if(now>=dreadAt){
        const sound=dark?"whisper":pick(["moan","scrape","breath","choir"]);
        gesture(ambient,sound,range(-.88,.88),.8+.26*pressure);
        dreadAt=now+range(14,26)-pressure*7;
      }
      if(now>=eventAt){
        const pool=[...(sounds[kind]??sounds.stone)];
        if(theme==="gallows")pool.push("bell","choir");
        if(theme==="ink")pool.push("drop",dark?"whisper":"drop");
        if(dark)pool.push("breath","whisper");
        if(scene.door&&previous!=="knock"&&Math.random()<.54){
          previous="knock";
          gesture(ambient,previous,scene.door.pan,.86-.13*scene.door.d);
        }else{
          previous=pick(pool.filter(sound=>sound!==previous));
          gesture(ambient,previous,pick([-1,1])*range(.27,.91),range(.68,1.06));
        }
        eventAt=now+range(5,10)-pressure*2;
      }
      if(foe&&now>=foeAt){
        gesture(monster,creatures[foe.kind]??"growl",0);
        foeAt=now+range(3.2,6.6);
      }
      if(scene.fire&&now>=fireAt){
        fire("noise",430,170,1.3,.085,0,.24);
        for(let i=0;i<3;i++)fire("noise",range(1400,4500),490,.075,range(.031,.085),i*.25+range(0,.15));
        fireAt=now+range(.72,1.48);
      }
      if(health<.32&&now>=heartAt){
        const seconds=.54+health*.98;
        ambient("sine",108,43,.26,.136,0,.028);
        ambient("sine",87,39,.32,.11,seconds*.26,.025);
        heartAt=now+seconds;
      }
      if(now>=musicAt){
        // Schedule only a single beat ahead so threat changes never queue a whole bar.
        const combat=threat>0;
        const notes=combat?[1,1,1.06,1,1.5,1.33,1.19,.75]:[1,1.5,2,1.78,1.19,1.5,1,.75];
        const f=root*notes[beat%8];
        if(combat||beat%2===0)ambient("triangle",f,f*.994,combat?.79:2.4,combat?.058:.028,0,combat?.037:.27);
        if(combat&&beat%2===0)ambient("sine",118,36,.29,.062+threat*.041,0,.008);
        if(beat%4===0)ambient("sine",f*3,f*3.018,2.1,.021,0,.13,range(-.5,.5));
        beat++;
        musicAt=now+(combat?.47-.16*threat:1.04-.33*pressure);
      }
      const next=Math.min(musicAt,eventAt,droneAt,dreadAt,foe?foeAt:Infinity,scene.fire?fireAt:Infinity,health<.32?heartAt:Infinity);
      timer=setTimeout(tick,Math.min(250,Math.max(15,(next-now)*1000)));
    }
    function stop(){
      if(timer==null)return;
      clearTimeout(timer);
      timer=null;
      target(bed.gain,0,.025);
      for(const source of voices)source.stop(context.currentTime+.13);
      voices.clear();
      scene=null;
      beat=droneAt=eventAt=foeAt=fireAt=heartAt=musicAt=dreadAt=0;
    }
    return {update,stop};
  }
  return {listen,surface,bearing,create,step,gesture};
})();
