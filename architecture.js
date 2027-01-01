(() => {
  "use strict";
  const cache=new Map(), sprites={}, sizes={};
  const ink="#100f1c",gold="#ffc970",bone="#e8d2a3";
  function canvas(w,h,paint){
    const c=document.createElement("canvas");
    c.width=w;c.height=h;
    const ctx=c.getContext("2d",{willReadFrequently:true});
    function r(color,x,y,a=1,b=1){
      ctx.fillStyle=color;
      ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(a),Math.ceil(b));
    }
    function disk(color,x,y,a,b=a){
      for(let j=-b;j<=b;j++){
        const w=Math.round(a*Math.sqrt(1-j*j/(b*b)));
        r(color,x-w,y+j,2*w+1);
      }
    }
    function skull(x,y){
      disk(ink,x,y,6,6);disk("#937763",x,y,5);disk(bone,x-1,y-1,4,4);
      r(bone,x-3,y+3,7,3);r(ink,x-4,y,3,2);r(ink,x+1,y,3,2);r(ink,x,y+2);
      for(let i=-2;i<=2;i+=2)r(ink,x+i,y+4,1,2);
    }
    paint(r,disk,skull);
    return c;
  }
  function wall(kind,height,variant){
    const id=kind+height+"-"+variant;
    if(cache.has(id))return cache.get(id);
    const h=height*64, rng=Dungeon.randomFor(id);
    const rand=n=>Math.floor(rng()*n);
    const tile=canvas(64,h,(r,disk,skull)=>{
      if(SanctumArt.palettes[kind])return SanctumArt.wall(kind,h,variant,rand,r,disk,skull);
      if(Vaults.palettes[kind])return Vaults.wall(kind,h,variant,rand,r,disk,skull);
      r(ink,0,0,64,h);
      const stone=kind==="flesh"?["#681a35","#8b2740","#b44051"]:
        kind==="lake"?["#1e404e","#245560","#355564"]:
        ["#3c3648","#4a4555","#5c5260"];
      for(let y=0;y<h;y+=8)for(let x=(y%16?-8:0);x<64;x+=16){
        r(stone[rand(3)],x,y,15,7);
        r("#ffffff22",x+1,y,12);
        r("#0f092433",x+2,y+5,11,2);
      }
      switch(kind){
        case "tentacles":{
          r("#151329",0,0,64,h);
          for(let y=0;y<h;y+=64){
            for(let i=0;i<80;i++)r("#453157",rand(64),y+rand(64),2,2);
            for(const sign of [-1,1])for(let i=0;i<64;i++){
              const x=32+sign*(19+Math.sin(i*.11+variant*1.7)*10);
              r(ink,x-8,y+i,17);
              r("#1e525e",x-6,y+i,13);r("#338683",x-4,y+i,6);
              r("#6de3c3",x-5,y+i,1);
              if(i%9===4){disk("#893c73",x+4,y+i,3);disk("#ff9aaf",x+4,y+i,1);}
            }
            disk(ink,32,y+24,18,14);disk("#884477",32,y+24,15,12);
            disk("#eb857d",32,y+24,13,9);disk(ink,32,y+24,11,8);
            for(let i=0;i<6;i++)r("#fdb58e",20+i*5,y+31-Math.abs(3-i),2,4+rand(6));
          }
          break;
        }
        case "glass":{
          const glass=["#53dafa","#7057e6","#ff427d","#ffbf67","#5f8bff"];
          for(let x=0;x<64;x++){
            const arc=Math.abs(x-32);
            const top=25+Math.floor(arc*1.35);
            if(arc>24)continue;
            r(ink,x,top,1,h-top-16);
            for(let y=top+6;y<h-23;y++){
              const a=(x+y)%16,b=(x-y+h)%16;
              if(a<2||b<2||Math.abs(x-32)<2||y%48<3)continue;
              r(glass[(Math.floor((x+y)/16)+Math.floor((x-y+h)/16)*2+variant)%5],x,y);
            }
          }
          disk(ink,32,h-75,21);disk(gold,32,h-75,19);disk(ink,32,h-75,17);
          for(let i=0;i<8;i++){
            const x=32+Math.cos(i*Math.PI/4)*11,y=h-75+Math.sin(i*Math.PI/4)*11;
            disk(glass[(i+variant)%5],x,y,4);
          }
          disk(gold,32,h-75,6);disk("#fff7cc",32,h-75,3);
          for(const x of [0,56]){
            r("#252039",x,0,8,h);r("#a78a7d",x+2,0,3,h);
            for(let y=0;y<h;y+=32)r(gold,x,y,8,2);
          }
          break;
        }
        case "bones":case "feast":case "ice":case "woods":
          Living.wall(kind,h,variant,rand,r,disk,skull);
          break;
        case "library":
          for(let y=0;y<h;y+=16){
            r("#261326",0,y,64,16);r("#ac6b41",0,y+13,64,2);r("#653539",0,y+15,64);
            for(let x=4;x<57;){
              const n=7+rand(6),w=2+rand(4);
              r(["#984443","#466763","#ad7134","#554478","#95305c"][rand(5)],x,y+13-n,w,n);
              r("#fbd68b",x,y+14-n,w);r("#efb368",x,y+10,w);
              x+=w+1;
            }
          }
          for(const x of [0,60])r("#77402d",x,0,4,h);
          break;
        case "prison":
          for(let y=5;y<h;y+=64){
            r(ink,8,y,48,54);skull(30,y+24);
            for(let x=8;x<57;x+=7){r("#564856",x,y,4,54);r("#ab795d",x,y,1,54);}
            for(const k of [3,45])r("#814837",5,y+k,55,5);
          }
          for(const x of [3,60])for(let y=0;y<h;y+=6){
            r(ink,x-1,y,5,7);r("#b2a1a0",x,y,3,5);r(ink,x+1,y+1,1,3);
          }
          break;
        case "flesh":
          for(let i=0;i<h*2;i++){
            const x=rand(64),y=rand(h);
            disk("#591530",x,y,7,4);disk("#952747",x,y,6,3);r("#d6495d",x-3,y-2,6);
          }
          for(let y=h-37;y>0;y-=64){
            disk(ink,32,y,19,12);disk("#d13454",32,y,18,11);disk("#faca8c",32,y,17,9);
            for(let x=4;x<64;x+=6)r(bone,x,y+21,4,2+rand(8));
          }
          break;
        case "city":
          for(let y=h-60;y>0;y-=64){
            r("#271826",0,y-3,64,7);r("#795446",0,y+3,64,2);
            for(let x=0;x<64;x+=32){
              r("#24192a",x,y,5,64);
              r(ink,x+7,y+11,22,32);r(rand(3)?"#e69953":"#482744",x+9,y+13,18,28);
              r(ink,x+17,y+12,2,31);r(ink,x+7,y+24,22,3);
              for(let i=0;i<19;i++)r("#613843",x+9+i,y+18+i,1,4);
              r("#946253",x+5,y+43,26,4);
            }
          }
          break;
        case "lake":case "abyss":
          for(let i=0;i<40;i++){
            const x=rand(64),j=rand(h-26);
            r("#0b1429",x,0,3,j);r(kind==="abyss"?"#ae69ec":"#60ffea",x,j,2,rand(6)+1);
          }
          break;
      }
    });
    const data=tile.getContext("2d").getImageData(0,0,64,h).data;
    cache.set(id,data);
    return data;
  }
  function prop(id,w,h,paint){
    sprites[id]=canvas(48,64,paint);
    sizes[id]=[w,h];
  }
  for(const up of [true,false])prop(up?"ascending":"descending",.9,1.08,(r)=>{
    for(let i=0;i<9;i++){
      const a=i*2;
      r(ink,10-a/2,24+i*4,28+a,5);
      r("#785c58",11-a/2,25+i*4,26+a,3);
      r(gold,11-a/2,24+i*4,26+a);
    }
    for(let i=0;i<9;i++)r(gold,24-i,up?2+i:19-i,i*2+1);
    r(gold,22,up?9:2,5,10);
  });
  prop("shelf",1.3,2,(r)=>{
    r("#261326",0,0,48,64);
    for(let i=0;i<64;i+=12){
      for(let x=2;x<45;x+=4){
        r(["#984443","#466763","#ad7134","#554478"][(x+i)/4%4|0],x,i,3,10);
        r(gold,x,i+2,3);
      }
      r("#ac6b41",0,i+10,48,2);
    }
  });
  prop("pendulum",.95,1.95,(r,disk)=>{
    for(let y=0;y<48;y+=4){r(ink,22,y,5,5);r("#dbb99b",23,y,2,3);}
    disk(ink,24,49,13);disk("#ceccdc",24,49,12);disk("#5a4554",24,45,11);
    disk(gold,24,45,3);r("#b51738",20,59,5,4);
  });
  prop("leviathan",1.3,.52,(r,disk)=>{
    for(let i=0;i<32;i++){
      const x=12+Math.sin(i*.15)*9;
      r("#302447",x,14+i,11,4);r("#78aca5",x+2,14+i,3,4);
    }
    disk("#362045",30,42,16);disk("#fc835b",30,40,9,7);disk(ink,30,40,2,7);
    for(let i=0;i<7;i++)r("#61c4d6",i*6,56+i%2*4,12,2);
  });
  prop("cap",1.1,1.63,(r,disk)=>{
    r("#663e58",19,21,10,42);r("#e9babb",20,28,5,31);
    disk("#483157",24,23,23,12);disk("#70ede3",24,20,22,12);disk("#308e9c",24,21,19,10);
    for(let i=0;i<8;i++)disk("#a5ffcc",8+i*5,18+(i*7%10),2);
    r("#bafdfa",4,28,41,3);
  });
  function details(l,rooms){
    const props=[];
    if(l.sanctum)SanctumArt.details(l,props);
    for(let y=1;y<l.grid.length-1;y++)for(let x=1;x<l.grid[y].length-1;x++){
      const kind=rooms[y][x].architecture;
      if(l.grid[y][x])continue;
      const n=x*13+y*7;
      Vaults.decorate(props,l,rooms,kind,x,y,n);
      if(!kind)continue;
      if(Dungeon.blade(l,x,y))props.push({x,y,sprite:"pendulum"});
      if(kind==="lake"&&n%11===1&&x!==l.start.x)props.push({x,y,sprite:"leviathan"});
      if(kind==="forest"&&n%4===0)props.push({x:x+.36,y,sprite:"cap"});
      if(kind==="tentacles"&&x!==l.start.x&&n%3===0){
        const edge=Dungeon.directions.find(([a,b])=>l.grid[y+b][x+a]);
        if(edge)props.push({x:x+edge[0]*.39,y:y+edge[1]*.39,sprite:"tentacle",scenery:true});
      }
      Living.decorate(props,l,rooms,kind,x,y,n);
    }
    return props;
  }
  // The moon and the skyline stay fixed in world space while the camera turns.
  const night=canvas(512,160,(r,disk)=>{
    const random=Dungeon.randomFor("night");
    for(let i=0;i<16;i++)r("rgb("+(20+i*3)+","+(13+i)+","+(42+i*3)+")",0,i*10,512,10);
    for(let i=0;i<260;i++)r(i%3?"#edd3bb":"#89649f",random()*512,random()*135);
    disk("#eb9d86",262,48,25);disk("#ffda9c",262,48,23);disk("#32204b",271,42,19);
    for(let i=0;i<512;i+=12){
      const y=95+random()*38;
      r("#1c132d",i,y,12,65);
      for(let j=0;j<7;j++)r("#1c132d",i+j,y-2*j,12-2*j,2);
      if(random()<.55)r("#ff9066",i+4,y+4,2,6);
    }
  }).getContext("2d").getImageData(0,0,512,160).data;

  function shafts(camera,rx,ry,depth,horizon,eye,scale,data,width,height,col){
    if(Math.abs(ry)<.001)return;
    for(const plane of [2.5,7.5,12.5]){
      const d=(plane-camera.y)/ry;
      if(d<.3||d>depth)continue;
      const x=camera.x+rx*d;
      const bottom=Math.min(height,horizon+scale*eye/d);
      for(let y=0;y<bottom;y++){
        const z=eye-(y-horizon)*d/scale;
        const pane=(x+z*.74+plane*.58)%3;
        if(pane>1.25||z>4.5)continue;
        const i=(y*width+col)*4;
        const light=Math.min(1,z*2,4.5-z);
        const red=Math.floor(pane*4)%2;
        data[i]+=(red?41:10)*light;
        data[i+1]+=(red?12:30)*light;
        data[i+2]+=43*light;
      }
    }
  }
  // Intersect the horizontal gallery slab and its exposed edges separately.
  // Both storeys use the same world coordinates and the same outside walls.
  function deck(upper,camera,rx,ry,depth,horizon,eye,scale,data,width,height,col,aim,marks,markPixel){
    if(eye>1.2&&eye<1.35)return;
    const above=eye>1.35;
    const plane=above?1.35:1.2;
    const near=above?horizon+1:0,far=above?height:horizon;
    for(let row=near;row<far;row++){
      const d=(eye-plane)*scale/(row-horizon);
      if(d>=depth)continue;
      const wx=camera.x+rx*d,wy=camera.y+ry*d,x=Math.floor(wx),y=Math.floor(wy);
      if(!Dungeon.isFloor(upper,x,y))continue;
      const u=Math.floor(wx*64)&63,v=Math.floor(wy*64)&63,k=(row*width+col)*4;
      const beam=u<4||u>59||v<4||v>59;
      const light=(beam?1.5:v%8===0?.34:.9+((u*7+v*13)%5)*.045)*(above?1:.63)/(1+d*.13);
      data[k]=145*light;data[k+1]=88*light;data[k+2]=58*light;
      if(marks)markPixel(k,marks.get((y*64+x)*5)?.[v*64+u]);
      if(aim?.area.has(x+","+y)){data[k]=220;data[k+1]=beam?190:47;}
    }
    // Draw near edges last so the railing of the far balcony is occluded.
    for(const axis of [0,1]){
      const dir=axis?ry:rx, origin=axis?camera.y:camera.x;
      if(Math.abs(dir)<.001)continue;
      const step=Math.sign(dir);
      let edge=step>0?Math.floor(origin+dir*depth):Math.ceil(origin+dir*depth);
      for(;step*(edge-origin)>.001;edge-=step){
        const d=(edge-origin)/dir;
        if(d>depth||d<.1)continue;
        const cross=axis?camera.x+rx*d:camera.y+ry*d;
        const test=a=>axis?Dungeon.isFloor(upper,Math.floor(cross),a):Dungeon.isFloor(upper,a,Math.floor(cross));
        if(test(edge)===test(edge-1))continue;
        const u=Math.floor(cross*64)&63;
        const top=Math.max(0,Math.floor(horizon+(eye-1.6)*scale/d));
        const bottom=Math.min(height,Math.ceil(horizon+(eye-1.2)*scale/d));
        for(let row=top;row<bottom;row++){
          const z=eye-(row-horizon)*d/scale;
          if(z>1.38&&z<1.56&&u%16>2)continue;
          if(above){
            const hit=.5*scale/(row-horizon);
            if(hit<d-.02&&Dungeon.isFloor(upper,Math.floor(camera.x+hit*rx),Math.floor(camera.y+hit*ry)))continue;
          }
          const k=(row*width+col)*4;
          const l=(z>1.56||z>1.32&&z<1.37||z<1.22?1.32:u%16<3?.36:.68)/(1+d*.14);
          data[k]=183*l;data[k+1]=118*l;data[k+2]=66*l;
        }
      }
    }
  }
  window.Architecture={wall,sprites,sizes,details,deck,night,shafts,canvas,prop};
})();
