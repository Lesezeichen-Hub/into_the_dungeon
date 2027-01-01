window.createCollectionView=function(key,current,sound,update,companion){
  "use strict";
  const $=id=>document.getElementById(id);
  const dialog=$("collection"),body=$("collection-body"),nav=$("collection-nav"),toast=$("discovery");
  const {entries,styles,heads,secrets,seals,bossName}=DungeonCollection;
  const {beasts,mounts,sigils,looks,wear}=DungeonRenderer.collectionArt;
  const {weapons,bestiary}=Dungeon;
  let timer,selected,weapon;
  const notices=[];
  function clear(){
    clearTimeout(timer);
    toast.hidden=true;
    notices.length=0;
  }
  function notify(message){
    clearTimeout(timer);
    notices.push(message);
    const prize=notices.find(text=>text.startsWith("Bosswaffe"));
    toast.textContent=(prize??message)+(notices.length>1?"  +"+(notices.length-1):"")+(prize?"  [W]":"  [K]");
    toast.hidden=false;
    timer=setTimeout(clear,3200);
  }
  const earned=DungeonCollection.create(key,notify);
  const divine=DungeonCollection.create(key,notify,undefined,true);
  let collection,data;
  const regularArchive=Cabinet.create(key+":cabinet",false,notify,sound);
  const divineArchive=Cabinet.create(key+":cabinet:divine",true,notify,sound);
  const archive=()=>data.divine?divineArchive:regularArchive;
  function check(s){
    const active=s.meta.mode==="divine"?divine:earned;
    if(active!==collection){
      clear();
      collection=active;
      data=active.data;
      for(const [kind,id] of Object.entries(data.skins))wear(kind,id);
    }
    collection.check(s);
  }

  function node(parent,tag,cls="",text=""){
    const el=document.createElement(tag);
    el.className=cls;
    el.textContent=text;
    parent.append(el);
    return el;
  }
  function plate(parent,img,motion){
    const c=node(parent,"canvas");
    c.width=img.width;
    c.height=img.height;
    c.setAttribute("aria-hidden","true");
    c.getContext("2d").drawImage(img,0,0);
    if(motion){
      const ctx=c.getContext("2d");
      function animate(now){
        if(!dialog.open||!c.isConnected)return;
        ctx.clearRect(0,0,c.width,c.height);ctx.drawImage(img,0,0);
        weaponAura(ctx,motion,0,0,c.width,now);
        requestAnimationFrame(animate);
      }
      requestAnimationFrame(animate);
    }
  }
  function button(parent,label,active,action){
    const b=node(parent,"button","quiet");
    b.type="button";
    b.setAttribute("aria-label",label);
    b.title=label;
    b.setAttribute("aria-pressed",active);
    b.onclick=action;
    return b;
  }
  function status(){
    $("collection-status").textContent=!data.saved?"Speichern fehlgeschlagen · Änderungen gelten nur bis zum Neuladen.":
      data.divine?"Gottmodus · Freie Auswahl, getrennt von deinen erspielten Trophäen.":"Für alle Figuren in diesem Browser · Separat vom Spielstand";
  }
  function book(){
    const spread=node(body,"div","monster-spread");
    const detail=node(spread,"div","monster-detail");
    const grid=node(spread,"div","monster-grid");
    function describe(id){
      selected=id;
      detail.replaceChildren();
      if(!id){
        node(detail,"strong","","Unbeschriebenes Pergament");
        node(detail,"p","","Sichte oder besiege ein Monster, um seinen Eintrag und sein Bild zu enthüllen.");
        return;
      }
      if(id.startsWith("gold-")){
        const kind=id.slice(5);
        plate(detail,DungeonRenderer.collectionArt.gold[kind]);
        node(detail,"strong","","Gold · "+bestiary[kind].name);
        node(detail,"small","","Seltene Goldvariante");
        node(detail,"p","","Ein goldener Gegner hinterlässt dreimal so viel Gold wie seine gewöhnlichen Artgenossen.");
        return;
      }
      const {kind,name,detail:description}=entries[id],b=bestiary[kind];
      plate(detail,beasts[id]);
      node(detail,"strong","",name);
      node(detail,"small","",Myths.isMyth(id)?"Sagenboss · "+b.move:id!==kind?"Variante · "+b.name:heads.includes(id)?"Boss":"Grundform");
      node(detail,"p","",description);
      const reward=DungeonCollection.rewards[id];
      if(reward)node(detail,"small","",(data.trophies.has(id)?"Freigeschaltet · ":"Beute · ")+weapons[reward].name);
      node(detail,"small","","Basis · "+(b.hp+(Chronicle.variants[id]?2:0))+" LP · "+b.damage+" Schaden · "+b.gold+" Gold");
    }
    describe(selected);
    for(const [id,e] of Object.entries(entries)){
      if(!data.seen.has(id)){node(grid,"span","sealed","?");continue;}
      const b=button(grid,e.name,id===selected,()=>{
        grid.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
        b.setAttribute("aria-pressed","true");
        describe(id);
      });
      plate(b,beasts[id]);
    }
    node(grid,"small","gold-heading","Goldvarianten · "+data.legacy.gold.length+" / "+Milestones.gilded.length);
    for(const kind of Milestones.gilded){
      if(!data.legacy.gold.includes(kind)){node(grid,"span","sealed","✧");continue;}
      const id="gold-"+kind;
      const b=button(grid,"Gold · "+bestiary[kind].name,id===selected,()=>{
        grid.querySelector('[aria-pressed="true"]')?.setAttribute("aria-pressed","false");
        b.setAttribute("aria-pressed","true");describe(id);
      });
      plate(b,DungeonRenderer.collectionArt.gold[kind]);
    }
  }
  function wall(){
    const wall=node(body,"div","trophy-wall");
    for(const id of heads){
      const have=data.trophies.has(id);
      const hook=node(wall,"div",have?"":"vacant");
      plate(hook,mounts[have?id:"empty"]);
      node(hook,"b","",have||data.seen.has(id)?entries[id].name:"Unbekannt");
      if(data.marks[id]!==undefined)node(hook,"small","",bossName(id,data.marks[id]));
      const reward=DungeonCollection.rewards[id];
      if(have&&reward)node(hook,"small","","W · "+weapons[reward].name);
    }
    node(body,"p","","Auf jeder Plakette steht der Name des zuletzt besiegten Bosses dieser Art.");
  }
  function shrine(){
    node(body,"p","","Lege eine Trophäe an. Ihr Siegel verändert Treffer und Todesstöße, der Schaden bleibt gleich.");
    const grid=node(body,"div","seal-grid");
    for(const [id,seal] of Object.entries(seals)){
      const active=data.seal===id;
      const b=button(grid,seal.name,active,()=>{
        if(!collection.attune(active?null:id))return;
        sound.play("equip");
        body.replaceChildren();
        shrine();
        body.querySelector(".seal-grid").children[Object.keys(seals).indexOf(id)].focus({preventScroll:true});
        status();
      });
      b.disabled=!collection.available(id);
      b.style.setProperty("--glow",seal.color);
      plate(b,sigils[id]);
      node(b,"b","",seal.name);
      node(b,"small","",seal.effect);
      const action=b.disabled?seal.goal:active?"Angelegt · Ablegen":"Anlegen";
      node(b,"span","",action);
      b.setAttribute("aria-label",seal.name+" · "+seal.effect+" · "+action);
    }
  }
  function armory(){
    const rack=node(body,"div","skin-rack");
    for(const [kind,w] of Object.entries(weapons)){
      const b=button(rack,w.name,kind===weapon,()=>{
        weapon=kind;
        body.replaceChildren();
        armory();
        body.querySelector('.skin-rack [aria-pressed="true"]').focus({preventScroll:true});
      });
      plate(b,looks[kind][data.skins[kind]]);
      if(w.boss&&!data.trophies.has(w.boss)){
        b.disabled=true;
        b.title=w.name+" · Sieg über "+bestiary[w.boss].name;
      }
    }
    node(body,"strong","",weapons[weapon].name+" · Optik wählen");
    const [goal,max]=Milestones.tasks[weapon];
    node(body,"p","",goal+" · "+data.legacy.counts[weapon]+" / "+max);
    const options=node(body,"div","skin-options");
    for(const [id,style] of Object.entries(styles)){
      const active=data.skins[weapon]===id;
      const b=button(options,style.name,active,()=>{
        if(active||!collection.equip(weapon,id))return;
        wear(weapon,id);
        sound.play("equip");
        body.replaceChildren();
        armory();
        body.querySelector('.skin-options [aria-pressed="true"]').focus({preventScroll:true});
        status();
      });
      b.disabled=!collection.unlocked(id,weapon);
      plate(b,looks[weapon][id],style.motion);
      node(b,"b","",style.name);
      const hint=b.disabled?(style.motion?"Meisterschaft":style.goal)+" · "+collection.progress(id,weapon).join("/"):active?"Angelegt":"Anlegen";
      node(b,"small","",hint);
      b.setAttribute("aria-label",style.name+" · "+hint);
    }
    node(body,"p","",data.divine?"Diese Auswahl gilt nur im Gottmodus.":"Die Optik gilt in allen Expeditionen. Die Werte der Waffe bleiben gleich.");
  }
  function deeds(){
    const grid=node(body,"div","deeds");
    for(const [id,[name,condition]] of Object.entries(secrets)){
      const have=data.earned.has(id);
      const card=node(grid,"div",have?"":"sealed");
      node(card,"small","","✦ "+String(grid.childElementCount).padStart(2,"0"));
      node(card,"b","",have?name:"Geheimer Erfolg");
      if(have)node(card,"p","",condition);
    }
  }
  function masteries(){
    node(body,"p","","Jede gemeisterte Waffe erhält vier animierte Optiken. Pro Angriff zählt höchstens ein Fortschritt.");
    const grid=node(body,"div","mastery-grid");
    for(const [id,[goal,max]] of Object.entries(Milestones.tasks)){
      const w=weapons[id],n=data.legacy.counts[id],locked=w.boss&&!data.trophies.has(w.boss);
      const b=button(grid,w.name+" · "+goal+" "+n+"/"+max,false,()=>{
        weapon=id;nav.querySelector('[data-tab="Waffenoptiken"]').click();
      });
      b.disabled=Boolean(locked);
      if(n===max)b.classList.add("complete");
      plate(b,looks[id][data.skins[id]]);
      const title=node(b,"b","",w.name);
      node(title,"small","",n===max?"✦ Meister":n+" / "+max);
      node(b,"span","",locked?"Besiege zuerst "+bestiary[w.boss].name+".":goal);
      const meter=node(b,"progress");
      meter.max=max;meter.value=n;meter.setAttribute("aria-label",w.name);
    }
  }
  function portraits(){
    node(body,"p","","Wähle ein Porträt für deine Figuren. Beruf und Werte bleiben erhalten.");
    const grid=node(body,"div","mask-grid");
    for(const [id,[name,goal]] of Object.entries(Milestones.masks)){
      const b=button(grid,name+" · "+goal,id===data.mask,()=>{
        if(!collection.selectMask(id))return;
        sound.play("equip");
        for(const t of grid.children)t.setAttribute("aria-pressed",t===b);
        refreshPortrait();status();
      });
      b.disabled=!Milestones.canWear(data,id);
      const c=node(b,"canvas");c.width=c.height=32;
      DungeonRenderer.drawPortrait(c,current().player.role,current().level.theme,id);
      node(b,"b","",name);node(b,"small","",goal);
    }
  }
  function refreshPortrait(){
    const s=current(),p=s.player;
    DungeonRenderer.drawPortrait($("portrait"),p.role,s.level.theme,data.mask);
    Visions.portrait($("portrait"),p.health/(Dungeon.normalizeProfiles(DUNGEON_CONFIG)[s.profile].health+Characters.stats(p).health));
  }
  function finales(){
    const grid=node(body,"div","deeds");
    for(const [id,[title,story,hint]] of Object.entries(Milestones.endings)){
      const have=data.legacy.ends.includes(id);
      const card=node(grid,"div",have?"":"sealed");
      node(card,"b","",have?title:"Versiegeltes Ende");
      node(card,"p","",have?story:hint);
    }
    node(body,"p","","Das erste passende Ende von oben entscheidet beim Bergen des Relikts.");
  }
  function fame(){
    const w=Milestones.week(),l=data.legacy;
    const week=node(body,"div","weekly-goal");
    node(week,"small","","WOCHE AB "+w.day+" · "+l.weeks.length+" Medaillen");
    node(week,"strong","",w.name+" · "+DUNGEON_CONFIG.profiles[w.profile].name);
    node(week,"p","",w.goal);
    node(week,"small","",l.weeks.includes(w.day)?"✦ Wochenmedaille errungen":"Spiel einrichten → Spielmodus → Wochenaufgabe");
    node(body,"strong","","Ruhmeshalle · Beste zehn Abenteuer");
    const list=node(body,"ol","rank-list");
    for(const r of l.records){
      const row=node(list,"li");
      node(row,"b","",r.name+" · "+(r.won?"Sieg":"Gefallen"));
      node(row,"span","",Chronicle.modes[r.mode][0]+" · E"+r.depth+" · "+r.kills+" besiegt · "+r.turns+" Züge");
      node(row,"small","",r.score+" Punkte");
    }
    if(!l.records.length)node(body,"p","",data.divine?"Der Gottmodus führt keine Rangliste.":"Dein erster abgeschlossener Lauf erhält hier seinen Platz.");
    else node(body,"p","","100 Punkte pro Ebene, 10 pro Sieg über einen Gegner, 1 pro Gold und 500 für den Abschluss.");
  }
  function hall(){
    stopHall=window.TrophyHall(body,collection,current().player,sound,archive().wings());
  }
  let stopHall;
  function leaveHall(){
    stopHall?.();stopHall=null;
    dialog.classList.remove("in-hall");
  }
  dialog.addEventListener("close",leaveHall);
  function open(){
    clear();
    selected=[...data.seen].at(-1);
    weapon=current().player.weapon;
    $("collection-depth").textContent=data.divine?"Gottmodus · Alles freigeschaltet":"Endloser Abstieg · Rekord "+(data.best?"Ebene "+data.best:"–");
    status();
    nav.replaceChildren();
    const show=tab=>Cabinet.show(archive(),tab,{body,node,plate,current,update,companion,sound});
    const counts=[
      ["Monsterbuch",book,data.seen.size+data.legacy.gold.length,Object.keys(entries).length+Milestones.gilded.length],
      ["Trophäenwand",wall,data.trophies.size,heads.length],
      ["Waffenoptiken",armory],
      ["Kampfsiegel",shrine,Object.keys(seals).filter(collection.available).length,Object.keys(seals).length],
      ["Erfolge",deeds,data.earned.size,Object.keys(secrets).length],
      ["Meisterschaften",masteries,Milestones.mastered(data),Object.keys(weapons).length],
      ["Porträts",portraits,Object.keys(Milestones.masks).filter(id=>Milestones.canWear(data,id)).length,Object.keys(Milestones.masks).length],
      ["Enden",finales,data.legacy.ends.length,Object.keys(Milestones.endings).length],
      ["Ruhmeshalle",fame],
      ["3D-Halle",hall],
      ["Kabinett",()=>show("finds"),archive().d.finds.size,100],
      ["Mutanten",()=>show("mutants")],
      ["Bilanz & Gefolge",()=>show("records")]
    ];
    for(const [label,draw,count,total] of counts){
      const b=button(nav,label,draw===book,()=>{
        leaveHall();
        dialog.classList.toggle("in-hall",draw===hall);
        for(const t of nav.children)t.setAttribute("aria-pressed",t===b);
        body.replaceChildren();
        draw();
        body.scrollTop=0;
      });
      b.dataset.tab=label;
      node(b,"span","",label);
      if(total)node(b,"small","",count+"/"+total);
    }
    body.replaceChildren();
    book();
    dialog.showModal();
    body.scrollTop=0;
  }
  $("collection-open").onclick=open;
  $("collection-close").onclick=()=>dialog.close();
  return {open,check,get archive(){return archive();},
    discover(s,e){collection.discover(s,e);archive().scan(e);},slay:(s,e)=>collection.slay(s,e),
    loot:id=>collection.loot(id),action:(s,effect,stats)=>collection.action(s,effect,stats),
    get mask(){return data.mask;},
    award:id=>collection.award(id),get seal(){return data.seal;}};
};
