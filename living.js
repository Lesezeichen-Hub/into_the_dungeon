(() => {
  "use strict";
  const {canvas,prop}=Architecture;
  const ink="#100e20", ivory="#ffedbf", gold="#ffb452";
  function wall(kind,h,variant,rand,r,disk,skull){
    if(kind==="feast"){
      // Stone recesses, heraldic pennants and smoke-stained timber.
      for(let y=h-82;y>0;y-=80){
        if(variant%2===1){
          r(ink,10,y+7,44,58);r("#612f32",13,y+10,38,53);
          for(let j=0;j<47;j++){
            const u=Math.min(16,3+j*2);
            r("#25172c",32-u,y+j+13,u*2);
            for(let x=33-u;x<32+u;x++)if(x%8!==0&&j%13)r(j<30?"#b64032":"#f48635",x,y+j+13);
          }
          r("#cc8045",8,y+62,48,3);
          continue;
        }
        r("#241429",6,y,52,76);r("#411d32",9,y+2,46,71);
        for(let x=11;x<53;x++){
          const fold=Math.abs(x-32);
          const length=69-fold+(x%5===1?rand(6):0);
          r(["#7a1535","#9f213d","#b5293e","#6e1931"][Math.floor(x/4)%4],x,y,1,length);
          r("#dc8645",x,y+length-3,1,2);
        }
        for(const sign of [-1,1]){
          for(let i=0;i<14;i++){
            const x=31+sign*(7+Math.sin(i*.18)*7);
            r(gold,x,y+28-i,2,3);
            if(i%4===0)r(gold,x-sign*3,y+24-i,2,6);
          }
          r(gold,31+sign*7,y+24,2,12);
        }
        skull(32,y+30);r(gold,31,y+38,2,10);r(gold,28,y+44,8);
        r("#411d2a",4,y-5,56,6);r("#c48c4e",4,y-4,56,2);
      }
      for(const x of [0,56]){
        r("#2b1724",x,0,8,h);r("#97513d",x+2,0,4,h);r("#c17c4d",x+2,0,1,h);
        for(let y=h-7;y>0;y-=38)r("#db833c",x,y,8,2);
      }
    }
    if(kind==="bones"){
      r("#251928",0,0,64,h);
      for(let y=6;y<h;y+=12)for(let x=y%24===6?6:0;x<70;x+=12)skull(x,y);
      for(let y=h-38;y>0;y-=96){
        if(variant===1||variant===3&&y<h-45){
          r(ink,24,y-37,16,75);r(ink,6,y+4,52,15);
          r("#9d704b",28,y-34,8,66);r("#9d704b",10,y+8,44,7);
          r(ivory,30,y-32,3,61);r(ivory,12,y+10,40,2);skull(32,y+11);
          continue;
        }
        disk(ink,32,y,31,34);disk("#76584b",32,y,29,32);
        disk("#c19d72",32,y-4,28,28);disk("#efd7a7",31,y-8,25,24);
        disk(ivory,26,y-19,15,8);
        for(const side of [-1,1]){
          const x=32+side*13;
          disk("#8c674e",x,y+1,11,11);disk(ink,x,y,10,10);
          disk("#792334",x,y+2,4,3);r("#ff6640",x-1,y,3,4);r(ivory,x,y+1);
          for(let i=0;i<10;i++)r(ink,31+side*(1+i*.36),y+5+i,2,1);
          r("#a17e5b",x-4,y+12,8,8);
        }
        r(ink,14,y+18,36,13);
        for(let x=15;x<49;x+=5){
          const n=6+rand(6);
          r("#a57958",x,y+17,4,n);r(ivory,x,y+17,3,n-2);
        }
        for(let i=0;i<18;i++)r("#9f805b",34+Math.floor(i/4)*2+Math.round(Math.sin(i*.85)*2),y-32+i,2,1);
      }
    }
    if(kind==="ice"){
      // Facets change hue on either side of the crystal ridges.
      r("#112947",0,0,64,h);
      for(let i=0;i<h/2;i++){
        const x=rand(72)-4,y=rand(h+38)-12,w=2+rand(11),len=12+rand(42);
        const c=rand(3);
        for(let j=0;j<len;j++){
          const a=Math.sin(j/len*Math.PI)*w,b=x+(j-len/2)*(variant%2?.28:-.24);
          r(["#185790","#2874a5","#4397ba"][c],b-a,y+j,a+1);
          r(["#163868","#205484","#2e699c"][c],b,y+j,a);
          r(["#63bcde","#8ce9ff","#c3ffff"][c],b-a,y+j);
        }
      }
      for(let y=h-68;y>=0;y-=64){
        for(let x=0;x<64;x+=5){
          const len=5+rand(18);
          for(let i=0;i<len;i++){
            r("#85d9f6",x,y+i,5-i/len*5);r("#efffff",x,y+i);
          }
          r("#d2ffff",x,y-2,5,rand(6)+3);
        }
      }
    }
    if(kind==="woods"){
      // Several layers of trunks recede into mist behind the nearest tree.
      for(let y=0;y<h;y++)r("rgb(22,"+Math.floor(37+65*y/h)+","+Math.floor(49+52*y/h)+")",0,y,64);
      for(let i=0;i<13;i++){
        const x=rand(64),w=1+rand(3),c=i<7?"#2d565b":"#1d3943";
        for(let j=0;j<h;j++){
          const b=x+Math.sin(j*.046+i)*3;
          r(c,b,j,w);
          if((j+i*9)%42<20)r(c,b+(i%2?1:-1)*((j+i*9)%42),j,2);
        }
      }
      const root=variant%2?16:47;
      for(let j=0;j<h;j++){
        const x=root+5*Math.sin(j*.055+variant), w=8+Math.max(0,20-j)*.72;
        for(let i=-Math.floor(w);i<=w;i++){
          const light=Math.sin(i*1.41+j*.065)+Math.sin(i*2.7+j*.14)+i/w;
          r(light<-.8?ink:light<.3?"#291e30":light<1.6?"#543637":"#88604a",x+i,h-j);
        }
        for(let k=0;k<4;k++){
          const step=j-36-k*39;
          if(step<0||step>55)continue;
          const sign=k%2?-1:1;
          const b=root+sign*(step*.95+5*Math.sin(step*.12));
          r("#171528",b,h-j,Math.max(1,7-step*.15),2);
          if(step>15&&step<30)r("#271926",b-sign*(step-15)*1.5,h-j,2,2);
        }
      }
      for(let i=0;i<100;i++){
        const x=rand(64),y=h-rand(13);
        r(["#11272c","#215143","#527243"][rand(3)],x,y,3,rand(10)+1);
        if(i%13===1)r("#ceff85",x,y-3,2);
      }
    }
  }

  prop("banquet",1.24,.85,(r,disk,skull)=>{
    for(const x of [4,39]){r(ink,x,36,6,28);r("#965436",x+2,39,2,23);}
    r(ink,0,27,48,13);r("#a05537",1,28,46,9);
    for(let i=0;i<48;i++){
      const len=12+Math.round(3*Math.sin(i*.57));
      r(i%7<3?"#9c2440":"#c53544",i,35,1,len);r(gold,i,33+len);
    }
    for(const x of [8,36]){
      disk(ink,x,32,8,3);disk("#cba782",x,31,7,2);r(ivory,x-5,30,10);
      r("#fff0b5",x-1,16,3,12);r("#cc9853",x+1,15,2,12);r(ink,x,13,1,3);
      r(gold,x-4,27,9,2);
    }
    skull(22,25);
    for(const x of [12,30]){
      r(ink,x-3,22,6,5);r("#cc793a",x-2,23,4,4);r(gold,x,26,1,5);r(gold,x-2,30,5);
    }
  });
  prop("chair",.58,.36,r=>{
    for(const y of [10,33]){
      r(ink,2,y,41,9);r("#b46b3c",3,y+2,38,4);
      r("#5d3530",12,y+4,4,22);
    }
    r(ink,21,5,8,53);r("#e2994a",22,7,3,48);
    r("#96432f",24,43,23,6);r("#6e3732",27,54,20,5);
  });
  prop("crystal",.64,.84,r=>{
    for(const [x,y,a] of [[6,17,.32],[43,26,-.36],[26,1,.04]]){
      for(let j=y;j<64;j++){
        const w=Math.min(8,1+(j-y)*.44),u=x+(j-y)*a;
        r("#20447a",u-w-1,j,w*2+2);r("#4fbbec",u-w,j,w);r("#1e75bb",u,j,w);
        r("#c5ffff",u-w,j,2);r("#85e5ff",u,j);
      }
    }
  });
  for(const closed of [true,false])prop(closed?"gullet":"jawsGate",1.05,1.26,(r,disk)=>{
    disk(ink,24,32,24,34);disk("#651834",24,34,23,33);disk("#b02e52",24,33,20,29);
    disk(closed?"#481527":ink,24,36,17,28);
    for(let x=7;x<43;x+=4){
      const offset=Math.floor((x-24)**2/23);
      for(const side of [-1,1]){
        const len=(closed?26:9)-offset/2+x%5;
        for(let j=0;j<len;j++)r(j<4?"#af755d":ivory,x+1-j/len,36+side*(26-offset-j),4-j/len*4);
      }
    }
    if(closed){r(gold,19,29,10,12);disk(ink,24,33,2);r(ink,23,33,2,6);}
    else r("#5b213d",4,59,40,4);
  });
  Architecture.sprites.jawsGate.getContext("2d").clearRect(13,20,22,44);

  function decorate(props,l,rooms,kind,x,y,n){
    const same=(dx,dy)=>Dungeon.isFloor(l,x+dx,y+dy)&&rooms[y+dy][x+dx].architecture===kind;
    if(kind==="feast"||kind==="ice"){
      const edge=Dungeon.directions.find(([a,b])=>!same(a,b));
      if(!edge||Dungeon.at(l.start,x,y)||Dungeon.at(l.exit,x,y))return;
      if([...l.props,...l.items,...l.traps,...l.torches].some(t=>Dungeon.at(t,x,y)))return;
      const seating=kind==="feast"&&l.architecture==="feast"&&Math.abs(x-l.start.x)===2;
      if(seating||kind==="feast"&&n%3!==0||kind==="ice"&&n%4===0){
        const table=seating?(l.start.y-y)%5!==3:n%3===1;
        props.push({x:x+edge[0]*(seating?-.24:.37),y:y+edge[1]*.37,sprite:kind==="ice"?"crystal":table?"banquet":"chair",scenery:true});
      }
    }
  }

  const floors={};
  for(const kind of ["feast","ice","woods","bones","library","flesh","tentacles"]){
    const rnd=Dungeon.randomFor("floor:"+kind),rand=n=>Math.floor(rnd()*n);
    const tile=canvas(64,64,(r,disk)=>{
      if(kind==="tentacles"){
        r("#17152f",0,0,64,64);
        for(let j=0;j<64;j++){
          const x=32+Math.round(Math.sin(j*Math.PI/32)*16);
          r("#43305e",x-9,j,18);r("#654476",x-6,j,7);r("#d76997",x-5,j,1);
          if(j%8===4)disk("#48d9c0",x+5,j,2);
        }
        for(const n of [24,19,8])for(let j=0;j<160;j++){
          const a=j*Math.PI/80;
          r(j%6===0?"#81ffce":"#227e83",32+n*Math.sin(a),32+n*Math.cos(a));
        }
      }else if(kind==="feast"){
        r("#4c172c",0,0,64,64);
        for(let i=0;i<64;i++){
          const a=Math.abs(32-i);
          r("#921e37",a,i,65-a*2);
          for(const j of [a,64-a,32-a,32+a])r("#ca7843",j,i,2);
          r("#eba75b",1,i,1);r("#eba75b",62,i,1);
        }
        disk("#541832",32,32,12);disk("#bd6838",32,32,8);disk("#541832",32,32,6);
      }else if(kind==="ice"){
        r("#427daa",0,0,64,64);
        for(let i=0;i<120;i++){
          const x=rand(64),y=rand(64);
          r(i%2?"#5eadd244":"#1d418944",x,y,rand(24),rand(7));
        }
        for(let j=0;j<4;j++)for(let i=0;i<64;i++){
          const u=(i+Math.round(4*Math.sin(i*.27))+j*17)&63;
          r("#9bf1ff",u,i,2);r("#22548c",u+2,i);
        }
      }else if(kind==="woods"){
        r("#172529",0,0,64,64);
        for(let j=0;j<440;j++){
          const x=rand(64),y=rand(64);
          r(["#384239","#203c39","#526143","#211e24","#68543d"][rand(5)],x,y,rand(5)+2,rand(3)+1);
          if(j%9===0)r("#90904b",x+1,y+1,3);
        }
        for(let i=0;i<64;i++){
          const t=32+6*Math.sin(i*.17);
          r("#1b1422",i,t,1,6);r("#664536",i,t,1,3);r("#92634a",i,t);
        }
      }else if(kind==="flesh"){
        r("#551431",0,0,64,64);
        for(let j=0;j<210;j++){
          const x=rand(64),y=rand(64);
          disk("#5e1b34",x,y,7,5);disk("#912541",x,y,6,3);r("#ca4154",x-3,y-2,5);
        }
        for(let j=0;j<3;j++)for(let i=0;i<64;i++){
          const t=j*21+4*Math.sin(i*.27)+4;
          r("#41122c",i,t,1,4);r("#be2648",i,t,1,2);
        }
      }else{
        r(ink,0,0,64,64);
        const wood=kind==="library";
        for(let y=0;y<64;y+=wood?8:32)for(let x=0;x<64;x+=32){
          r(wood?"#66422f":"#514551",x,y,31,wood?7:31);
          r(wood?"#986144":"#82726a",x,y,30);
        }
        if(wood)for(let j=0;j<3;j++){
          const x=rand(48),y=rand(45);
          r("#b79871",x,y,10,14);r("#e1c18b",x,y,9,13);
          for(let i=2;i<12;i+=2)r("#91694a",x+2,y+i,rand(4)+3);
        }
        else for(let j=0;j<10;j++){
          const x=rand(64),y=rand(64);
          r("#b48c68",x,y,9,2);disk("#d9c49c",x,y,1);disk("#d9c49c",x+9,y,1);
        }
      }
      for(let i=0;i<800;i++)r(i%2?"#180c1e30":"#fffabb0e",rand(64),rand(64),2);
    });
    floors[kind]=tile.getContext("2d").getImageData(0,0,64,64).data;
  }

  // Rib vaults cross the nave in world space. Keep the centre clear at eye height.
  function ribs(l,rooms){
    const arches=[];
    for(let y=1;y<l.grid.length-1;y++){
      for(let x=1;x<l.grid[y].length-1;x++){
        if(rooms[y][x].architecture!=="bones"||!Dungeon.isFloor(l,x,y))continue;
        const left=x;
        while(rooms[y][x+1]?.architecture==="bones"&&Dungeon.isFloor(l,x+1,y))x++;
        const width=x-left+1;
        if(width>=3&&(l.architecture?width===3&&left===l.start.x-1:y%3===0)){
          arches.push({x:left+width/2,y:y+.5,radius:width/2});
        }
      }
    }
    return arches;
  }
  function ribColumn(arches,camera,rx,ry,depth,horizon,scale,data,width,col,spans){
    if(Math.abs(ry)<.001)return;
    for(let i=0;i<arches.length;i++){
      const a=arches[ry>0?arches.length-i-1:i], d=(a.y-camera.y)/ry;
      if(d<.12||d>=depth)continue;
      const t=Math.abs(camera.x+rx*d-a.x)/a.radius;
      if(t>1)continue;
      const arc=Math.sqrt(1-t*t);
      const z=1.42*arc+.10;
      let first=Math.max(0,Math.floor(horizon-(z+.22)*scale/d));
      for(const s of spans)if(s.distance<d)first=Math.max(first,Math.ceil(s.end));
      const last=Math.min(horizon,Math.ceil(horizon-(z-.12)*scale/d));
      for(let y=first;y<last;y++){
        const f=((horizon-y)*d/scale-z+.12)/.34;
        const b=(f<.1||f>.94?.18:f<.24?.54:f>.68?.74:1)/(1+d*.14);
        const k=(y*width+col)*4;
        data[k]=255*b;data[k+1]=216*b;data[k+2]=168*b;
      }
    }
  }

  // Particles follow their own world tile and disappear behind walls.
  function drift(ctx,motes,camera,dx,dy,depth,fov,horizon,scale,now){
    const half=depth.length/2;
    ctx.save();
    for(const {x,y,n,kind} of motes){
      const sx=x+.5-camera.x,sy=y+.5-camera.y,d=sx*dx+sy*dy;
      if(d<.38||d>10)continue;
      const t=now*.001+n, page=kind==="library"||kind==="stacks", mist=kind==="woods"||kind==="spores", fall=kind==="ice";
      const size=Math.max(1,Math.round(scale*.034/d));
      for(let j=0;j<(mist||fall?2:1);j++){
        const phase=t+j*1.71;
        const col=Math.floor(half+(sy*dx-sx*dy+.41*Math.sin(phase*.84))*half/(d*fov));
        if(col<0||col>=depth.length||depth[col]<d-.01)continue;
        const h=page?.63+.49*Math.sin(phase*.82):mist?.54+.44*Math.sin(phase*.33):
          fall?1.7-(phase*.31)%1.7:(phase*.41)%2.25-.77;
        const y0=Math.floor(horizon+scale*(.5-h)/d);
        if(page){
          ctx.save();ctx.translate(col,y0);ctx.rotate(.72*Math.sin(t));
          const w=Math.ceil(size*(.6+Math.abs(Math.cos(t))*2));
          ctx.fillStyle="#e9c88f";ctx.fillRect(-w,-size,w*2,size*3);
          ctx.fillStyle="#765449";ctx.fillRect(-w+1,0,w*1.2,1);ctx.fillRect(-w+1,size,w,1);
          ctx.restore();
        }else if(mist){
          if(Math.sin(phase*1.71)<-.42)continue;
          ctx.fillStyle="#ceff5633";ctx.fillRect(col-2,y0-2,5,5);
          ctx.fillStyle="#f1ff94";ctx.fillRect(col,y0,2,2);
        }else{
          ctx.fillStyle=fall?"#d3ffffbd":kind==="foundry"?"#ff8b38":"#ce83ffba";ctx.fillRect(col,y0,1,fall?1:3);
        }
      }
    }
    ctx.restore();
  }

  window.Living={wall,decorate,floors,ribs,ribColumn,drift};
})();
