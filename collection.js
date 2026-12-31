(() => {
  "use strict";
  const {bestiary,weapons,bossWeapons}=Dungeon;
  const rewards=Object.fromEntries(bossWeapons.map(kind=>[weapons[kind].boss,kind]));
  const originals=Object.keys(weapons).filter(id=>!weapons[id].boss);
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
  const syllables=["Ar","Vra","Mor","Krag","Oth","Bel","Ska","Rha","Nyr","Esh","Gor","Thul","Mau","Ul","Zar","Dra"];
  const endings=["veth","goth","morn","grax","rath","nox","drek","mir","kesh","dorn","zul","karn","loth","gon","skar","vyr"];
  const epithets={
    boss:["Aschenfaust","der Kronenbrecher","vom Rostthron","Grabklinge","der Eidlose","Knochenzoll"],
    worm:["der letzte Schlag","Glockenfraß","der Büßer","Schwefelhals","vom Gelben Turm","Vespermaul"],
    deep:["aus der Tiefe","Lichtschlucker","der Blinde","Dochtfresser","Schattenschlund","der Nachtbote"],
    bark:["Dornenhaupt","der Verwachsene","Harzblut","vom Faulen Hain","Wurzelzahn","Moosbart"],
    cathedral:["der Fleischdom","die offene Wunde","aus tausend Mündern","Blutchor","Rippenaltar","der Hunger"],
    god:["der Entthronte","ohne Antlitz","der falsche Prophet","Sternenfluch","der Gnadenlose","Himmelsbruch"]
  };
  function bossName(id,mark){
    const titles=Myths.all[id]?.titles??epithets[id];
    return syllables[mark%16]+endings[(mark>>>4)%16]+" "+titles[(mark>>>8)%titles.length];
  }
  function name(s,e){
    const id=identify(s,e);
    if(!boss(e.kind)||e.x===undefined)return entries[id].name;
    // Keep the personal name stable when a boss moves, or the game is reloaded.
    if(e.bossMark===undefined){
      const {wave,seal,secret}=s.meta;
      const seed=JSON.stringify(["boss",s.seed,s.profile,s.depth,wave,seal,secret,s.turns,id,e.x,e.y,s.level.enemies.indexOf(e)]);
      e.bossMark=Math.floor(Dungeon.randomFor(seed)()*0x100000000);
    }
    return bossName(id,e.bossMark);
  }
  const secrets={
    witness:["Augen im Einmachglas","Acht verschiedene Kreaturen entdeckt."],
    butcher:["Das Fleisch zählt mit","Zehn Gegner in einer Expedition besiegt."],
    collector:["Ein Nagel für die Krone","Deinen ersten Bosskopf aufgehängt."],
    crown:["Sechs Hälse, kein König","Sechs verschiedene Bossköpfe gesammelt."],
    myths:["Götterdämmerung","Alle acht Sagengestalten besiegt."],
    forge:["Zähne für den Amboss","Eine Waffe in der dämonischen Schmiede umgebaut."],
    master:["Die zwölf Werkzeuge des Henkers","Alle zwölf Waffen des Grundarsenals in einer Expedition umgebaut."],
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
    void:{name:"Abgrund",goal:"Ebene zehn im endlosen Abstieg",palette:["#140c2c","#382263","#7439b8","#d778ff","#fff0ff"]},
    inferno:{name:"Scheiterhaufen",motion:"fire",palette:["#250e21","#7c1d2c","#ea3b1f","#ff9227","#fff798"]},
    souls:{name:"Seelenzug",motion:"soul",palette:["#07222b","#1c4253","#2c9383","#64ffd3","#efffff"]},
    thunder:{name:"Blitzader",motion:"bolt",palette:["#110f38","#342369","#5056dc","#7be4ff","#ffffff"]},
    veins:{name:"Herzblut",motion:"blood",palette:["#210d28","#64102d","#b61232","#fc1644","#ffb5bc"]}
  };
  // Each trophy is also an equippable combat effect. Old achievements count.
  const seals={
    collector:{name:"Krone der Henker",goal:"Besiege deinen ersten Boss.",effect:"Goldene Klingen",color:"#ffbb44",light:"#ffffac"},
    hound:{name:"Seelenkäfig",goal:"Binde einen Gegner mit dem Zombieherz.",effect:"Fliehende Seelen",color:"#43ddb0",light:"#bcfff3"},
    bomb:{name:"Stern aus Asche",goal:"Töte drei Gegner mit einer Bombe.",effect:"Glühende Splitter",color:"#ff542b",light:"#ffdf65"},
    forge:{name:"Runenamboss",goal:"Baue eine Waffe in der Schmiede um.",effect:"Blitzschläge",color:"#489dff",light:"#dbfeff"},
    finish:{name:"Kelch der Witwe",goal:"Berge das Relikt einer Expedition.",effect:"Blutfontäne",color:"#f22b58",light:"#ffb2ac"},
    abyss:{name:"Auge der Leere",goal:"Erreiche Ebene zehn im endlosen Abstieg.",effect:"Sog der Leere",color:"#ab5eff",light:"#ffbeff"}
  };
  function create(key,notify=()=>{},storage,divine=false){
    if(divine)key+=":divine";
    let raw={};
    try{
      storage??=window.localStorage;
      raw=JSON.parse(storage.getItem(key))??{};
    }catch{ /* Collections still work in memory. */ }
    const known=(ids,table)=>new Set(Array.isArray(ids)?ids.filter(id=>typeof id==="string"&&Object.hasOwn(table,id)):[]);
    const seen=known(raw.seen,entries),earned=known(raw.earned,secrets);
    const trophies=new Set([...known(raw.trophies,entries)].filter(id=>heads.includes(id)));
    if(divine){
      for(const id of Object.keys(entries))seen.add(id);
      for(const id of Object.keys(secrets))earned.add(id);
      for(const id of heads)trophies.add(id);
    }
    for(const id of trophies)seen.add(id);
    const best=Number.isSafeInteger(raw.best)&&raw.best>0?raw.best:0;
    const marks={};
    for(const id of trophies){
      const mark=raw.marks?.[id];
      if(Number.isInteger(mark)&&mark>=0&&mark<=0xffffffff)marks[id]=mark;
    }
    const available=id=>typeof id==="string"&&Object.hasOwn(seals,id)&&earned.has(id);
    const seal=available(raw.seal)?raw.seal:null;
    const data={seen,earned,trophies,best,skins:{},marks,seal,divine,saved:true};
    const milestones=Milestones.create(data,raw,save,notify);
    const progress=(id,kind)=>styles[id]?.motion?[data.legacy.counts[kind]??0,Milestones.tasks[kind]?.[1]??1]:({
      base:[1,1],blood:[earned.size,3],ghost:[seen.size,8],crown:[trophies.size,2],void:[data.best,10]
    })[id];
    function unlocked(id,kind){
      if(!Object.hasOwn(styles,id))return false;
      const [n,total]=progress(id,kind);
      return divine||n>=total;
    }
    for(const kind of Object.keys(weapons)){
      const style=raw.skins?.[kind];
      data.skins[kind]=typeof style==="string"&&unlocked(style,kind)?style:"base";
    }
    function save(){
      try{
        const progress=divine?{}:{seen:[...seen],earned:[...earned],trophies:[...trophies],best:data.best};
        storage.setItem(key,JSON.stringify({...progress,skins:data.skins,seal:data.seal,marks,mask:data.mask,
          legacy:divine?undefined:data.legacy}));
        data.saved=true;
      }catch{data.saved=false;}
    }
    function equip(kind,id){
      if(!Object.hasOwn(weapons,kind)||!unlocked(id,kind))return false;
      if(weapons[kind].boss&&!trophies.has(weapons[kind].boss))return false;
      data.skins[kind]=id;
      save();
      return true;
    }
    function attune(id){
      if(id!==null&&!available(id))return false;
      data.seal=id;
      save();
      return true;
    }
    function award(id){
      if(earned.has(id)||!Object.hasOwn(secrets,id))return;
      earned.add(id);
      save();
      notify("Erfolg · "+secrets[id][0]);
      if(earned.size===3)notify("Waffenoptik · "+styles.blood.name);
      if(seals[id])notify("Kampfsiegel · "+seals[id].name);
    }
    function discover(s,e){
      milestones.golden(e);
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
      name(s,e);
      if(e.bossMark!==undefined){
        marks[id]=e.bossMark;
        if(trophies.has(id))save();
      }
      if(!trophies.has(id)){
        trophies.add(id);
        save();
        notify("Trophäe · "+entries[id].name);
        award("collector");
        if(trophies.size===2)notify("Waffenoptik · "+styles.crown.name);
        if(trophies.size>=6)award("crown");
        if(Object.keys(Myths.all).every(kind=>trophies.has(kind)))award("myths");
        if(rewards[id]){
          syncWeapons(s);
          notify("Bosswaffe · "+weapons[rewards[id]].name);
        }
      }
      if(s.player.health===1)award("brink");
    }
    // The local trophy wall is authoritative, even for heroes saved in divine mode.
    function syncWeapons(s){
      const {player:p,meta:m}=s;
      const allowed=id=>!weapons[id].boss||trophies.has(weapons[id].boss);
      if(p.owned.some(id=>!allowed(id))){
        p.owned=p.owned.filter(allowed);
        m.forge.made=m.forge.made.filter(allowed);
        m.forge.off=m.forge.off.filter(allowed);
        if(!allowed(p.weapon))p.weapon="sword";
      }
      for(const id of bossWeapons)if(allowed(id)&&!p.owned.includes(id))p.owned.push(id);
    }
    function check(s){
      const {meta:m}=s;
      syncWeapons(s);
      for(const e of s.level.enemies)if(e.hp>0&&boss(e.kind))name(s,e);
      // These two creatures can be summoned directly into the party.
      for(const g of Chronicle.guards(s))if(g.kind==="swarm"||g.kind==="twin")discover(s,g);
      if(m.mode==="endless"&&!m.secret&&s.depth+1>data.best){
        data.best=s.depth+1;
        save();
        if(data.best>=10&&!earned.has("abyss")){award("abyss");notify("Waffenoptik · "+styles.void.name);}
      }
      if(m.kills>=10)award("butcher");
      if(m.forge.made.length)award("forge");
      if(originals.every(id=>m.forge.made.includes(id)))award("master");
      if(m.secret)award("secret");
      if(s.level.upper)award("gallery");
      if(s.status==="dead")award("dead");
      if(s.status==="won")award(m.mode==="arena"?"arena":"finish");
      milestones.finish(s);
    }
    return {data,unlocked,progress,equip,available,attune,award,discover,slay,check,...milestones};
  }
  window.DungeonCollection={entries,identify,heads,styles,secrets,seals,rewards,name,bossName,create};
})();
