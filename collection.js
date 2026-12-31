(() => {
  "use strict";
  const {bestiary,weapons}=Dungeon;
  const {variants,boss}=Chronicle;
  const entries={};
  const notes={
    rat:"Im Rudel gefährlich. Ihr Biss reicht ein Feld weit.",
    skeleton:"Kämpft selbst mit abgeschlagenem Kopf weiter.",
    slime:"Kriecht durch die Gänge und greift aus nächster Nähe an.",
    sentinel:"Die schwerste Rüstung unter den Wächtern.",
    boss:"Seine Krone versiegelt den Abstieg, solange er lebt."
  };
  for(const [kind,b] of Object.entries(bestiary)){
    entries[kind]={kind,name:b.name,detail:b.detail??notes[kind]};
  }
  Object.assign(entries,variants,{
    penitent:{kind:"skeleton",name:"Glockenbüßer",detail:"Heilt bei einem Angriff unter dem Fluch der Gelben Vesper einen Lebenspunkt."},
    lurker:{kind:"slime",name:"Nachtzehrer",detail:"Bewegt sich bei Fackellicht nur jeden vierten Zug. Im Dunkeln jagt er dich in jedem Zug."},
    worm:{kind:"boss",name:"Glockenwurm",detail:"Hütet das Siegel unter dem letzten Glockenstuhl der Gelben Vesper."},
    deep:{kind:"boss",name:"Tiefenmaul",detail:"Hütet das Grubenlicht am Grund des Lichtschachts."},
    bark:{kind:"boss",name:"Borkenkönig",detail:"Bewacht den Herzsamen im Wurzeldom."}
  });
  const heads=Object.keys(entries).filter(id=>boss(entries[id].kind));
  function identify(s,e){
    const theme=s.level.theme;
    if(e.variant&&variants[e.variant]?.kind===e.kind)return e.variant;
    if(e.kind==="boss"){
      if(s.profile==="wurzeldom"&&!s.meta.secret)return "bark";
      return theme==="ink"?"deep":theme==="gallows"?"worm":"boss";
    }
    if(theme==="gallows"&&e.kind==="skeleton")return "penitent";
    if(theme==="ink"&&e.kind==="slime")return "lurker";
    return e.kind;
  }
  const secrets={
    witness:["Augen im Einmachglas","Acht verschiedene Kreaturen entdeckt."],
    butcher:["Das Fleisch zählt mit","Zehn Gegner in einer Expedition besiegt."],
    collector:["Ein Nagel für die Krone","Deinen ersten Bosskopf aufgehängt."],
    crown:["Sechs Hälse, kein König","Alle sechs Bossköpfe gesammelt."],
    forge:["Zähne für den Amboss","Eine Waffe in der dämonischen Schmiede umgebaut."],
    master:["Die zwölf Werkzeuge des Henkers","Alle zwölf Waffen in einer Expedition umgebaut."],
    hound:["Bei Fuß, mein Leichnam","Einen Gegner mit dem Zombieherz gebunden."],
    bomb:["Begräbnis in Einzelteilen","Mindestens drei Gegner mit einer Bombe getötet."],
    hand:["Fünf unter einer Hand","Fünf oder mehr Gegner mit einem Urteil ausgelöscht."],
    secret:["Unter der Haut","Eine verborgene Ebene betreten."],
    gallery:["Der Galgen hat Aussicht","Eine Galerie betreten."],
    brink:["Ein Fuß im Sarg","Einen Boss mit genau einem eigenen Lebenspunkt besiegt."],
    abyss:["Der Sarg fährt tiefer","Ebene zehn im endlosen Abstieg erreicht."],
    arena:["Das letzte Publikum","Die siebte Arenawelle überlebt."],
    finish:["Dem Grab entkommen","Eine Expedition mit dem Relikt beendet."],
    dead:["Die Würmer danken","Im Dungeon gestorben."]
  };
  const styles={
    base:{name:"Original"},
    blood:{name:"Blutmond",goal:"Drei geheime Erfolge",palette:["#190f23","#542039","#af1a42","#ff4253","#ffd7af"]},
    ghost:{name:"Geisterglas",goal:"Acht Einträge im Monsterbuch",palette:["#0c1826","#174668","#239fbb","#64fbe7","#edfffa"]},
    crown:{name:"Totengold",goal:"Zwei verschiedene Bossköpfe",palette:["#211329","#632c39","#b36533","#ffbd42","#fff8bd"]},
    void:{name:"Abgrund",goal:"Ebene zehn im endlosen Abstieg",palette:["#140c2c","#382263","#7439b8","#d778ff","#fff0ff"]}
  };
  function create(key,notify=()=>{},storage){
    let raw={};
    try{
      storage??=window.localStorage;
      raw=JSON.parse(storage.getItem(key))??{};
    }catch{ /* Collections still work in memory. */ }
    const known=(ids,table)=>new Set(Array.isArray(ids)?ids.filter(id=>typeof id==="string"&&Object.hasOwn(table,id)):[]);
    const seen=known(raw.seen,entries),earned=known(raw.earned,secrets);
    const trophies=new Set([...known(raw.trophies,entries)].filter(id=>heads.includes(id)));
    for(const id of trophies)seen.add(id);
    const best=Number.isSafeInteger(raw.best)&&raw.best>0?raw.best:0;
    const data={seen,earned,trophies,best,skins:{},saved:true};
    const progress=id=>({
      base:[1,1],blood:[earned.size,3],ghost:[seen.size,8],crown:[trophies.size,2],void:[data.best,10]
    })[id];
    function unlocked(id){
      if(!Object.hasOwn(styles,id))return false;
      const [n,total]=progress(id);
      return n>=total;
    }
    for(const kind of Object.keys(weapons)){
      const style=raw.skins?.[kind];
      data.skins[kind]=typeof style==="string"&&unlocked(style)?style:"base";
    }
    function save(){
      try{
        storage.setItem(key,JSON.stringify({seen:[...seen],earned:[...earned],trophies:[...trophies],best:data.best,skins:data.skins}));
        data.saved=true;
      }catch{data.saved=false;}
    }
    function equip(kind,id){
      if(!unlocked(id)||!Object.hasOwn(weapons,kind))return false;
      data.skins[kind]=id;
      save();
      return true;
    }
    function award(id){
      if(earned.has(id)||!Object.hasOwn(secrets,id))return;
      earned.add(id);
      save();
      notify("Erfolg · "+secrets[id][0]);
      if(earned.size===3)notify("Waffenoptik · "+styles.blood.name);
    }
    function discover(s,e){
      const id=identify(s,e);
      if(seen.has(id)||!Object.hasOwn(entries,id))return;
      seen.add(id);
      save();
      notify("Monsterbuch · "+entries[id].name);
      if(seen.size===8){award("witness");notify("Waffenoptik · "+styles.ghost.name);}
    }
    function slay(s,e){
      discover(s,e);
      if(!boss(e.kind))return;
      const id=identify(s,e);
      if(!trophies.has(id)){
        trophies.add(id);
        save();
        notify("Trophäe · "+entries[id].name);
        award("collector");
        if(trophies.size===2)notify("Waffenoptik · "+styles.crown.name);
        if(trophies.size===heads.length)award("crown");
      }
      if(s.player.health===1)award("brink");
    }
    function check(s){
      const {meta:m}=s;
      // These two creatures can be summoned directly into the party.
      for(const g of Chronicle.guards(s))if(g.kind==="swarm"||g.kind==="twin")discover(s,g);
      if(m.mode==="endless"&&!m.secret&&s.depth+1>data.best){
        data.best=s.depth+1;
        save();
        if(data.best>=10&&!earned.has("abyss")){award("abyss");notify("Waffenoptik · "+styles.void.name);}
      }
      if(m.kills>=10)award("butcher");
      if(m.forge.made.length)award("forge");
      if(m.forge.made.length===Object.keys(weapons).length)award("master");
      if(m.secret)award("secret");
      if(s.level.upper)award("gallery");
      if(s.status==="dead")award("dead");
      if(s.status==="won")award(m.mode==="arena"?"arena":"finish");
    }
    return {data,unlocked,progress,equip,award,discover,slay,check};
  }
  window.DungeonCollection={entries,identify,heads,styles,secrets,create};
})();
