// Browser-wide discoveries are intentionally independent of character imports.
window.Cabinet=(()=>{
  "use strict";
  const {realms,events,strains,mutations}=Depths;
  const adjectives=["Blutiger","Vergessener","Flüsternder","Verfluchter","Frostiger","Giftiger","Ertrunkener","Bleicher","Schreiender","Gehäuteter"];
  const objects=["Trank","Schädel","Dolch","Spiegel","Schlüssel","Foliant","Stirnreif","Totenring","Kerzenstumpf","Kelch"];
  const curios=Array.from({length:100},(_,i)=>adjectives[Math.floor(i/10)]+" "+objects[i%10]);
  const combos=Object.keys(Dungeon.bestiary).flatMap(kind=>Object.keys(Chronicle.boss(kind)?mutations:strains)
    .map(id=>kind+"/"+id));
  const groups={worlds:Object.keys(realms),events:Object.keys(events),legends:Object.keys(realms),
    mutants:combos,finds:curios.map((_,i)=>i)};
  const pets={head:["Höllenschädel","confessor","Entzündet Gegner","10 Kuriositäten"],
    chest:["Schnapptruhe","mimic","Bringt pro Biss 1 Gold","Zwei legendäre Funde"]};
  const titles={
    "Knochenleser":d=>d.finds.size>=5,"Herr der Chimären":d=>d.mutants.size>=10,
    "Gottenschlächter":d=>d.legends.size>=3,"Henker der Tiefen":d=>d.kills>=100,
    "Weltenwanderer":d=>d.worlds.size===7,"Zeuge des Unmöglichen":d=>d.events.size===9,
    "Archivar der Verdammten":d=>d.finds.size===100
  };
  const names={finds:i=>curios[i],legends:id=>realms[id][4],worlds:id=>realms[id][0],events:id=>events[id][0],
    mutants:key=>{
      const [kind,id]=key.split("/");
      return (mutations[id]??strains[id])[0]+" · "+Dungeon.bestiary[kind].name;
    }};
  const safe=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  function create(key,divine,notify,sound,storage){
    let raw={};
    try{storage??=window.localStorage;raw=JSON.parse(storage.getItem(key))??{};}catch{}
    const d={kills:safe(raw.kills),elite:safe(raw.elite),fusions:safe(raw.fusions),swings:{},deaths:{},visits:{},saved:true};
    d.claims=new Set(Array.isArray(raw.claims)?raw.claims.filter(k=>typeof k==="string").slice(0,100):[]);
    for(const [group,keys] of Object.entries(groups)){
      const have=new Set(Array.isArray(raw[group])?raw[group]:[]);
      d[group]=new Set(keys.filter(id=>divine||have.has(id)));
    }
    const causes=["Falle","Bombe","Fluch","Feuer","Gift","Gegner und andere Gefahren"];
    for(const cause of causes)d.deaths[cause]=safe(raw.deaths?.[cause]);
    for(const id of Object.keys(Dungeon.weapons))d.swings[id]=safe(raw.swings?.[id]);
    for(const id of groups.events)d.visits[id]=safe(raw.visits?.[id]);
    const available=name=>divine||titles[name](d);
    d.title=Object.keys(titles).find(n=>n===raw.title&&available(n))??"";
    function save(){
      try{
        storage.setItem(key,JSON.stringify(d,(_,v)=>v instanceof Set?[...v]:v));
        d.saved=true;
      }catch{d.saved=false;}
    }
    function unlock(group,id){
      if(group==="events"&&groups.events.includes(id)){
        d.visits[id]++;
        if(d.events.has(id))save();
      }
      if(d[group].has(id)||!groups[group].includes(id))return;
      d[group].add(id);
      save();
      notify((group==="mutants"?"Mutantenlexikon · ":group==="finds"?"Kabinett · ":"Entdeckt · ")+names[group](id));
      if(group==="finds")sound.play("curio");
      if(group==="mutants"){
        const [,mod]=id.split("/");
        sound.play((mutations[mod]?"mut-":"strain-")+mod);
      }
    }
    function scan(e){
      if(e.affix||e.strain)unlock("mutants",e.kind+"/"+(e.affix??e.strain));
    }
    function find(s,source,slot){
      if(divine||d.finds.size===100)return;
      // Replaying the same chest or kill from a manual save must not fill the cabinet.
      const location=[s.depth,s.meta.seal,s.meta.realm,s.meta.secret,s.level.upper,source,slot].join("|");
      const claim=s.meta.id+"|"+location;
      if(d.claims.has(claim))return;
      const rng=Dungeon.randomFor(s.seed+"|"+location);
      if(source==="chest"&&rng()>.45)return;
      const missing=groups.finds.filter(n=>!d.finds.has(n));
      d.claims.add(claim);
      unlock("finds",missing[Math.floor(rng()*missing.length)]);
    }
    function kill(s,e){
      scan(e);
      d.kills++;
      if(e.victories>=2)d.elite++;
      if(e.fused)d.fusions++;
      if(Chronicle.boss(e.kind)||e.victories>=2||e.fused)find(s,"kill",s.meta.wave+"-"+s.level.enemies.indexOf(e));
      save();
    }
    function death(message){
      const reason=causes.find(c=>message.toLowerCase().includes(c.toLowerCase()))??
        (/Glocke|Plage|Welt bricht|Bluttribut/.test(message)?"Fluch":causes.at(-1));
      d.deaths[reason]++;save();
    }
    function wings(){
      const wings=[{name:"Legenden",color:"#fd6d84",items:groups.legends.map(id=>
        [realms[id][4],DepthArt.legend(id),d.legends.has(id)])}];
      for(let j=0;j<5;j++){
        const items=groups.finds.slice(20*j,20*j+20).map(i=>[curios[i],DepthArt.relic(i),d.finds.has(i)]);
        if(divine||items.some(x=>x[2]))wings.push({name:"Kabinett "+(j+1),color:["#fd9342","#db689d","#6dcfaf","#af9ee9","#98de74"][j],items});
      }
      return wings;
    }
    function swing(id){d.swings[id]++;save();}
    return {d,unlock,find,kill,scan,death,swing,wings,available,
      select(name){if(!name||available(name)){d.title=name;save();}},
      get title(){return d.title;}};
  }

  function show(archive,tab,{body,node,plate,current,update,companion,sound}){
    const {d}=archive;
    const s=current();
    const text=msg=>node(body,"p","",msg);
    const heading=msg=>node(body,"strong","",msg);
    const grid=()=>node(body,"div","cabinet-grid");
    function action(parent,label,fn){
      const b=node(parent,"button","quiet",label);b.type="button";b.onclick=fn;return b;
    }
    function card(parent,pic,name,detail){
      const c=node(parent,"article","");
      if(pic)plate(c,pic);
      node(c,"b","",name);node(c,"small","",detail);return c;
    }
    function refresh(){
      const y=body.scrollTop;body.replaceChildren();
      show(archive,tab,{body,node,plate,current,update,companion,sound});body.scrollTop=y;
    }
    if(!d.saved)text("Lokales Speichern fehlgeschlagen.");
    if(tab==="mutants"){
      heading("Mutantenlexikon · "+d.mutants.size+" / "+combos.length);
      text("Eine Sichtung genügt. Die Zahl zeigt, bei wie vielen Arten du das Merkmal schon gesehen hast.");
      const list=grid();
      for(const [id,[name,detail]] of Object.entries({...mutations,...strains})){
        const pool=combos.filter(k=>k.endsWith("/"+id)),seen=pool.filter(k=>d.mutants.has(k));
        const c=card(list,null,name+" · "+seen.length+"/"+pool.length,detail);
        if(!seen.length){node(c,"small","","Noch keine Sichtung");continue;}
        const preview=node(c,"div","mutation-preview");
        let index=0;
        const draw=()=>{
          const kind=seen[index].split("/")[0];
          preview.replaceChildren();
          plate(preview,DepthArt.mutant(DungeonRenderer.sprites[kind],mutations[id]?{affix:id}:{strain:id}));
          node(preview,"span","",Dungeon.bestiary[kind].name);
        };
        draw();
        action(c,seen.length===1?"Klang abspielen":"Nächste Art und Klang ›",()=>{
          index=(index+1)%seen.length;draw();sound.start();sound.play((mutations[id]?"mut-":"strain-")+id);
        });
      }
      return;
    }
    if(tab==="records"){
      const fav=Object.keys(d.swings).sort((a,b)=>d.swings[b]-d.swings[a])[0];
      heading("Persönliche Bilanz");
      text(d.kills+" besiegt · "+d.elite+" Elite · "+d.fusions+" Chimären · Lieblingswaffe "+(d.swings[fav]?Dungeon.weapons[fav].name+" ("+d.swings[fav]+")":"–"));
      text("Tode · "+Object.entries(d.deaths).map(([k,v])=>k+" "+v).join(" · "));
      heading("Titel für deine Figuren");
      const row=node(body,"div","cabinet-actions");
      for(const name of ["",...Object.keys(titles)]){
        const b=action(row,name||"Ohne Titel",()=>{archive.select(name);sound.play("equip");update();refresh();});
        b.disabled=!!name&&!archive.available(name);
        b.setAttribute("aria-pressed",d.title===name);
      }
      text("Titel für 5 und 100 Kuriositäten, 10 Mutanten, 3 Legenden, 100 Siege sowie alle Welten und Begegnungen.");
      heading("Einzigartiges Gefolge · ein Ruf pro Lauf");
      const list=grid();
      for(const [id,[name,kind,power,need]] of Object.entries(pets)){
        const c=card(list,DepthArt.site(id),name,power+" · "+need);
        const ready=id==="head"?d.finds.size>=10:d.legends.size>=2;
        const full=Chronicle.guards(s).length>=Chronicle.capacity(s);
        const b=action(c,!ready?"Gesperrt":full?"Gefolge voll":s.meta.petCalled?"Schon gerufen":"Rufen",()=>{
          if(companion({name,kind,pet:id,hp:Dungeon.bestiary[kind].hp,x:s.player.x,y:s.player.y})){
            s.meta.petCalled=true;sound.play("pet-"+id);update();refresh();
          }
        });
        b.disabled=full||!ready||s.meta.petCalled||s.status!=="playing";
      }
      heading("Seltene Begegnungen · "+d.events.size+"/9");
      const sites=grid();
      for(const id of [...d.events].sort((a,b)=>d.visits[a]-d.visits[b])){
        const c=card(sites,DepthArt.site(id),events[id][0]+" · "+d.visits[id]+"×",events[id][1]);
        action(c,"Anhören",()=>{sound.start();sound.play("wonder-"+id);});
      }
      return;
    }

    heading("Geheime Welten · "+d.worlds.size+"/7 besucht · "+d.legends.size+"/7 Legenden");
    text("Türkise Portale führen zu den Wächtern. Besiege sie für ihre Einzelstücke.");
    const list=grid();
    for(const id of groups.worlds){
      const found=d.legends.has(id);
      const c=card(list,found?DepthArt.legend(id):DepthArt.site(id),
        d.worlds.has(id)?realms[id][0]:"Unbekannte Welt",found?realms[id][4]:"Wächter unbesiegt");
      if(found){
        const icon=c.querySelector("canvas"),ctx=icon.getContext("2d");
        function animate(now){
          if(!body.closest("dialog")?.open||!icon.isConnected)return;
          ctx.clearRect(0,0,64,64);ctx.drawImage(DepthArt.legend(id,Math.floor(now/140)%8),0,0);
          requestAnimationFrame(animate);
        }
        requestAnimationFrame(animate);
      }
    }
    heading("Kuriositäten · "+d.finds.size+" / 100");
    text("Funde aus Truhen, Begegnungen, Bossen, Elitegegnern und Chimären. Jeder Fund ist neu.");
    const shelf=node(body,"div","curio-shelf");
    for(let i=0;i<100;i++){
      const have=d.finds.has(i);
      const slot=node(shelf,"div","",have?"":"◇");
      if(have)plate(slot,DepthArt.relic(i));
      node(slot,"small","",have?curios[i]:"#"+(i+1));
    }
  }
  return {create,show};
})();
