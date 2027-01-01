// The seed fixes sites and bloodlines. All changes during play live in the run.
window.Depths=(()=>{
  "use strict";
  const {bestiary,at,key,randomFor}=Dungeon;
  const {boss,guards,free}=Chronicle;
  const realms={
    gods:["Friedhof der Götter","ossuary","troll",["skeleton","digger"],"Zahn des Schöpfers","Versteinerte Götter weinen Knochen. Alle sieben Züge erhebt sich ein Skelett."],
    skin:["Stadt unter der Haut","ichor","baphomet",["jaws","swarm"],"Puls der Stadt","Das Pflaster heilt alle sechs Züge verwundete Gegner."],
    fair:["Schwarzer Jahrmarkt","feast","krampus",["thief","mimic"],"Maske des Gauklers","Ein Taschenspieler vertauscht alle acht Züge zwei Gegner."],
    gears:["Uhrwerk der Verdammten","foundry","minotaur",["sentinel","skeleton"],"Ewiges Zahnrad","Jeder vierte Zug hält die Maschinen und ihre Wächter an."],
    unborn:["Bibliothek der ungeborenen Dinge","stacks","oracle",["faceless","confessor"],"Erste Seite","Jede geöffnete Truhe entlässt einen Namenlosen."],
    garden:["Garten des Todes","spores","centaur",["slime","eater"],"Samen der Tollkirsche","Blüten hinterlassen alle sechs Züge Giftgas neben dir."],
    reverse:["Umgekehrte Welt","inverted","medusa",["twin","slime"],"Umkehrprisma","Jeder sechste Zug schleudert Gegner um ein Feld von dir weg."]
  };
  const events={
    dealer:["Der Aderlass","4 LP gegen zwei Tränke und ein Zombieherz"],
    eye:["Das Deckenauge","Seinen Blick erwidern und die Karte enthüllen"],
    throne:["Der leere Thron","Platz nehmen und die Leibwache herausfordern"],
    door:["Der hungrige Mund","8 Gold für einen Durchgang ins Ungewisse"],
    demon:["Der friedliche Dämon","Eine Bombe gegen einen Waffensegen für diese Expedition"],
    twins:["Spiegelkabinett","Drei feindliche Abbilder erwecken"],
    bars:["Hinter den Stäben","Dem Riesen folgen und sein Versteck plündern"],
    supper:["Das letzte Bankett","Heilen und die Toten wecken"],
    maw:["Der Raum atmet","Dem Schlund seine Beute entreißen"]
  };
  const mutations={
    double:["Zweikopf","Speit zusätzlich alle vier Züge Säure in drei Feldern Reichweite."],
    undying:["Wiedergänger","Steht einmal mit halber Kraft wieder auf."],
    brood:["Brutmutter","Setzt beim Tod bis zu fünf Madenschwärme frei."],
    blind:["Blinder","Folgt nur hörbaren Schritten, Waffen und Lockrufen. Warte oder drehe dich lautlos."],
    eater:["Verschlinger","Frisst benachbarte Gegner und heilt sich."],
    shards:["Splitterleib","Zerfällt beim Tod in drei kleine Abbilder."],
    mirror:["Spiegelhaut","Kopiert Reichweite und Kraft deiner Waffe mit einem Zug Verzögerung."],
    rot:["Fäulnis","Hinterlässt bei Bewegung Giftgas."]
  };
  const strains={
    albino:["Albino","Regeneriert alle drei Züge 2 LP.","#fff1c7"],
    pest:["Pestbrut","Hinterlässt giftige Wolken.","#b1e63b"],
    crystal:["Kristall","Der erste Treffer wird um sechs Schaden abgeschwächt.","#60ecff"],
    shade:["Schatten","Springt in deine Nähe.","#bc7af9"],
    fiend:["Dämon","Setzt seinen Standort in Brand.","#ff5024"]
  };
  const natives={gods:"Götzenwache",skin:"Hautweber",fair:"Pestclown",gears:"Uhrwerksknecht",
    unborn:"Tintenbrut",garden:"Wandelwurzel",reverse:"Deckenläufer"};
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const pick=(obj,rng)=>{const ids=Object.keys(obj);return ids[Math.floor(rng()*ids.length)];};
  const known=(table,k)=>typeof k==="string"&&Object.hasOwn(table,k);
  function options(){
    return DUNGEON_CONFIG.depths??{};
  }
  function floor(base,id){
    const [name,architecture,leader,enemies]=realms[id];
    return {...base,name,architecture,theme:"iron",width:19,height:21,boss:leader,enemies,
      hall:false,monsters:8,treasures:5,weapon:null,traps:4,torches:7,variety:true};
  }
  function mark(s,e,index){
    const rng=randomFor([s.seed,s.depth,s.meta.seal,s.meta.wave,s.meta.realm,index,e.kind,e.x,e.y,"mutant"].join("|"));
    if(s.meta.realm&&!boss(e.kind))e.native=s.meta.realm;
    if(e.kind==="digger"&&rng()<.5)e.necro=true;
    if(boss(e.kind)){
      e.affix=pick(mutations,rng);
    }else if(!e.gilded&&!e.variant&&rng()<(options().strainChance??.14)){
      e.strain=pick(strains,rng);
    }
  }
  function prepare(s){
    const {meta:m,level:l}=s;
    if(m.mode==="editor"||m.mode==="arena")return;
    if(m.realm){
      l.realm=m.realm;
      l.enemies[0].keeper=true;
    }
    for(const level of [l,l.other])level?.enemies.forEach((e,i)=>mark(s,e,i));
    const rng=randomFor("wonders|"+[s.seed,s.depth,m.seal,m.secret].join("|"));
    const cells=free(l,l.start,3).sort((a,b)=>a.d-b.d);
    const add=(type,id)=>{
      if(!cells.length)return;
      const {x,y}=cells.splice(Math.floor(rng()*Math.min(18,cells.length)),1)[0];
      l.props.push({x,y,type,site:id});
    };
    if(!m.secret&&rng()<(options().portalChance??.14))add("veil",pick(realms,rng));
    if(rng()<(options().eventChance??.32))add("wonder",pick(events,rng));
  }
  function label(e){
    return [mutations[e.affix]?.[0],strains[e.strain]?.[0],e.fused?"Chimäre":"",e.necro?"Nekromant":"",natives[e.native],
      e.victories>=2?"Elite":e.victories?"Veteran":"",e.fragment?"Splitter":""].filter(Boolean).map(t=>t+" · ").join("");
  }
  function title(t){
    if(t.type==="veil")return "Portal · "+realms[t.site][0];
    const [name,action]=events[t.site];
    return name+" · "+action;
  }
  function validEnemy(e){
    return (e.affix===undefined||boss(e.kind)&&known(mutations,e.affix))
      &&(e.vitality===undefined||Number.isSafeInteger(e.vitality)&&e.vitality>=0)
      &&(e.native===undefined||known(realms,e.native)&&!boss(e.kind))
      &&(e.necro===undefined||e.necro===true&&e.kind==="digger")
      &&(e.strain===undefined||!boss(e.kind)&&known(strains,e.strain))
      &&(e.echo===undefined||e.affix==="mirror"&&known(Dungeon.weapons,e.echo))
      &&["revived","called","fused","broken","keeper","fragment"].every(k=>e[k]===undefined||e[k]===true)
      &&(e.victories===undefined||Number.isInteger(e.victories)&&e.victories>=0&&e.victories<=3);
  }
  function validSite(t){
    return t.type==="veil"?known(realms,t.site):t.type==="wonder"?known(events,t.site):t.site===undefined;
  }
  // Old saves only recorded the number of victories. Feeding and fusion can
  // grant very different amounts, so keep permanent HP separate from wounds.
  const promotionHP=[0,4,14,18];
  const canRoar=(e,turns,distance)=>e.victories>=2&&turns%4===0&&distance<=2;
  const vitality=e=>e.vitality??promotionHP[e.victories??0];
  function strengthen(e,amount){
    e.vitality=vitality(e)+amount;
    e.hp+=amount;
  }
  function promote(e,log,sound,mealHP=0){
    const feeding=mealHP>0;
    if(boss(e.kind)||!feeding&&e.victories>=3)return;
    const wins=e.victories??0;
    strengthen(e,feeding?mealHP:promotionHP[wins+1]-promotionHP[wins]);
    e.growth=Math.min(12,(e.growth||0)+1);
    if(e.victories>=3)return;
    e.victories=wins+1;
    sound.play("evolve");
    log(label(e)+bestiary[e.kind].name+" steigt auf!");
  }
  function create({current,adventure:a,damage,log,sound,collection}){
    const say=(text,fx)=>{log(text);sound.play(fx);};
    const grant=(type,id)=>collection.archive.unlock(type,id);
    function spaces(origin,radius=4){
      const s=current(),l=s.level;
      return free(l,origin).filter(t=>t.d<=radius&&!at(t,s.player.x,s.player.y)&&
        !guards(s).some(g=>at(t,g.x,g.y)));
    }
    function summon(origin,kind,n=1,change=()=>{}){
      let count=0;
      for(const t of spaces(origin,6).slice(0,n)){
        const e=a.spawn(kind,t);
        if(e){change(e);count++;}
      }
      return count;
    }
    function use(t){
      const s=current(),{level:l,meta:m,player:p}=s;
      if(t.type==="veil"&&m.secret)return;
      const id=t.site;
      if(t.type==="wonder"&&!a.divine()){
        if(id==="dealer"&&p.health<=4)return log("Der Händler verlangt mehr als vier verbleibende LP.");
        if(id==="door"&&p.gold<8)return log("Der Mund verlangt acht Gold.");
        if(id==="demon"&&!p.bombs)return log("Der Dämon verlangt eine Bombe.");
      }
      l.props.splice(l.props.indexOf(t),1);
      if(t.type==="veil"){
        m.realm=id;
        a.portal();
        grant("worlds",id);
        say(realms[id][5],"world-"+id);
        return;
      }
      grant("events",id);
      collection.archive.find(s,"wonder",id);
      sound.play("wonder-"+id);
      switch(id){
        case "dealer": damage(4,"Aderlass · −4 LP");p.potions+=2;p.hearts++;log("Zwei Tränke und ein schlagendes Herz.");break;
        case "eye":
          l.grid.forEach((row,y)=>row.forEach((v,x)=>{l.seen[key(x,y)]=true;}));
          log("Du siehst durch die Augen des Gewölbes.");break;
        case "throne":p.gold+=38;summon(p,"sentinel",2);log("38 Gold. Die Leibwache kniet vor keinem Sterblichen.");break;
        case "door":
          if(!a.divine())p.gold-=8;
          if(m.secret){p.hearts+=2;log("Aus dem Schlund fallen zwei Herzen.");}
          else {
            const ids=Object.keys(realms);
            m.realm=ids[a.rand(ids.length)];
            a.portal();grant("worlds",m.realm);say(realms[m.realm][5],"world-"+m.realm);
          }
          break;
        case "demon":if(!a.divine())p.bombs--;m.blessed=true;log("Schwarze Glut · +2 Waffenschaden bis zum Ende des Laufs.");break;
        case "twins":summon(p,"twin",3);log("Drei Spiegel reißen. Die Abbilder greifen an.");break;
        case "bars":p.gold+=28;p.bombs+=2;log("Der Riese zieht weiter. +28 Gold und zwei Bomben.");break;
        case "supper":a.heal(16);summon(p,"skeleton",4);log("Die Gäste erheben sich.");break;
        case "maw":
          l.feeding=12;
          summon(p,"jaws",2);p.hearts++;log("Zwölf Züge lang schnappt der Boden nach dir!");break;
      }
    }
    function trail(e,pos){
      const l=current().level;
      if(!l.props.some(t=>t.type==="gas"&&at(t,pos.x,pos.y))){
        l.props.push({type:"gas",x:pos.x,y:pos.y,ttl:4});sound.play(e?.strain==="pest"?"strain-pest":"mut-rot");
      }
    }
    function shift(e,paths,canMove){
      const s=current(),{level:l,player:p,turns}=s;
      if(e.iced)return false;
      const d=paths.get(key(e.x,e.y))??Infinity;
      const close=()=>l.enemies.find(t=>t!==e&&t.hp>0&&!boss(t.kind)&&!t.iced&&distance(t,e)===1);
      const hurt=(n,text)=>damage(n,text+" · −"+n+" LP");
      if(e.necro&&d<=5&&turns%3===0){
        const dead=l.props.filter(t=>t.type==="corpse"&&distance(t,e)<=5).slice(0,2);
        for(const t of dead){
          const raised=a.spawn(t.kind??"skeleton",t);
          if(raised){strengthen(raised,4);l.props.splice(l.props.indexOf(t),1);}
        }
        if(dead.length){say("Der Nekromant ruft die Toten zurück.","raise");return true;}
      }
      if(e.affix==="blind"){
        const lure=s.meta.lure;
        const target=lure??(l.noiseUntil>=turns?p:null);
        if(!target)return true;
        if(lure&&!at(p,lure.x,lure.y)&&!at(e,lure.x,lure.y)){
          const path=Dungeon.distances(l,lure.x,lure.y,10);
          const dest=spaces(e,1).find(t=>path.get(key(t.x,t.y))<path.get(key(e.x,e.y)));
          if(dest)Object.assign(e,{x:dest.x,y:dest.y});
          return true;
        }
        if(d>1&&d<Infinity&&canMove){
          const dest=spaces(e,1).find(t=>paths.get(key(t.x,t.y))===d-1);
          if(dest)Object.assign(e,{x:dest.x,y:dest.y});
        }
        if(d===1){
          sound.play("mut-blind");hurt(bestiary[e.kind].damage,"Blinder Hieb");
        }
        return true;
      }
      if(e.affix==="double"&&d<=3&&turns%4===0){
        sound.play("mut-double");hurt(3,"Der zweite Kopf speit Säure");
        if(s.status!=="playing")return true;
      }
      if(e.affix==="mirror"){
        const copy=e.echo;
        e.echo=p.weapon;
        const w=Dungeon.weapons[copy];
        if(w&&turns%3===0&&d<=Math.min(5,w.range??5)){
          sound.play("mut-mirror");sound.play(copy);
          hurt(Math.min(7,Math.ceil((w.damage??14)/2)),"Gespiegelt · "+w.name);
          return true;
        }
      }
      if(e.affix==="eater"&&e.hp<bestiary[e.kind].hp+15){
        const meal=close();
        if(meal){
          e.hp+=Math.min(10,meal.hp);meal.hp=0;a.death(meal,false);
          say("Der Verschlinger heilt sich an seiner Beute.","mut-eater");return true;
        }
      }
      if(boss(e.kind))return false;
      if(d>5||e.hunter||e.march)return false;
      if(e.strain==="albino"&&turns%3===0&&e.hp<bestiary[e.kind].hp){
        e.hp+=2;sound.play("strain-albino");
      }
      if(e.strain==="shade"&&d>2&&turns%4===0){
        const spot=spaces(p,1)[0];
        if(spot){e.x=spot.x;e.y=spot.y;sound.play("strain-shade");return true;}
      }
      if(e.strain==="fiend"&&turns%5===0){
        l.props.push({x:e.x,y:e.y,type:"fire",ttl:3});sound.play("strain-fiend");
      }
      if(canRoar(e,turns,d)){
        sound.play("evolve");hurt(3,"Schlachtruf der Elite");return true;
      }
      if(!e.called&&e.hp<=bestiary[e.kind].hp*.35&&d<=3&&a.rand(3)===0){
        e.called=true;
        const spot=spaces(e,1).find(t=>distance(p,t)>distance(p,e));
        if(spot){e.x=spot.x;e.y=spot.y;}
        if(summon(e,"skeleton",1,t=>{t.called=true;})){
          say("Ein Verwundeter ruft Verstärkung.","rally");return true;
        }
      }
      if(!e.fused&&turns%4===0){
        const other=close();
        if(other&&!other.fused&&!other.hunter&&!other.march&&!other.stolen&&!other.stolenGold&&a.rand(6)===0){
          e.fused=true;strengthen(e,other.hp);other.hp=0;
          e.growth=(e.growth||0)+2;
          say("Zwei Leiber verschmelzen zur Chimäre.","fuse");return true;
        }
      }
      return false;
    }

    function fallen(e){
      const s=current();
      if(e.affix==="brood")summon(e,"swarm",5);
      if(e.affix==="shards")summon(e,"twin",3,t=>{t.fragment=true;t.hp=7;});
      if(e.strain==="pest")trail(e,e);
      if(e.affix)sound.play("mut-"+e.affix);
      if(e.keeper&&s.meta.realm){
        const id=s.meta.realm;
        grant("legends",id);
        s.player.gold+=50;
        say(realms[id][4]+" geborgen · +50 Gold","legend");
      }
      if(e.victories>=2){s.player.gold+=20;log("Eliteprämie · +20 Gold");}
      collection.archive.kill(s,e);
    }
    function tick(){
      const s=current(),{level:l,turns,player:p}=s;
      if(l.feeding){
        if(--l.feeding%3===0){sound.play("wonder-maw");damage(2,"Der Schlund beißt zu · −2 LP");}
        if(!l.feeding)delete l.feeding;
      }
      if(!l.realm||s.status!=="playing")return;
      const live=l.enemies.filter(e=>e.hp>0&&!boss(e.kind));
      switch(l.realm){
        case "gods":if(turns%7||live.length>=10||!summon(p,"skeleton"))return;break;
        case "skin":
          if(turns%6)return;
          for(const e of live)if(e.hp<bestiary[e.kind].hp)e.hp+=3;
          break;
        case "fair":{
          if(turns%8||live.length<2)return;
          const [a,b]=live;
          [a.x,a.y,b.x,b.y]=[b.x,b.y,a.x,a.y];break;
        }
        case "gears":
          if(turns%4)return;
          for(const e of live)e.frozen=Math.max(e.frozen||0,1);
          break;
        case "garden":{
          if(turns%6)return;
          const spot=spaces(p,1)[0];if(spot)trail(null,spot);
          break;
        }
        case "reverse":
          if(turns%6)return;
          for(const e of live){
            const t=spaces(e,1).find(t=>distance(t,p)>distance(e,p));
            if(t){e.x=t.x;e.y=t.y;}
          }
          break;
        default:return;
      }
      sound.play("world-"+l.realm);
    }
    return {shift,fallen,use,tick,trail,summon};
  }
  return {realms,events,mutations,strains,natives,known,floor,prepare,mark,label,title,validSite,validEnemy,vitality,canRoar,promote,create};
})();
