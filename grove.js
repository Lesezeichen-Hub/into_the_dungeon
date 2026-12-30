// Pixel materials are generated once per floor. The fourth channel is emitted light.
window.createGrove = function createGrove(art, noise) {
  "use strict";
  const caps = [
    ["#161430","#28406b","#217e9d","#42d6c6","#c0fff0"],
    ["#260f27","#7d264b","#cb435e","#fa805b","#ffe5a0"],
    ["#18112d","#3b3062","#7055ac","#c892ee","#ffe3fa"]
  ];

  function mushroom(r, x, y, radius, length, tint) {
    const [dark, shade, main, rim, glint]=caps[tint];
    const stem=Math.max(1,Math.round(radius*.22));
    for(let i=0;i<length;i++){
      const left=x-stem+Math.round(Math.sin(i/length*3)*stem);
      r(dark,left-1,y+i,stem*2+2,1);
      r(shade,left,y+i,stem*2,1);
      r(i<length*.6?glint:rim,left,y+i,stem,1);
    }
    for(let i=-radius;i<=radius;i++){
      const h=Math.sqrt(1-(i/radius)**2);
      const top=y-Math.round(h*radius*.68);
      const lip=y+Math.round(h*radius*.15);
      r(dark,x+i,top-1,1,lip-top+3);
      r(i<0?main:shade,x+i,top,1,lip-top+1);
      if(h>.35)r(i<0?rim:main,x+i,top,1,Math.ceil(h*radius*.23));
      r(i%3?rim:glint,x+i,lip,1,1);
      if(h>.63&&i%4===0)r(glint,x+i,top+1,1,1);
    }
  }

  function colony(r,x,y,size,variant) {
    const tint=variant%3;
    mushroom(r,x,y,size,size,tint);
    mushroom(r,x-size,y+Math.round(size*.6),Math.ceil(size*.57),Math.ceil(size*.65),tint);
    mushroom(r,x+size-1,y+size,Math.ceil(size*.43),Math.ceil(size*.5),tint);
  }

  function texture(height, style, variant, pier) {
    const rng=Dungeon.randomFor([height,style,variant,pier].join("/"));
    const rand=n=>Math.floor(rng()*n);
    const h=64*height;
    const pixels=new Uint8ClampedArray(64*h*4);
    const colors=new Map();
    function r(color,x,y,w=1,tall=1,glow=0){
      if(!colors.has(color)){
        const n=parseInt(color.slice(1),16);
        colors.set(color,[n>>16,n>>8&255,n&255]);
      }
      const c=colors.get(color);
      for(let j=Math.max(0,y);j<Math.min(h,y+tall);j++)for(let i=Math.max(x,0);i<Math.min(64,x+w);i++){
        const k=(j*64+i)*4;
        pixels[k]=c[0];pixels[k+1]=c[1];pixels[k+2]=c[2];pixels[k+3]=glow;
      }
    }
    const stone=["#282a3a","#343947","#414852","#505560","#666d70"];
    for(let y=0;y<h;y+=8){
      for(let x=(y%16?-10:0);x<64;x+=20){
        const shade=rand(3);
        r("#111522",x,y,20,8);
        r(stone[shade],x,y,19,7);
        r(stone[shade+1],x,y,19,1);
        r(stone[shade+1],x,y,1,7);
        for(let i=0;i<8;i++)r(stone[rand(3)],x+rand(18),y+rand(6),1+rand(2),1);
      }
    }
    // Pointed lancets and leading, cut into the upper storeys.
    if(height>=2 && (pier||variant%3!==0)){
      const y0=12, length=h-48;
      for(let x=-21;x<=21;x++){
        const y=y0+Math.round(Math.abs(x)*.68+x*x*.035);
        r("#121525",32+x,y,1,length-y);
        r("#69646b",32+x,y,1,3);
        r("#312f43",32+x,y+3,1,4);
        r("#9d825f",32+x,y+7,1,1);
        if(Math.abs(x)<16)for(let j=y+10;j<length-3;j++){
          const band=Math.floor((j-y0)/25);
          const colors=style==="roots"?["#7b992e","#e8bb53","#fcdf91"]:["#195970","#268d88","#62e7bd"];
          const lead=(j+x+320)%15===0||(j-x+320)%15===0||Math.abs(x)%8===0;
          r(lead?"#1b2433":colors[(band+rand(2))%3],32+x,j,1,1,lead?0:115);
        }
      }
      r("#12131b",8,length,48,5);r("#a69872",9,length,46,1);
    }
    if(pier){
      for(const x of [0,6,52,58]){
        r("#191828",x,0,6,h);
        r("#606168",x+1,0,4,h);r("#98918a",x+1,0,1,h);
      }
      for(const y of [0,8,h-53,h-11,h-6]){
        r("#141823",0,y,64,6);r("#5c5658",0,y,64,4);r("#ad9779",0,y,64,1);
      }
    }
    const leafy=style==="wild"||style==="roots";
    const bark=["#100f1c","#281f27","#493033","#755043","#a17753","#b89969"];
    function root(ax,ay,bx,by,w,tip,curve){
      const steps=Math.max(1,Math.abs(ay-by),Math.abs(ax-bx));
      const phase=rng()*6;
      for(let n=0;n<=steps;n++){
        const t=n/steps;
        const x=Math.round(ax+(bx-ax)*t+curve*Math.sin(Math.PI*t)+w*.23*Math.sin(phase+t*10));
        const y=Math.round(ay+(by-ay)*t);
        const size=Math.max(1,Math.round(w+(tip-w)*t));
        r(bark[0],x-size-2,y,2*size+4,1);
        for(let i=-size;i<=size;i++){
          const ridge=Math.sin((i+size)*1.54+t*5+phase);
          const c=Math.max(1,Math.min(5,Math.round(3-i/size+ridge+rng()*.55)));
          r(bark[c],x+i,y,1,1);
        }
      }
    }
    if(leafy){
      const x=variant%2?14:48;
      for(let i=0;i<6;i++)root(x,h-44,rand(76)-6,h+2,6,1,rand(28)-14);
      for(let i=0;i<5;i++)root(x,h-60,(i-1)*23,0,6,2,rand(42)-21);
      root(x,h+1,x,h-75,10,6,variant%2?5:-5);
      for(let i=0;i<4;i++)root(x+rand(6),h-24,rand(64),h-63-rand(h-63),2,1,rand(32)-16);
    }
    const leaves=["#19362d","#345737","#56823c","#a4b95d"];
    for(let i=0;i<(leafy?17:5);i++){
      const x=rand(64),y=i%2?0:h-60;
      const len=8+rand(leafy?56:22);
      for(let j=0;j<len;j++){
        const a=x+Math.round(Math.sin(i+j*.19)*3);
        r(leaves[0],a,y+j,2,1);r(leaves[1],a,y+j,1,1);
        if(j%5===0){
          const side=rand(2)?1:-1;
          r(leaves[0],a+side-2,y+j,5,4);
          r(leaves[1+rand(3)],a+side-1,y+j,3,2);
          r(leaves[2],a+side*2-1,y+j+2,2,1);
        }
      }
    }
    for(let x=0;x<64;x++)r(leaves[rand(3)],x,h-1-rand(6),1,6);
    if(style!=="roots"){
      const lum=(color,x,y,w,tall)=>r(color,x,y,w,tall,["#c0fff0","#ffe5a0","#ffe3fa"].includes(color)?230:color===caps[0][3]?150:45);
      for(let i=0;i<height*2;i++){
        const y=h-19-i*30-rand(10);
        const x=(i%2?38:9)+rand(14);
        const tint=(variant+i)%3;
        const radius=5+rand(6);
        for(let j=-16;j<=16;j++)for(let k=-16;k<=16;k++){
          if(x+k<0||x+k>63||y+j<0)continue;
          const idx=((y+j)*64+x+k)*4;
          const a=Math.max(0,1-(k*k+j*j)/256);
          pixels[idx]+=tint?35*a:0;pixels[idx+1]+=tint?3*a:49*a;pixels[idx+2]+=41*a;
        }
        colony(lum,x,y,radius,tint);
      }
    }
    return pixels;
  }

  const clusters=caps.map((_,i)=>art(48,40,r=>colony(r,24,16,12,i)));
  function prepare(level,floor){
    const base=Dungeon.entrance(floor);
    const {style,height}=base;
    const rooms=level.grid.map((row,y)=>row.map((_,x)=>Dungeon.sections[level.sections?.[y][x]]??base));
    const textures=new Map();
    function material(x,y,side,{height,style}){
      const pier=level.grid[y-1]?.[x]===0&&level.grid[y+1]?.[x]===0
        &&level.grid[y][x-1]===0&&level.grid[y][x+1]===0;
      const i=(x*5+y*7+side)%8;
      const key=style+":"+height+":"+(i+Number(pier)*8);
      if(!textures.has(key))textures.set(key,texture(height,style,i,pier));
      return textures.get(key);
    }
    const clumps=[];
    for(let y=1;y<level.grid.length-1;y++)for(let x=1;x<level.grid[y].length-1;x++){
        const style=rooms[y][x].style;
        if(style!=="wild"&&style!=="fungi")continue;
        if(level.grid[y][x]||noise(x,y,9)>.38)continue;
        const edge=Dungeon.directions.find(([a,b])=>level.grid[y+b][x+a]);
        if(edge)clumps.push({x:x+edge[0]*.39,y:y+edge[1]*.39,sprite:"cluster",variant:(x*3+y)%3});
    }
    const arches=[];
    if(floor.hall && height>=2){
      for(let d=3;d<Math.min(12,level.start.y-1);d+=4){
        const x=level.start.x,y=level.start.y-d;
        if(level.grid[y][x-2]&&level.grid[y][x+2])arches.push({x:x+.5,y:y+.5});
      }
    }
    return {style,height,rooms,material,clumps,arches,grid:level.grid};
  }
  // Intersect a view ray with each transverse arch, furthest first. The clear
  // opening is always taller than the creatures passing beneath it.
  function archColumn(room, camera, rx, ry, depth, horizon, scale, data, width, col, spans){
    if(!room.arches.length||Math.abs(ry)<.001)return;
    for(let i=0;i<room.arches.length;i++){
      const arch=room.arches[ry<0?room.arches.length-1-i:i];
      const row=room.grid[Math.floor(arch.y)], center=Math.floor(arch.x);
      if(!row[center-2]||!row[center+2])continue;
      const d=(arch.y-camera.y)/ry;
      if(d<.1||d>=depth)continue;
      const x=(camera.x+rx*d-arch.x)/1.51;
      if(Math.abs(x)>1)continue;
      const top=horizon-(room.height-.5)*scale/d;
      const arc=Math.sqrt(1-x*x);
      const bottom=top+(.24+(1-arc)*Math.min(1.8,room.height-1.6)+Math.abs(x)*.1)*scale/d;
      const u=Math.floor((x+1)*96);
      const green=room.style==="roots"||room.style==="wild";
      const drape=green&&noise(u,5)>.54?noise(u,8)*.85:0;
      const last=Math.min(horizon,bottom+drape*scale/d);
      if(last<0)continue;
      const light=1/(1+d*.065);
      let first=Math.max(0,Math.ceil(top));
      for(const span of spans)if(span.distance<d)first=Math.max(first,Math.ceil(span.end));
      for(let y=first;y<=last;y++){
        const v=Math.floor((bottom-y)*64*d/scale);
        const k=(y*width+col)*4;
        const stone=v<0?[50,108,52]:v<2?[22,17,28]:v<5?[181,145,86]:v<8?[73,62,69]:
          v<11?[121,120,112]:u%9===0?[26,26,36]:[64,59,68];
        const b=light*(.8+noise(u,v)*.38);
        data[k]=stone[0]*b;data[k+1]=stone[1]*b;data[k+2]=stone[2]*b;
      }
    }
  }
  function spores(ctx,angle,now,shade){
    ctx.save();
    for(let i=0;i<78;i++){
      const t=now*.00035+i;
      const x=Math.floor(((noise(i,5)*1900-angle*302.4+Math.sin(t)*16)%1900+1900)%1900);
      if(x>ctx.canvas.width)continue;
      const y=Math.floor(((noise(i,6)*265-t*(10+noise(i,7)*11))%270+270)%270);
      ctx.globalAlpha=(.4+.35*Math.sin(t*3))*(shade ? .25 : 1);
      ctx.fillStyle=i%4?"#a8ffe1":"#ffcb94";
      ctx.fillRect(x,y,i%3?1:2,i%3?1:2);
    }
    ctx.restore();
  }
  function emblem(canvas){
    const {width:w,height:h}=canvas;
    const image=art(w,h,(r)=>{
      r("#0d1722",0,0,w,h);
      for(let x=0;x<w;x++){
        r("#215044",x,0,1,Math.floor(noise(x,3)*10));
        if(x%31===3)r("#26343a",x,0,6,h);
        r("#588552",x,h-1-Math.floor(noise(x,2)*5),1,6);
      }
      if(w>50)for(let i=0;i<9;i++)colony(r,18+i*41,h-16-Math.floor(noise(i,1)*18),8,i%3);
      colony(r,w/2,h-24,13,0);
    });
    canvas.getContext("2d").drawImage(image,0,0);
  }
  return {prepare,clusters,spores,emblem,archColumn};
};
