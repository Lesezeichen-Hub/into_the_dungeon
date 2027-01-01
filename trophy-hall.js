// A separate, non-combat raycaster. No dungeon turns, physics or save writes.
window.TrophyHall=function(body,collection,player,sound,extra){
  "use strict";
  const {data}=collection,{legacy}=data;
  const {mounts,looks,sigils}=DungeonRenderer.collectionArt;
  const {entries,heads,seals,bossName}=DungeonCollection;
  const images={crown:Visions.icon("crown"),seal:Visions.icon("seal"),light:Architecture.sprites.astrolabe,seed:Architecture.sprites.glowcap};
  const wings=[
    {name:"Trophäen",color:"#f69444",items:[
      ...heads.map(id=>[data.marks[id]===undefined?entries[id].name:bossName(id,data.marks[id]),mounts[id],data.trophies.has(id)]),
      ...Object.entries(seals).map(([id,s])=>[s.name,sigils[id],collection.available(id)])
    ]},
    {name:"Waffen",color:"#6aeacf",items:Object.entries(Dungeon.weapons).map(([id,w])=>
      [w.name,looks[id][data.skins[id]],data.divine||player.owned.includes(id)||legacy.gear.includes(id)||data.trophies.has(w.boss)])},
    {name:"Relikte",color:"#c89bff",items:[
      ...Object.entries(Milestones.treasures).map(([id,title])=>[title,images[id],legacy.treasures.includes(id)]),
      ...Milestones.relics.map(id=>[Chronicle.items[id][0],Visions.icon(id),legacy.relics.includes(id)])
    ]},...(extra??[])
  ];
  function make(tag,cls,text,parent=body){
    const e=document.createElement(tag);e.className=cls;
    if(text)e.textContent=text;
    parent.append(e);return e;
  }
  const shortcuts=make("div","hall-doors");
  const canvas=make("canvas","hall-view");
  const caption=make("p","hall-caption");
  caption.setAttribute("aria-live","polite");
  const pad=make("div","hall-pad");
  const w=canvas.width=448,h=canvas.height=218,mid=h/2;
  canvas.tabIndex=0;
  canvas.setAttribute("aria-label","Trophäenhalle. Pfeiltasten zum Gehen und Drehen.");
  const ctx=canvas.getContext("2d",{alpha:false});
  ctx.imageSmoothingEnabled=false;
  const tiles=new Map(),plain=[];
  function wall(accent,item){
    const c=Architecture.canvas(96,96,(r,disk)=>{
      r("#140f1b",0,0,96,96);
      for(let y=0;y<96;y+=8)for(let x=y%16?-8:0;x<96;x+=16){
        r((x+y)%3?"#413443":"#322d3b",x,y,15,7);
        r("#604958",x,y,15);r("#261c2a",x,y+6,15);
      }
      for(const x of [0,87]){
        r("#271623",x,0,9,96);r("#825036",x+1,0,5,96);r("#d39d58",x+2,0,2,96);
        for(let y=7;y<96;y+=22)r("#c88249",x,y,9,2);
      }
      for(let y=4;y<85;y++){
        const a=Math.round(32*Math.sqrt(Math.min(1,(y-4)/28)));
        r("#281729",45-a,y,2*a+7);
        r(accent,47-a,y,2*a+3);
        if(y>6&&y<83)r("#171222",49-a,y,2*a-1);
      }
      r("#4e2d27",11,83,74,7);r("#ecb96a",11,83,74,2);
      r("#18131c",0,90,96,6);r("#87604a",0,90,96,2);
      if(!item){
        for(let j=0;j<4;j++)disk(["#632739","#aa4b31","#ffae35","#fff6ad"][j],48,45,11-j*3,20-j*4);
        r("#ab663e",44,59,9,18);r("#ffcb77",37,58,23,3);
      }else if(!item[2]){
        disk("#614439",48,48,13);disk("#241a24",48,48,11);
        r("#bf915a",45,46,6,9);disk("#efbf79",48,44,4);
      }
    });
    if(item?.[2]){
      const g=c.getContext("2d"),img=item[1],size=Math.min(62/img.width,58/img.height);
      g.imageSmoothingEnabled=false;
      const a=Math.round(size*img.width),b=Math.round(size*img.height);
      g.drawImage(img,48-(a>>1),49-(b>>1),a,b);
    }
    return {image:c,item};
  }
  // Opposite faces of a shared wall carry different exhibits.
  const extent=wings.length*6;
  const key=(x,y,face)=>(y*(extent+1)+x)*4+face;
  for(const [i,wing] of wings.entries()){
    const x=i*6;
    plain.push(wall(wing.color));
    const slots=[[3,0,0],[2,0,0],[4,0,0],[1,0,0],[5,0,0]];
    for(let y=1;y<=9;y++)if(y!==5)slots.push([0,y,3],[6,y,1]);
    const sorted=wing.items.slice().sort((a,b)=>Number(b[2])-Number(a[2]));
    sorted.forEach((item,j)=>{
      const [u,y,face]=slots[j];
      tiles.set(key(x+u,y,face),wall(wing.color,item));
    });
  }
  const open=(x,y)=>x>0&&x<extent&&y>0&&y<10&&(x%6!==0||y===5);
  const position={x:3.5,y:2.5,a:0};
  let from={...position},since=0,frame,closed=false,active=-1;
  function wingAt(x){return Math.min(wings.length-1,Math.floor(x/6));}
  function go(i){
    cancelAnimationFrame(frame);
    Object.assign(position,{x:3.5+i*6,y:2.5,a:0});from={...position};since=0;
    canvas.focus({preventScroll:true});render(performance.now());
  }
  for(const [i,wing] of wings.entries()){
    const count=wing.items.filter(item=>item[2]).length;
    const b=make("button","quiet",wing.name+" "+count+"/"+wing.items.length,shortcuts);
    b.type="button";b.onclick=()=>{sound.play("equip");go(i);};
  }
  function move(key){
    const now=performance.now();
    if(now-since<145)return;
    const p=position;
    from={...p};
    if(key==="ArrowLeft")p.a-=Math.PI/2;
    else if(key==="ArrowRight")p.a+=Math.PI/2;
    else{
      const sign=key==="ArrowUp"?1:-1;
      const x=p.x+sign*Math.round(Math.sin(p.a)),y=p.y-sign*Math.round(Math.cos(p.a));
      if(!open(Math.floor(x),Math.floor(y)))return;
      p.x=x;p.y=y;
    }
    since=now;sound.play("equip");
    cancelAnimationFrame(frame);render(now);
  }
  const keys=["ArrowLeft","ArrowUp","ArrowDown","ArrowRight"];
  for(const [i,label] of ["← Links","↑ Vor","↓ Zurück","→ Rechts"].entries()){
    const b=make("button","quiet",label,pad);
    b.type="button";b.onclick=()=>move(keys[i]);
  }
  function press(e){
    if(!keys.includes(e.key)||e.ctrlKey||e.altKey||e.metaKey)return;
    e.preventDefault();move(e.key);
  }
  const dialog=body.closest("dialog");
  dialog.addEventListener("keydown",press);
  function render(now){
    if(closed)return;
    const t=Math.min(1,(now-since)/145),u=t*t*(3-2*t);
    const x=from.x+(position.x-from.x)*u,y=from.y+(position.y-from.y)*u;
    const angle=from.a+(position.a-from.a)*u,dx=Math.sin(angle),dy=-Math.cos(angle);
    const index=wingAt(x);
    if(active!==index){
      active=index;
      for(const [i,b] of [...shortcuts.children].entries())b.setAttribute("aria-pressed",i===index);
    }
    const floor=ctx.createImageData(w,h),pixels=floor.data;
    const scale=207;
    for(let j=1;j<=mid;j++){
      const d=scale*.5/j,light=.26+.74*j/mid;
      for(let col=0;col<w;col++){
        const k=(col-w/2)/scale;
        const a=x+d*(dx-dy*k),b=y+d*(dy+dx*k);
        const tx=Math.floor(a*32)&31,ty=Math.floor(b*32)&31;
        const center=Math.abs(a-(index*6+3.5));
        const carpet=center<.76,trim=Math.abs(center-.72)<.028;
        const v=light*(tx===0||ty===0?.37:1);
        let m=((mid+j-1)*w+col)*4;
        pixels[m]=v*(trim?243:carpet?129:72);pixels[m+1]=v*(trim?174:carpet?25:58);
        pixels[m+2]=v*(trim?68:carpet?48:71);pixels[m+3]=255;
        m=((mid-j)*w+col)*4;
        const beam=ty<4||tx<4;
        pixels[m]=v*(beam?93:37);pixels[m+1]=v*(beam?55:25);pixels[m+2]=v*(beam?42:40);pixels[m+3]=255;
      }
    }
    ctx.putImageData(floor,0,0);
    for(let col=0;col<w;col++){
      const k=(col-w/2)/scale,rx=dx-dy*k,ry=dy+dx*k;
      const sx=rx<0?-1:1,sy=ry<0?-1:1;
      let mx=Math.floor(x),my=Math.floor(y);
      let dist=0,face;
      for(let i=0;i<extent+12;i++){
        const a=rx?(mx+(sx>0?1:0)-x)/rx:Infinity;
        const b=ry?(my+(sy>0?1:0)-y)/ry:Infinity;
        if(a<b){mx+=sx;dist=a;face=sx>0?1:3;}
        else{my+=sy;dist=b;face=sy>0?2:0;}
        if(!open(mx,my))break;
      }
      const tile=tiles.get(key(mx,my,face))??plain[index];
      const hit=face%2?y+ry*dist:x+rx*dist;
      const tex=Math.floor((hit-Math.floor(hit))*96);
      const size=Math.ceil(scale/dist),top=mid-(size>>1);
      ctx.drawImage(tile.image,face===2||face===3?95-tex:tex,0,1,96,col,top,1,size);
      ctx.fillStyle="rgba(10,4,20,"+Math.min(.85,.055*dist+(face%2?.1:0))+")";
      ctx.fillRect(col,top,1,size);
      if(col===w/2&&t===1){
        const item=tile.item;
        caption.textContent=item?(item[2]?"✦ ":"Noch verborgen · ")+item[0]:"Der Durchgang liegt in der Mitte der Seitenwand.";
      }
    }
    const left=w-extent*2-6;
    ctx.fillStyle="#130f1fe8";ctx.fillRect(left,5,extent*2+2,35);
    for(let a=1;a<extent;a++)for(let b=1;b<10;b++)if(open(a,b)){
      ctx.fillStyle="#775657";ctx.fillRect(left+a*2,6+b*3,2,3);
    }
    ctx.fillStyle="#ffe699";ctx.fillRect(left+x*2-1,5+y*3,3,3);ctx.fillRect(left+x*2+dx*3,5+y*3+dy*3,2,2);
    if(t<1)frame=requestAnimationFrame(render);
  }
  go(0);
  return ()=>{closed=true;cancelAnimationFrame(frame);dialog.removeEventListener("keydown",press);};
};
