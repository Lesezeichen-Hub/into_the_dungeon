window.createCollectionView=function(key,current,sound){
  "use strict";
  const $=id=>document.getElementById(id);
  const dialog=$("collection"),body=$("collection-body"),nav=$("collection-nav"),toast=$("discovery");
  const {entries,styles,heads,secrets}=DungeonCollection;
  const {beasts,mounts,looks,wear}=DungeonRenderer.collectionArt;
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
    toast.textContent=message+(notices.length>1?"  +"+(notices.length-1):"")+"  [K]";
    toast.hidden=false;
    timer=setTimeout(clear,3200);
  }
  const collection=DungeonCollection.create(key,notify);
  const {data}=collection;
  for(const [kind,id] of Object.entries(data.skins))wear(kind,id);

  function node(parent,tag,cls="",text=""){
    const el=document.createElement(tag);
    el.className=cls;
    el.textContent=text;
    parent.append(el);
    return el;
  }
  function plate(parent,img){
    const c=node(parent,"canvas");
    c.width=img.width;
    c.height=img.height;
    c.setAttribute("aria-hidden","true");
    c.getContext("2d").drawImage(img,0,0);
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
    $("collection-status").textContent=data.saved?"Für alle Figuren in diesem Browser · Separat vom Spielstand":"Speichern fehlgeschlagen · Änderungen gelten nur bis zum Neuladen.";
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
      const {kind,name,detail:description}=entries[id],b=bestiary[kind];
      plate(detail,beasts[id]);
      node(detail,"strong","",name);
      node(detail,"small","",id!==kind?"Variante · "+b.name:heads.includes(id)?"Boss":"Grundform");
      node(detail,"p","",description);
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
  }
  function wall(){
    const wall=node(body,"div","trophy-wall");
    for(const id of heads){
      const have=data.trophies.has(id);
      const hook=node(wall,"div",have?"":"vacant");
      plate(hook,mounts[have?id:"empty"]);
      node(hook,"b","",have||data.seen.has(id)?entries[id].name:"Unbekannt");
    }
    node(body,"p","","Besiege einen Boss, um seinen Kopf an die Wand zu hängen.");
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
    }
    node(body,"strong","",weapons[weapon].name+" · Optik wählen");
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
      b.disabled=!collection.unlocked(id);
      plate(b,looks[weapon][id]);
      node(b,"b","",style.name);
      const hint=b.disabled?style.goal+" · "+collection.progress(id).join("/"):active?"Angelegt":"Anlegen";
      node(b,"small","",hint);
      b.setAttribute("aria-label",style.name+" · "+hint);
    }
    node(body,"p","","Die Optik gilt für diese Waffe in allen Expeditionen. Ihre Werte bleiben gleich.");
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
  function open(){
    clear();
    selected=[...data.seen].at(-1);
    weapon=current().player.weapon;
    $("collection-depth").textContent="Endloser Abstieg · Rekord "+(data.best?"Ebene "+data.best:"–");
    status();
    nav.replaceChildren();
    const counts=[
      ["Monsterbuch",book,data.seen.size,Object.keys(entries).length],
      ["Trophäenwand",wall,data.trophies.size,heads.length],
      ["Waffenoptiken",armory,Object.keys(styles).filter(collection.unlocked).length,Object.keys(styles).length],
      ["Erfolge",deeds,data.earned.size,Object.keys(secrets).length]
    ];
    for(const [label,draw,count,total] of counts){
      const b=button(nav,label,draw===book,()=>{
        for(const t of nav.children)t.setAttribute("aria-pressed",t===b);
        body.replaceChildren();
        draw();
        body.scrollTop=0;
      });
      node(b,"span","",label);
      node(b,"small","",count+"/"+total);
    }
    body.replaceChildren();
    book();
    dialog.showModal();
    body.scrollTop=0;
  }
  $("collection-open").onclick=open;
  $("collection-close").onclick=()=>dialog.close();
  return {...collection,open};
};
