// Build the collection plates from the same pixel art used by the dungeon.
window.createCollectionArt=function(source){
  "use strict";
  const {sprites,realms,bosses,iconArt}=source;
  const {styles,heads}=DungeonCollection;
  function blank(w,h){
    const c=document.createElement("canvas");
    c.width=w;c.height=h;return c;
  }
  function copy(img){
    const c=blank(img.width,img.height);
    c.getContext("2d").drawImage(img,0,0);
    return c;
  }
  function tint(img,palette){
    const c=copy(img),ctx=c.getContext("2d");
    const pixels=ctx.getImageData(0,0,c.width,c.height),p=pixels.data;
    const colors=palette.map(color=>parseInt(color.slice(1),16));
    for(let i=0;i<p.length;i+=4){
      if(!p[i+3])continue;
      const value=p[i]*.32+p[i+1]*.52+p[i+2]*.16;
      const rgb=colors[value<46?0:value<79?1:value<134?2:value<192?3:4];
      p[i]=rgb>>16;p[i+1]=(rgb>>8)&255;p[i+2]=rgb&255;
    }
    ctx.putImageData(pixels,0,0);
    return c;
  }
  function pen(c){
    const ctx=c.getContext("2d");
    return (color,x,y,w=1,h=1)=>{
      ctx.fillStyle=color;
      ctx.fillRect(Math.floor(x),Math.floor(y),w,h);
    };
  }
  const beasts={...sprites,penitent:realms.gallows.sprites.skeleton,lurker:realms.ink.sprites.slime,
    worm:bosses.gallows,deep:bosses.ink,
    bark:tint(sprites.boss,["#161526","#4c302b","#805334","#879d48","#caff89"]),
    plague:tint(sprites.rat,["#151628","#383527","#73843f","#bad95c","#ffffa3"]),
    thorn:tint(sprites.skeleton,["#180f20","#51363a","#95524b","#db9764","#fbdf9b"]),
    frost:tint(sprites.slime,styles.ghost.palette),cinder:tint(sprites.sentinel,styles.blood.palette)};
  for(const id of ["thorn","bark"]){
    const r=pen(beasts[id]),bright=id==="bark"?"#bcff7a":"#ff713e";
    for(const side of [-1,1]){
      for(let i=0;i<18;i++){
        const x=27+side*(9+i),y=11-Math.floor(i*.63);
        r("#251922",x-1,y,4,5);r("#a5663a",x,y,2,3);
        if(i%5===1){r("#81523c",x,y-6,2,7);r(bright,x-1,y-7,3,2);}
      }
      r(bright,26+side*5,16,4,2);
      if(id==="bark")for(let i=0;i<9;i++){
        const x=27+side*(6+i*2),y=26+(i*7%5);
        r("#30482d",x-2,y,6,9);r("#83bc4c",x,y,2,6);r(bright,x,y,2,2);
      }
    }
  }
  const p=pen(beasts.plague);
  for(const [x,y] of [[15,14],[20,10],[25,14],[13,21],[21,19],[27,24]]){
    p("#3b5422",x-1,y,6,5);p("#a5ce33",x,y-1,4,5);p("#ecff81",x,y,2,2);
  }
  const ice=pen(beasts.frost);
  for(const [x,y] of [[8,7],[15,1],[32,0],[39,8]]){
    for(let i=0;i<13;i++){
      const n=Math.min(3,Math.floor(i/3));
      ice("#2a85bc",x-n,y+i,n*2+1);ice("#d5ffff",x-n,y+i,n+1);
    }
  }
  const ember=pen(beasts.cinder);
  for(let i=0;i<19;i++){
    const x=18+i,y=8-(i*7%9);
    ember("#ff5322",x,y,1,7);ember("#ffcf42",x,y+3,1,5);
    ember("#ff7734",27+Math.floor(Math.sin(i*.66)*3),29+i,2,1);
  }
  ember("#fff5a8",19,16,18,2);

  const crops={boss:[13,0,29,25],bark:[1,0,54,25],deep:[12,5,40,45],worm:[12,5,40,45],
    god:[3,0,27,19],cathedral:[0,0,32,28],
    troll:[21,9,42,34],centaur:[12,2,27,25],medusa:[6,0,68,39],fenrir:[12,3,56,55],
    minotaur:[17,3,53,40],krampus:[19,2,43,43],baphomet:[19,0,43,44],oracle:[17,2,46,54]};
  function mount(id){
    const c=blank(96,84),r=pen(c),ctx=c.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    for(let y=0;y<77;y++){
      const w=Math.min(34,Math.round(9+y*2.7),Math.round((77-y)*1.25));
      r("#140f1b",46-w,4+y,2*w+4);
      r(y%5?"#b0783d":"#d6a461",48-w,4+y,2*w);
      if(w>4){
        r("#392023",51-w,4+y,2*w-6);
        for(let x=52-w;x<45+w;x+=5)r("#59302a",x,y+4,3);
      }
    }
    for(const x of [19,74])for(const y of [17,51]){
      r("#25151c",x-1,y-1,5,5);r("#ffd482",x,y,3,3);
    }
    if(id){
      const [x,y,w,h]=crops[id];
      const width=Math.min(82,Math.floor(53*w/h)),height=Math.floor(width*h/w);
      ctx.drawImage(beasts[id],x,y,w,h,48-(width>>1),36-(height>>1),width,height);
      r("#fac565",44,67,8,2);r("#fac565",47,60,2,11);
    }else{
      r("#c38e55",46,13,4,16);r("#c38e55",41,23,14,3);
      for(let i=0;i<13;i++){r("#7c5743",36+i,35+i,2,2);r("#7c5743",58-i,35+i,2,2);}
    }
    return c;
  }
  const mounts={empty:mount()};
  for(const id of heads)mounts[id]=mount(id);
  // Half of each relief, mirrored down its central axis. Metal, enamel and light.
  const reliefs={
    collector:[
      "         *","        *+","         +","  *     +#","  ++  * ++","  +#+++#+#","   +##+#+#","   +++++++",
      "   ########","    ++++++","   +##**##","    +#  ##","    #+###+","     #+#+#","      +###","       +#+"],
    hound:[
      "         *","        +#","         +","      ++++","    ++#++#","   +##+# #","   +  +  +","   +  + *+",
      "   +  +*+*","   +  +***","   +  +#*+","   + #+  +","   +##+# +","  ++++++++","   #######","        ++"],
    bomb:[
      "         *","         *","   *    *+","   **   *+","    *+  ++","  *  ++++#","   +++##+*","     +#+**",
      " *********","   +++#+**","     #+#+*","    *+#++#","   ++  ++#","   *    ++","         +","         *"],
    forge:[
      "      **","      *+","     *+","    *+++++","       ++","      *+","     *+","  ********",
      "  ++++++++","   +##++++","    +#####","      ##++","       ++#","       +#+","      +##+","    *+++++"],
    finish:[
      "         *","    *    +","    + *  #","    +++*++","    *+++++","    +##+#*","    +##+**","     +##+*",
      "      +##+","       +++","        *+","         +","        ++","        +#","       ++#","     +++++"],
    abyss:[
      "         *","         +","      *  +","    *  + #","     +####","    +++***","   +##*+++","  + #*+**#",
      " **##*+###","  + #*++##","   +##*+++","    +++***","     +####","    *  + #","      *  +","         +","         *"]
  };
  const sigils={};
  for(const [id,rows] of Object.entries(reliefs)){
    const c=sigils[id]=blank(52,52),r=pen(c);
    const {color,light}=DungeonCollection.seals[id];
    for(let y=0;y<52;y++)for(let x=0;x<52;x++){
      const d=Math.hypot(x-25.5,y-25.5);
      if(d<24)r(d>23?"#0b0810":d>22?"#cd9856":d>20?"#593639":d>19?"#996337":"#18111f",x,y);
    }
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,x=25+Math.cos(a)*21,y=25+Math.sin(a)*21;
      r("#311627",x-1,y-1,4,4);r(light,x,y,2,2);
    }
    for(const [y,row] of rows.entries())for(let x=0;x<10;x++){
      const paint={"*":light,"+":color,"#":"#673847"}[row[x]];
      if(paint)for(const side of [-1,1])r(paint,25+side*(9-x)*2,9+y*2,2,2);
    }
  }
  const gold={};
  for(const id of Milestones.gilded){
    const c=gold[id]=tint(sprites[id],["#39162b","#904517","#dc8814","#ffce38","#fffdab"]);
    const r=pen(c);
    for(let i=0;i<3;i++){
      const x=Math.floor(c.width*(.21+.3*i)),y=4+i*3;
      r("#fff9ac",x-2,y,5);r("#fffde0",x,y-2,1,5);
    }
  }
  function face(r,p,id){
    const ink="#100e20",bone="#ffecbe",gold="#ffcb4d";
    const [main,light]=({wolf:["#746385",bone],flame:["#a52e26","#ffaf37"],
      monarch:["#92432f",gold],oracle:["#513084","#4efbe6"],reaper:["#26364f","#65e9c2"],
      sun:["#c45621",gold]})[id];
    r(ink,0,0,32,32);
    for(let i=0;i<32;i+=2)r(main,i,31-i%9,1,8);
    const both=(color,path)=>{p(color,path);p(color,path.map(([x,y])=>[32-x,y]));};
    both(main,[[16,3],[8,6],[4,18],[8,22],[1,27],[0,32],[16,32]]);
    both(ink,[[16,8],[9,12],[8,19],[16,28]]);
    both(light,[[2,31],[5,26],[14,32]]);
    if(id==="wolf"){
      both(bone,[[16,6],[11,8],[3,1],[6,16],[11,21],[14,26],[16,26]]);
      both(main,[[5,5],[11,10],[8,12]]);
      both(ink,[[8,13],[15,16],[11,18]]);
      r(ink,14,21,4,3);
    }else if(id==="flame"){
      for(let x=6;x<27;x+=4){
        p("#ff4321",[[x-3,13],[x,1+x%5],[x+3,13]]);
        r(gold,x,8,2,6);
      }
      r(main,6,12,20,3);r(light,7,12,18,1);
      for(let x=10;x<23;x+=3)r(main,x,19,2,5);
    }else if(id==="monarch"||id==="reaper"){
      both(bone,[[16,10],[10,12],[9,18],[13,21],[13,24],[16,25]]);
      both(ink,[[9,14],[15,16],[12,19],[10,18]]);
      r(ink,15,18,2,3);
      for(let i=13;i<=19;i+=2)r(ink,i,22,1,3);
      if(id==="monarch"){
        both(gold,[[16,0],[12,7],[5,3],[8,12],[16,10]]);
        r("#ff234f",15,5,3,4);
      }else both(main,[[16,1],[8,5],[2,22],[9,13],[16,10]]);
    }else if(id==="oracle"){
      both(light,[[16,5],[9,1],[4,3],[12,5],[16,11]]);
      both(light,[[16,15],[8,9],[0,7],[7,14],[14,17]]);
      r(bone,13,9,7,4);r(ink,15,9,2,4);
      for(let i=9;i<24;i+=3)for(let y=19;y<29;y++)
        r(i%2?light:main,Math.floor(i+2*Math.sin(i+y*.5)),y,2,1);
    }else{
      for(let i=0;i<16;i++){
        const a=i*Math.PI/8;
        p(light,[[16+9*Math.cos(a-.14),15+9*Math.sin(a-.14)],[16+16*Math.cos(a),15+15*Math.sin(a)],
          [16+9*Math.cos(a+.14),15+9*Math.sin(a+.14)]]);
      }
      both(gold,[[16,6],[10,10],[8,17],[16,26]]);
      both(main,[[16,14],[16,24],[10,19]]);
      r(ink,10,14,12,3);
    }
    for(const x of [11,19])r(id==="wolf"||id==="monarch"?"#ff374b":light,x,16,3,1);
  }
  const looks={};
  for(const [kind,img] of Object.entries(iconArt)){
    const variants=looks[kind]={base:copy(img)};
    for(const [id,style] of Object.entries(styles)){
      if(!style.palette)continue;
      const c=variants[id]=tint(img,style.palette),r=pen(c);
      // Engrave the weapon silhouette. Transparent pixels remain transparent.
      const ctx=c.getContext("2d");
      ctx.globalCompositeOperation="source-atop";
      const size=img.width;
      for(let i=0;i<size;i++){
        if(id==="blood"&&i%7===1)r("#ff3d61",i,(i*7)%size,1,6);
        if(id==="void")r("#aa58ff",i,(i*2)%size,1,2);
        if(id==="crown"&&i%6===0){r("#ffe383",i,size-i-3,1,5);r("#fff0b0",i-1,size-i,3);}
        if(id==="ghost")r("#b5ffff",i,size-i-6);
      }
      ctx.globalCompositeOperation="source-over";
    }
  }
  // The belt, the forge, held weapons and thrown sprites share these canvases.
  function wear(kind,id){
    const c=iconArt[kind],ctx=c.getContext("2d");
    ctx.clearRect(0,0,c.width,c.height);
    ctx.drawImage(looks[kind][id],0,0);
    c.dataset.motion=styles[id].motion??"";
  }
  return {beasts,gold,face,mounts,sigils,looks,wear};
};
