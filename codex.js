(() => {
  "use strict";
  const {modes,items,talents,orders,features,plagues,tiles,guards,guardMax,values,capacity}=Chronicle;
  const $=id=>document.getElementById(id);
  function node(parent,tag,text,cls){
    const e=document.createElement(tag);
    if(text!==undefined)e.textContent=text;
    if(cls)e.className=cls;
    parent.append(e);return e;
  }
  function button(parent,text,fn,disabled=false){
    const e=node(parent,"button",text,"quiet small");
    e.type="button";e.disabled=disabled;e.onclick=fn;return e;
  }
  const memory=(key,fallback)=>{
    try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}
  };
  function editor(key){
    const blank=()=>Array.from({length:15},(_,y)=>Array.from({length:15},(_,x)=>
      !x||!y||x===14||y===14?"#":x===7&&y===13?"S":x===7&&y===1?"X":"."));
    let saved=memory(key,null),draft;
    const library=memory(key+":library",[]);
    let active=memory(key+":active","Mein Gewölbe");
    const history=[];
    function setStyle(style){
      $("map-height").value=String(style?.ceiling??"");
      $("map-growth").value=style?.growth??"";
      $("map-variety").checked=style?.variety===true;
    }
    function style(){
      const ceiling=Number($("map-height").value), growth=$("map-growth").value;
      return {...(ceiling?{ceiling}:{}),...(growth?{growth}:{}),...($("map-variety").checked?{variety:true}:{})};
    }
    const board=$("board"),note=$("editor-note"),actions=$("editor-actions");
    const icons={"#":"▓",".":"",S:"↑",X:"⇩",T:"✳",F:"♨",C:"◆",door:"▥",water:"≈",blood:"·",altar:"⸸",rift:"◉",key:"⚿"};
    for(const [id,title] of Object.entries(tiles))$("brush").add(new Option(title,id));
    $("brush").value="#";
    function choose(name){
      const entry=library.find(r=>r.name===name);
      draft=Chronicle.migrateMap(structuredClone(entry?.map??blank()));
      setStyle(entry?.style);
      $("map-name").value=name;
      history.length=0;
      draw();
      note.textContent="Zum Spielen speichern und auswählen.";
    }
    $("map-list").onchange=event=>choose(event.target.value);
    function remember(){
      history.push(structuredClone(draft));
      if(history.length>60)history.shift();
    }
    function draw(){
      board.replaceChildren();
      draft.forEach((row,y)=>row.forEach((id,x)=>{
        const mob=Object.hasOwn(Dungeon.bestiary,id);
        const cell=button(board,icons[id]??tiles[id].slice(0,2),()=>{
          const next=$("brush").value;
          remember();
          if(["S","X"].includes(next))for(const r of draft)if(r.includes(next))r[r.indexOf(next)]=".";
          draft[y][x]=next;draw();
          note.textContent="Änderungen noch nicht gespeichert.";
        },!x||!y||x===14||y===14);
        cell.title=tiles[id]+" · "+x+","+y;
        cell.setAttribute("aria-label",cell.title);
        cell.dataset.tile=mob?"monster":id;
        const sprite=DungeonRenderer.sprites[({X:"exit",T:"trap",C:"chest"})[id]??id];
        if(sprite){
          const img=document.createElement("canvas");
          img.width=img.height=32;
          img.getContext("2d").drawImage(sprite,0,0,32,32);
          cell.replaceChildren(img);
        }
      }));
    }
    const validate=()=>Chronicle.custom(draft,"ember");
    function store(){
      try{
        validate();
        const name=$("map-name").value.trim();
        if(!name)throw Error("Gib der Karte einen Namen.");
        const index=library.findIndex(r=>r.name===name);
        if(index!==-1&&JSON.stringify(library[index].map)!==JSON.stringify(draft)&&!confirm("„"+name+"“ überschreiben?"))return;
        library[index===-1?library.length:index]={name,map:structuredClone(draft),style:style()};
        active=name;
        localStorage.setItem(key+":library",JSON.stringify(library));
        localStorage.setItem(key+":active",JSON.stringify(name));
        localStorage.setItem(key,JSON.stringify(draft));
        saved=structuredClone(draft);$("mode").value="editor";$("mode").dispatchEvent(new Event("change"));
        $("editor").close();
      }catch(e){note.textContent=e.message;}
    }
    button(actions,"Speichern & auswählen",store);
    button(actions,"Rückgängig",()=>{if(history.length){draft=history.pop();draw();}});
    button(actions,"Leeren",()=>{remember();draft=blank();draw();});
    button(actions,"Exportieren",()=>{
      try{
        validate();
        const link=document.createElement("a");
        link.href=URL.createObjectURL(new Blob([JSON.stringify({format:"dungeon-map/1",name:$("map-name").value,map:draft,style:style()})],{type:"application/json"}));
        link.download="gewölbe.json";link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);
      }catch(e){note.textContent=e.message;}
    });
    button(actions,"Importieren",()=>$("map-file").click());
    $("map-file").onchange=async e=>{
      const file=e.target.files[0];e.target.value="";
      try{
        if(!file||file.size>65536)throw Error();
        const record=JSON.parse(await file.text());
        if(record.format!=="dungeon-map/1")throw Error();
        Chronicle.custom(record.map,"ember");
        setStyle(record.style);
        remember();
        if(typeof record.name==="string")$("map-name").value=record.name.slice(0,40);
        draft=record.map;draw();note.textContent="Karte geprüft. Zum Spielen speichern.";
      }catch{note.textContent="Ungültige Kartendatei.";}
    };
    $("close-editor").onclick=()=>$("editor").close();
    $("build-map").onclick=()=>{
      history.length=0;
      $("map-list").replaceChildren(new Option("Neue Karte",""),...library.map(r=>new Option(r.name,r.name)));
      $("map-list").value=active;
      $("map-name").value=active;
      setStyle(library.find(r=>r.name===active)?.style);
      draft=structuredClone(saved??blank());
      try{validate();}catch{draft=blank();}
      draw();note.textContent="Wähle ein Werkzeug und tippe auf ein Feld. Boden löscht den Inhalt. Exportiere die Karte zum Teilen.";
      $("editor").showModal();
    };
    return ()=>{
      try{
        Chronicle.custom(saved,"ember");
        const entry=library.find(r=>r.name===active);
        return {tiles:structuredClone(saved),style:entry?.style??{}};
      }
      catch{$("build-map").click();return null;}
    };
  }
  function create({current,adventure:a,update,log,sound,saveKey,advanceTurn,enemyName}){
    const pages=$("pages"),book=$("book"),graveKey=saveKey+":graves";
    const map=editor(saveKey+":map");
    for(const [id,[title]] of Object.entries(modes))$("mode").add(new Option(title,id));
    function modeChanged(){
      const mode=$("mode").value;
      $("mode-detail").textContent=modes[mode][1];
      if(mode==="editor")$("mode-detail").textContent+=" · "+memory(saveKey+":map:active","Noch keine Karte ausgewählt");
      $("party").disabled=mode==="iron"||mode==="weekly";
      if($("party").disabled){$("party").value="new";$("party").dispatchEvent(new Event("change"));}
      $("profile").disabled=$("seed").disabled=mode==="daily"||mode==="weekly";
      $("clock").disabled=mode==="weekly";
      if(mode==="weekly"){
        const w=Milestones.week();
        $("clock").checked=false;
        $("profile").value=w.profile;
        $("profile").dispatchEvent(new Event("change"));
        $("seed").value=w.seed;
        $("mode-detail").textContent=w.name+" · "+w.goal+" Frische Figur, gleicher Seed für alle. Wechsel montags um 0 Uhr UTC.";
      }
      if(mode==="daily"){
        $("profile").value=window.DUNGEON_CONFIG.defaultProfile;
        if($("profile").selectedIndex<0)$("profile").selectedIndex=0;
        $("profile").dispatchEvent(new Event("change"));
        $("seed").value=new Date().toISOString().slice(0,10);
      }
    }
    $("mode").onchange=modeChanged;
    const tabs={pack:"Inventar",forge:"Schmiede",skills:"Talente",crew:"Gefolge",field:"Umgebung",trade:"Handel",chronicle:"Chronik",graves:"Friedhof"};
    let selected;
    const header=text=>node(pages,"h3",text);
    const para=text=>node(pages,"p",text);
    function bury(){
      const {player:p,meta:m,depth,turns}=current();
      try{
        const graves=memory(graveKey,[]);
        graves.unshift({name:p.name,depth:depth+1,turns,level:Characters.stats(p).level,mode:m.mode,date:new Date().toLocaleDateString("de-DE")});
        localStorage.setItem(graveKey,JSON.stringify(graves));
      }catch{log("Friedhof konnte nicht gespeichert werden.");}
    }
    function open(tab){
      const s=current(),{player:p,meta:m}=s;
      if(!book.open||tab!=="forge")selected=p.weapon;
      if(!book.open){book.showModal();$("notice").textContent="";}
      $("book-title").textContent=p.name+" · "+p.gold+" Gold";
      $("chapters").replaceChildren();pages.replaceChildren();
      for(const [k,v] of Object.entries(tabs)){
        button($("chapters"),v,()=>{open(k);$("notice").textContent="";}).setAttribute("aria-pressed",k===tab);
      }
      function action(parent,label,fn,disabled=false){
        return button(parent,label,()=>{
          sound.start();const previous=s.log.at(-1),turn=s.turns,level=s.level;
          fn();update();
          if(s.status!=="playing"||level!==s.level||turn!==s.turns){book.close();return;}
          open(tab);$("notice").textContent=s.log.at(-1)!==previous?s.log.at(-1):"";
          if(tab==="forge")$("notice").scrollIntoView({block:"nearest"});
        },disabled||s.status!=="playing");
      }
      function itemRow(parent,id){
        const row=node(parent,"article",undefined,"entry");
        row.append(Visions.icon(id));
        const label=node(row,"div");
        node(label,"b",items[id][0]);node(label,"p",items[id][1]);return row;
      }
      const v=values(s);
      if(tab==="pack"){
        header("Rüstung "+v.armor+" · Grabset "+v.set+"/4");
        para("Zwei Teile geben 1 Rüstung. Vier heilen bei jedem Sieg 2 LP. Ein Gegenstand je Ausrüstungsplatz.");
        if(p.build.skills.length<6&&Characters.stats(p).level>p.build.skills.length+1){
          button(pages,"✦ Talentpunkt verteilen",()=>open("skills"));
        }
        const list=node(pages,"div",undefined,"item-grid");
        for(const id of new Set(m.bag)){
          const row=itemRow(list,id);
          const count=m.bag.filter(k=>k===id).length;
          const worn=m.gear.includes(id);
          if(worn)row.classList.add("worn");
          const text=items[id][3]?(worn?"Ablegen":"Anlegen"):"Benutzen";
          if(["potion","heart","bomb"].includes(id))node(row,"small","∞");
          else action(row,text+(count>1?" ×"+count:""),()=>a.use(id));
        }
        if(!m.bag.length)para("Leer. Suche Truhen oder einen Händler.");
      }
      if(tab==="forge"){
        const f=m.forge, divine=m.mode==="divine", near=Forge.available(s);
        const shop=node(pages,"section",undefined,"forge-shop");
        const top=node(shop,"div",undefined,"forge-banner");
        top.append(Visions.sprites.forge.cloneNode());
        top.firstChild.getContext("2d").drawImage(Visions.sprites.forge,0,0);
        const heading=node(top,"div");
        node(heading,"h3","Dämonische Schmiede");
        node(heading,"p",divine?"Gottmodus · Alle Umbauten sind kostenlos.":near?
          "Am Amboss · Schmieden kostet keinen Zug. Fehlende Teile kosten je "+Forge.partPrice+" Gold.":
          "Der Amboss ist auf der Karte orange markiert, meist rechts vom Start. Stell dich auf sein Feld oder direkt davor mit Blick auf ihn.");
        const stock=node(shop,"div",undefined,"forge-stock");
        for(const [id,label] of Object.entries(Forge.materials)){
          const part=node(stock,"span");
          node(part,"b",divine?"∞":f.parts[id]);
          node(part,"span",label);
        }
        const kinds=node(shop,"div",undefined,"forge-weapons");
        for(const [kind,weapon] of Object.entries(Dungeon.weapons)){
          const recipe=Forge.recipes[kind];
          const btn=button(kinds,"",()=>{
            selected=kind;open("forge");$("notice").textContent="";
            pages.querySelector(".forge-weapons [aria-pressed=true]").focus({preventScroll:true});
            pages.querySelector(".forge-recipe").scrollIntoView({block:"nearest"});
          });
          btn.setAttribute("aria-pressed",kind===selected);
          btn.title=recipe.name+" · "+recipe.detail;
          const img=node(btn,"canvas");img.width=img.height=40;
          img.getContext("2d").drawImage(DungeonRenderer.iconArt[kind],0,0,40,40);
          const label=node(btn,"span");
          node(label,"b",weapon.name);
          const count=Forge.missing(s,kind);
          const info=Forge.active(s,kind)?"Aktiv":f.made.includes(kind)?"Inaktiv":!p.owned.includes(kind)?"Nicht gefunden":
            divine||!count?"Bereit":count===1?"1 fehlt":count+" fehlen";
          node(label,"small",info);
          if(f.made.includes(kind))btn.classList.add("crafted");
        }
        const recipe=Forge.recipes[selected],made=f.made.includes(selected);
        const detail=node(shop,"section",undefined,"forge-recipe");
        detail.style.setProperty("--rune",recipe.color);
        node(detail,"h3",Dungeon.weapons[selected].name+" · "+recipe.name);
        node(detail,"p",recipe.detail);
        if(!made){
          const costs=node(detail,"div",undefined,"forge-cost");
          for(const [id,qty] of Object.entries(recipe.cost)){
            node(costs,"span",qty+" × "+Forge.materials[id],divine||f.parts[id]>=qty?"enough":"missing");
          }
        }
        const row=node(detail,"div",undefined,"actions");
        const price=Forge.missing(s,selected)*Forge.partPrice;
        if(!p.owned.includes(selected)){
          const owner=Dungeon.weapons[selected].boss;
          node(row,"p",owner?"Besiege zuerst "+Dungeon.bestiary[owner].name+".":"Du musst diese Waffe zuerst finden.");
        }
        else if(made){
          action(row,Forge.active(s,selected)?"Deaktivieren":"Aktivieren",()=>{
            Forge.toggle(s,selected);
            log(recipe.name+(Forge.active(s,selected)?" aktiviert.":" deaktiviert."));
            sound.play("equip");
          });
          node(row,"small","Geschmiedet · Kostenlos umschaltbar");
        }else{
          action(row,"Schmieden",()=>{
            if(!Forge.craft(s,selected))return;
            log(recipe.name+" geschmiedet und aktiviert.");
            sound.play("forge");
          },!near||!divine&&price>0).classList.add("smith-action");
          if(price&&!divine)action(row,"Fehlende Teile kaufen · "+price+" Gold",()=>{
            if(!Forge.supply(s,selected))return;
            log("Schmiedeteile gekauft. −"+price+" Gold.");
            sound.play("loot");
          },!near||price>p.gold);
        }
        para("Besiegte Gegner liefern automatisch Teile. Bosse geben von jeder Sorte eins. Die Umbauten gelten für diese Expedition.");
      }
      if(tab==="skills"){
        const {skills}=p.build;
        const points=Math.max(0,Math.min(talents.length,Characters.stats(p).level-1)-skills.length);
        header("Stärke "+v.str+" · Geschick "+v.dex+" · Wille "+v.will+" · Glück "+v.luck);
        para("Stärke erhöht Schaden, Geschick die Ausweichchance und Glück verbessert Beute. Jeder Punkt Wille über 1 gibt dir 1 LP mehr pro Heiltrank. Der Fleischwürfel ändert deine Grundwerte.");
        header("Talentbaum · "+points+" Punkte");
        for(const [i,[branch,title,desc]] of talents.entries()){
          const row=node(pages,"article",undefined,"entry");
          const text=node(row,"div");
          node(text,"b",branch+(i%2?" II · ":" I · ")+title);node(text,"p",desc);
          action(row,skills.includes(i)?"Erlernt":"Lernen",()=>{skills.push(i);sound.play("level");},
            !points||skills.includes(i)||(i%2===1&&!skills.includes(i-1)));
        }
      }
      if(tab==="crew"){
        header("Gefolge "+guards(s).length+"/"+capacity(s));
        para("Z bindet einen Feind. Die doppelte Leine gibt einen zweiten Platz. Eine Leiche erhöht den Rang und heilt. Ab Rang 1 kannst du eine Mutation wählen.");
        for(const g of guards(s)){
          const trait={rat:"Biss +2",swarm:"Biss +2",slime:"Säurespucke auf zwei Felder",skeleton:"Betäubt",faceless:"Betäubt",sentinel:"Panzerung 2",thief:"Stiehlt Gold",twin:"Kann dich verraten"}[g.kind]??"Wuchtiger Biss";
          header(enemyName(g)+" · "+g.hp+"/"+guardMax(g)+" LP · Rang "+(g.rank??0)+" · "+trait);
          if(g.victories>=2)para("Elite-Schlachtruf · Alle vier Züge trifft der Schlachtruf einen Gegner in bis zu zwei Feldern Entfernung für 3 Schaden.");
          const row=node(pages,"div",undefined,"entry");
          const name=node(row,"input");name.maxLength=24;name.value=g.name??"";name.placeholder="Name";name.setAttribute("aria-label","Name");
          action(row,"Benennen",()=>{g.name=name.value.trim();});
          const commands=node(pages,"div",undefined,"orders");
          for(const [id,label] of Object.entries(orders))action(commands,label,()=>{g.order=id;}).setAttribute("aria-pressed",(g.order??"follow")===id);
          action(commands,"Füttern",()=>a.feed(g),!a.nearby("corpse"));
          for(const [id,name] of [["fang","Reißzähne +3"],["leech","Blutsauger +2 LP"]]){
            action(commands,name,()=>{g.mutation=id;},!g.rank||!!g.mutation).setAttribute("aria-pressed",g.mutation===id);
          }
          action(commands,"Entlassen",()=>a.dismiss(g));
        }
      }
      if(tab==="trade"){
        const shop=a.nearby("trader");
        if(!shop)para("Suche den Händler mit der goldenen Waage. Stelle dich auf sein Feld oder direkt davor.");
        const list=node(pages,"div",undefined,"item-grid");
        for(const [id,[name,,price]] of Object.entries(items)){
          const row=itemRow(list,id);
          action(row,price+" Gold",()=>{
            p.gold-=price;a.give(id);sound.play("loot");log("Gekauft · "+name);
          },!shop||price>p.gold);
        }
      }
      if(tab==="field"){
        if(s.meta.realm)para(Depths.realms[s.meta.realm][5]);
        for(const e of s.level.enemies){
          const rule=Depths.mutations[e.affix]??Depths.strains[e.strain];
          if(rule&&e.hp>0&&Math.hypot(s.player.x-e.x,s.player.y-e.y)<=6)para(enemyName(e)+" · "+rule[1]);
        }
        const event=s.level.phenomenon;
        if(event){
          const [name,detail]=Phenomena.all[event.kind];
          header(name);
          para(event.kind==="grave"&&!event.buried?"Die Truhe wurde geöffnet. Die Toten sind erwacht.":detail);
        }
        header("Unter dir und direkt vor dir");
        const actions={gate:"Verrammeln",barricade:"Abbauen",door:"Aufschließen",bones:"Durchsuchen",corpse:"Durchsuchen",key:"Aufheben",
          altar:"5 LP opfern",rift:"Hinabsteigen",secret:"Öffnen"};
        for(const [type,title] of Object.entries(features)){
          if(!a.nearby(type))continue;
          const row=node(pages,"article",undefined,"entry");
          node(row,"b",type==="wonder"||type==="veil"?"E · "+Depths.title(a.nearby(type)):title);
          if(type==="trader")button(row,"Handeln",()=>open("trade"));
          if(type==="forge")button(row,"Schmieden",()=>open("forge"));
          if(actions[type])action(row,actions[type],()=>a.useSite(type));
          if(type==="corpse"&&a.has("tooth"))action(row,"Verschlingen",()=>a.feed());
        }
        header("Taktik");
        para("Öl und Gas mit dem Höllenschlund oder Bomben entzünden. Wasser mit dem Donnerwirbel aufladen. Die Totenglocke stößt Gegner in Fallen. Sprenge Innenwände direkt mit B und B.");
        para("Lärm lockt Feinde für sechs Züge an deine aktuelle Position. Weiche dann zurück.");
        action(pages,"Lärm machen [L]",a.noise);
        action(pages,"Einen Zug warten",advanceTurn);
        header("Bestiarium");
        button(pages,"Illustriertes Monsterbuch [K]",()=>{book.close();$("collection-open").click();});
        para("Verfeindete Gruppen kämpfen untereinander. Bleib auf Abstand und durchsuche danach die Leichen. Stehst du oder dein Wachhund direkt neben einem Gegner, greift er euch zuerst an.");
        for(const [group,kinds] of Object.entries(Combat.factions)){
          para(group+" · "+kinds.map(kind=>enemyName({kind})).join(", "));
        }
        for(const b of Object.values(Dungeon.bestiary))if(b.detail)para(b.name+" · "+b.detail);
      }
      if(tab==="chronicle"){
        header(m.kills+" Siege · "+m.hands+" Urteile");
        if(m.egg)para("Etwas schlüpft in "+m.egg+" Zügen.");
        header(m.clock?"Weltuntergang · "+m.curses.length+" von 7":"Weltuntergang aus");
        if(m.clock){
          para("Nächster Schlag in "+(35-s.turns%35)+" Zügen. Nach sieben Plagen kostet jeder weitere Schlag 10 LP.");
          m.curses.forEach((v,i)=>para((i+1)+" · "+plagues[v]));
        }else para("Aktiviere die sieben Plagen beim Start einer Expedition.");
        para("Gold lockt Sammler, Blut zieht Tausendmäuler an. Jedes fünfte Urteil der Hand Gottes ruft einen Rivalen.");
      }
      if(tab==="graves"){
        header("Die Gefallenen");
        const graves=memory(graveKey,[]);
        if(!graves.length)para("Der Friedhof ist leer.");
        for(const g of graves)para(g.name+" · Stufe "+g.level+" · "+modes[g.mode][0]+" · E"+g.depth+" · "+g.turns+" Züge · "+g.date);
      }
    }
    $("close-book").onclick=()=>book.close();
    $("smith").onclick=()=>open("forge");
    for(const id of ["pack","crew","field","chronicle"])$(id).onclick=()=>open(id);
    return {open,map,modeChanged,bury};
  }
  window.Codex={create};
})();
