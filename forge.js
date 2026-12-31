(() => {
  "use strict";
  const {directions,at,isFloor,key}=Dungeon;
  const materials={bone:"Knochensplitter",venom:"Giftdrüse",ember:"Glutkern"};
  const recipes={
    sword:{name:"Aderlass",cost:{bone:2},color:"#ff475c",detail:"Die Wunde blutet 3 Züge lang für je 3 Schaden."},
    axe:{name:"Henkerflug",cost:{bone:2,ember:1},color:"#ffad4c",detail:"Wirf die Axt 4 Felder weit. Beim Rückflug trifft sie die Reihe erneut mit halbem Schaden. Der Rundhieb bleibt."},
    spear:{name:"Berstspitze",cost:{bone:1,ember:2},color:"#ff793b",detail:"Am ersten Treffer explodiert die Spitze. Das Ziel und direkt benachbarte Gegner erleiden 8 Extraschaden."},
    organ:{name:"Natternzähne",cost:{venom:2},color:"#b2ff59",detail:"Die Zähne vergiften ihr Ziel für 4 Züge mit je 2 Schaden."},
    hook:{name:"Galgenstrom",cost:{ember:1,bone:1},color:"#83ceff",detail:"Vor dem Heranziehen trifft ein Stromschlag das Ziel und seine direkten Nachbarn für 6 Extraschaden."},
    maw:{name:"Schwarzbrand",cost:{ember:2,venom:1},color:"#cf71ff",detail:"Schwarzes Feuer brennt auf allen Getroffenen 2 Züge lang für je 4 Schaden."},
    storm:{name:"Gewitterkranz",cost:{ember:2},color:"#908bff",detail:"Der Blitz trifft bis zu 6 Gegner und springt jeweils bis zu 3 Felder weiter."},
    chalice:{name:"Blutbund",cost:{venom:1,bone:1},color:"#ff5794",detail:"Entzieht bis zu 10 LP. Jeder Begleiter heilt zusätzlich um bis zu 5 LP. Heilverbote gelten weiterhin."},
    bell:{name:"Mauerbrecher",cost:{bone:2,ember:1},color:"#ffe49c",detail:"Radius 3. Wer gegen eine Wand oder Tür prallt, erleidet 14 statt 4 Aufprallschaden."},
    eye:{name:"Zwillingsfrost",cost:{venom:1,ember:1},color:"#75fff7",detail:"Ein zweiter Strahl friert den nächsten Gegner in der Schusslinie oder im Umkreis von 2 Feldern um das erste Ziel ein."},
    wheel:{name:"Dritte Schneide",cost:{bone:2,venom:1},color:"#ffbb8c",detail:"Das Rad durchsägt die gesamte Reihe ein drittes Mal."},
    hand:{name:"Feuergericht",cost:{ember:3,bone:1,venom:1},color:"#ffcf53",detail:"Nach dem Urteil regnet 3 Züge lang Feuer im markierten Bereich. Gegner darin verlieren je Zug 8 LP."},
    club:{name:"Bergsturz",cost:{bone:3,ember:1},color:"#ecae65",detail:"16 Aufprallschaden. Überlebende werden für einen Zug betäubt."},
    longbow:{name:"Sternschnuppe",cost:{ember:2,venom:1},color:"#8cdaff",detail:"Der Pfeil durchbohrt sein erstes Ziel und trifft auch das zweite."},
    chain:{name:"Zehnt des Teufels",cost:{bone:2,ember:2},color:"#ffb137",detail:"Die Kette reicht vier Felder weit. Jeder Todesstoß bringt 12 Gold extra."},
    gorgon:{name:"Marmortod",cost:{venom:3,bone:1},color:"#8cff65",detail:"Beim Zerschmettern der Starre entstehen 24 statt 12 Extraschaden."},
    labrys:{name:"Labyrinthspalter",cost:{bone:3,ember:2},color:"#ff8049",detail:"Die Schneide reicht sechs Felder weit. Jeder weitere Treffer erhält +8 Schaden."},
    fang:{name:"Mondhunger",cost:{venom:2,bone:2},color:"#50ffe0",detail:"Ein Todesstoß heilt 8 LP und der Biss verursacht drei Züge lang Blutungen."},
    tendrils:{name:"Tausend Arme",cost:{venom:2,ember:2},color:"#47ffc2",detail:"Fünf Arme erreichen Ziele auf bis zu sechs Feldern Wegstrecke."},
    sabbath:{name:"Höllenkreis",cost:{ember:3,venom:2},color:"#ff4192",detail:"Der Feuerball erfasst alle Gegner im Umkreis von zwei Feldern."}
  };
  const fresh=()=>({parts:{bone:0,venom:0,ember:0},made:[],off:[]});
  function valid(f,owned){
    if(!f||!f.parts||!Array.isArray(f.made)||!Array.isArray(f.off))return false;
    const unique=a=>new Set(a).size===a.length;
    return Object.keys(materials).every(id=>Number.isSafeInteger(f.parts[id])&&f.parts[id]>=0)
      &&unique(f.made)&&unique(f.off)&&f.made.every(id=>Object.hasOwn(recipes,id)&&owned.includes(id))
      &&f.off.every(id=>f.made.includes(id));
  }
  function active(s,id){
    const f=s.meta?.forge;
    return Boolean(f?.made.includes(id)&&!f.off.includes(id));
  }
  function place(l){
    if(l.upper)l=l.other;
    if(l.props.some(t=>t.type==="forge"))return;
    const {x,y}=l.start;
    const occupied=[...l.props,...l.items,...l.traps,...l.enemies,...(l.stairs??[]),l.exit];
    const spot=[1,3,2,0].map(i=>({x:x+directions[i][0],y:y+directions[i][1]}))
      .find(t=>isFloor(l,t.x,t.y)&&!occupied.some(o=>at(o,t.x,t.y)))??l.start;
    l.props.push({x:spot.x,y:spot.y,type:"forge"});
  }
  function nearby({level:l,player:p}){
    const [dx,dy]=directions[p.dir];
    return l.props.some(t=>t.type==="forge"&&(at(t,p.x,p.y)||at(t,p.x+dx,p.y+dy)));
  }
  // Material drops do not consume the random sequence for loot and monsters.
  function collect(s,enemy){
    const {parts}=s.meta.forge;
    if(Chronicle.boss(enemy.kind)){
      for(const id of Object.keys(materials))parts[id]++;
      return "Alle drei Schmiedeteile";
    }
    const id=["rat","slime","jaws","swarm","eater"].includes(enemy.kind)?"venom":
      ["sentinel","confessor","faceless","mimic","twin"].includes(enemy.kind)?"ember":"bone";
    parts[id]++;
    return materials[id];
  }
  const partPrice=8;
  function missing(s,id){
    const {parts}=s.meta.forge;
    return Object.entries(recipes[id].cost).reduce((total,[k,n])=>total+Math.max(0,n-parts[k]),0);
  }
  function available(s){
    return s.meta.mode==="divine"||nearby(s);
  }
  function supply(s,id){
    const f=s.meta.forge;
    if(s.status!=="playing"||!nearby(s)||!s.player.owned.includes(id)||f.made.includes(id))return false;
    const price=missing(s,id)*partPrice;
    if(!price||s.player.gold<price)return false;
    s.player.gold-=price;
    for(const [k,n] of Object.entries(recipes[id].cost))f.parts[k]=Math.max(n,f.parts[k]);
    return true;
  }
  function craft(s,id){
    const f=s.meta.forge;
    if(s.status!=="playing"||!Object.hasOwn(recipes,id)||!s.player.owned.includes(id)
      ||f.made.includes(id)||!available(s))return false;
    if(s.meta.mode!=="divine"){
      if(missing(s,id))return false;
      for(const [k,n] of Object.entries(recipes[id].cost))f.parts[k]-=n;
    }
    f.made.push(id);
    return true;
  }
  function toggle(s,id){
    const f=s.meta.forge;
    if(s.status!=="playing"||!f.made.includes(id))return;
    if(active(s,id))f.off.push(id);
    else f.off.splice(f.off.indexOf(id),1);
  }
  const ailments={
    sword:{status:"bleeding",turns:3,damage:3},organ:{status:"poisoned",turns:4,damage:2},maw:{status:"burning",turns:2,damage:4}
  };
  function finishTurn(s,strike){
    const l=s.level;
    const rain=l.rain&&new Set(l.rain.cells);
    for(const e of [...l.enemies]){
      if(e.hp<=0)continue;
      for(const [id,{status,damage}] of Object.entries(ailments)){
        if(!e[status]||e.hp<=0)continue;
        if(!--e[status])delete e[status];
        strike(e,damage,id);
      }
      if(e.hp>0&&rain?.has(key(e.x,e.y)))strike(e,8,"maw");
    }
    if(l.rain&&!--l.rain.turns)delete l.rain;
  }
  window.Forge={materials,recipes,fresh,valid,active,place,nearby,collect,partPrice,missing,
    available,supply,craft,toggle,ailments,finishTurn};
})();
