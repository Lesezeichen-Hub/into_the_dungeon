(() => {
  "use strict";
  // A wind-up targets one square. The next turn resolves against that square,
  // even when a save, freeze or a retreat separates the two actions.
  const myths={
    troll:{name:"Bergtroll",hp:24,damage:4,gold:32,range:2,bonus:4,move:"Keulenschlag",sound:"rubble",
      detail:"Hebt eine eisenbeschlagene Holzkeule. Geh einen Schritt zurück, bevor sie den Boden spaltet.",
      titles:["Steinfaust","der Brückenbrecher","vom Grauen Grat","Felszahn"]},
    centaur:{name:"Zentaur",hp:25,damage:4,gold:36,range:5,bonus:2,move:"Jagdschuss",sound:"spear",
      detail:"Zielt mit dem Langbogen fünf Felder weit. Verlasse das anvisierte Feld vor dem Schuss.",
      titles:["Pfeilwind","der Letzte der Herde","aus dem Dornhain","Eisenhuf"]},
    krampus:{name:"Krampus",hp:28,damage:4,gold:39,range:3,bonus:2,move:"Kettenhieb",sound:"hook",
      detail:"Schwingt seine Schellenkette über drei Felder. Ein Treffer raubt zusätzlich bis zu fünf Gold.",
      titles:["Rutenhand","Glockenfluch","der Wintergast","Rußzunge"]},
    medusa:{name:"Medusa",hp:26,damage:4,gold:43,range:4,bonus:4,move:"Steinblick",sound:"eye",
      detail:"Ihr Blick versteinert das Blut. Dreh dich weg oder wechsle das Feld, sobald ihre Schlangen zischen.",
      titles:["Schlangenhaar","die Marmorbraut","aus dem Spiegel","Smaragdblick"]},
    minotaur:{name:"Minotaurus",hp:33,damage:5,gold:46,range:4,bonus:4,move:"Hornstoß",sound:"axe",charge:true,
      detail:"Stürmt durch gerade Gänge. Weiche aus und nutze seine Erholung nach dem Ansturm.",
      titles:["Bronzestirn","der Irrende","Labyrinthherr","Axt des Königs"]},
    fenrir:{name:"Fenrir",hp:32,damage:5,gold:50,range:3,bonus:3,move:"Risssprung",sound:"bite",charge:true,
      detail:"Springt aus drei Feldern Entfernung zu. Nach seinem Sprung muss er einen Zug verschnaufen.",
      titles:["Mondfresser","der Entfesselte","Frostfang","vom Ende der Zeit"]},
    oracle:{name:"Tiefenorakel",hp:36,damage:5,gold:56,range:4,bonus:3,move:"Tentakelritual",sound:"bind",
      detail:"Die Augen im Saal folgen dir. Seine Fangarme treffen auch diagonal. Verlasse das markierte Feld.",
      titles:["der Schlafende","hinter den Sternen","der Tiefe entrissen","aus der grünen Nacht"]},
    baphomet:{name:"Baphomet",hp:42,damage:6,gold:66,range:4,bonus:4,move:"Schwarze Flamme",sound:"maw",
      detail:"Beschwört auch diagonal Höllenfeuer. Weiche der Rune aus. Seine Flammen schmelzen jede Rüstung.",
      titles:["der gehörnte Richter","Sabbatherr","mit der schwarzen Flamme","Schwur der Asche"]}
  };
  Object.assign(Dungeon.bestiary,myths);
  const isMyth=kind=>Object.hasOwn(myths,kind);
  function clearLine(l,e,t,blocked,range){
    const dx=t.x-e.x,dy=t.y-e.y,n=Math.max(Math.abs(dx),Math.abs(dy));
    if(!n||n>range||dx&&dy&&!(["oracle","baphomet"].includes(e.kind)&&Math.abs(dx)===Math.abs(dy)))return false;
    const free=(x,y)=>Dungeon.isFloor(l,x,y)&&!blocked(x,y);
    const sx=Math.sign(dx),sy=Math.sign(dy);
    for(let i=1;i<=n;i++){
      const x=e.x+i*sx,y=e.y+i*sy;
      if(!free(x,y)||sx&&sy&&(!free(x-sx,y)||!free(x,y-sy)))return false;
      if(i<n&&(l.enemies.some(o=>o.hp>0&&Dungeon.at(o,x,y))))return false;
    }
    return true;
  }
  function special(s,e,{blocked,log,sound,damage}){
    const m=myths[e.kind],p=s.player,l=s.level;
    if(e.recover){delete e.recover;return true;}
    const guards=Chronicle.guards(s);
    const clear=t=>clearLine(l,e,t,blocked,m.range);
    if(e.aimAt){
      const target=e.aimAt;
      delete e.aimAt;
      e.cooldown=2;
      if(!clear(target)){log(m.move+" prallt ab.");return true;}
      const dx=Math.sign(target.x-e.x),dy=Math.sign(target.y-e.y);
      if(m.charge){
        const from={x:e.x,y:e.y};
        while(!Dungeon.at(e,target.x,target.y)){
          const x=e.x+dx,y=e.y+dy;
          if(Dungeon.at(p,x,y)||guards.some(g=>Dungeon.at(g,x,y)))break;
          e.x=x;e.y=y;
        }
        Impacts.launch(e,from);
        e.recover=true;
      }
      Visions.effect(e,"attack");
      sound.play(m.sound);
      const turned=e.kind==="medusa"&&!Expedition.facing(l,p,e);
      if(!Dungeon.at(p,target.x,target.y)||turned){log(m.move+" verfehlt dich.");return true;}
      if(s.meta.mode==="divine"){log(m.move+" verpufft.");return true;}
      const armor=e.kind==="baphomet"?0:Chronicle.values(s).armor;
      const amount=Math.max(1,m.damage+m.bonus+(s.meta.mode==="endless"?Math.floor(s.depth/2):0)-armor);
      const stolen=e.kind==="krampus"?Math.min(p.gold,5):0;
      p.gold-=stolen;
      damage(amount,m.move+" · −"+amount+" LP"+(stolen?" · −"+stolen+" Gold":""));
      return true;
    }
    if(e.cooldown){e.cooldown--;return false;}
    if(!clear(p)||guards.some(g=>Math.abs(g.x-e.x)+Math.abs(g.y-e.y)===1))return false;
    e.aimAt={x:p.x,y:p.y};
    sound.play("omen");
    log(m.name+" holt aus · "+m.move+"!");
    return true;
  }
  window.Myths={all:myths,isMyth,special};
})();
