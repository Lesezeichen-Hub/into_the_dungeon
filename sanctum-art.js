(() => {
  "use strict";
  const {canvas,prop}=Architecture;
  const ink="#130e1d",bone="#ffe8b1",gold="#e69a46",red="#a51339",ice="#96efff";
  const palettes={
    baphomet:["#292334","#443849","#625263"],
    krampus:["#502623","#8e4629","#bd6d39"],
    troll:["#382a2d","#655043","#8d7256"],
    centaur:["#122939","#21413e","#43725b"],
    medusa:["#516572","#92a9a0","#e1dcba"],
    minotaur:["#562525","#993d2b","#d57039"],
    fenrir:["#152441","#365182","#588db5"],
    oracle:["#231c40","#44346b","#7752a0"]
  };
  const tiles={};
  const sky=canvas(512,160,r=>{
    const rng=Dungeon.randomFor("frostpass");
    r("#121c37",0,0,512,160);
    for(let i=0;i<640;i++)r(i%3?"#566483":bone,rng()*512,rng()*160);
  }).getContext("2d").getImageData(0,0,512,160).data;
  function line(r,c,x,y,X,Y,w=1){
    const n=Math.max(Math.abs(x-X),Math.abs(y-Y),1);
    for(let i=0;i<=n;i++)r(c,x+(X-x)*i/n,y+(Y-y)*i/n,w,w);
  }
  function horns(r,x,y,size){
    for(const s of [-1,1])for(let i=0;i<size;i++){
      const dx=x+s*(5+i),dy=y-i*i/size;
      r("#513434",dx-1,dy,4,8-i*5/size);
      r(bone,dx,dy,2,Math.max(size/6,4-i*3/size));
    }
  }
  function pine(r,x,y,h,c){
    r(c,x-1,y-h,3,h);
    for(let i=1;i<h;i++)r(c,x-i*.24,y-h+i,i*.48+1,1);
  }
  function eye(r,d,x,y,n){
    d(ink,x,y,n+3,n*.5+3);
    d("#b04eaf",x,y,n,n*.5);
    d("#6ff8c9",x,y,n*.82,n*.38);
    d("#158681",x,y,n*.34,n*.37);
    d(ink,x,y,n*.12,n*.4);
    d("#e5fff6",x-n*.13,y-n*.24,Math.ceil(n/10));
  }
  function bell(r,d,x,y){
    r(ink,x-1,0,3,y);
    for(let i=1;i<y;i+=4)r("#ada2a2",x-1,i,2,2);
    d(ink,x,y,6,7);d("#b7531c",x,y,5,6);
    r(gold,x-4,y-2,7,5);r(bone,x-3,y-3,2,4);
    r(ink,x-6,y+3,13,2);r(gold,x-6,y+5,13,2);r(bone,x-1,y+7,3,2);
  }
  function chapel(r,d,h,rand){
    for(let x=0;x<64;x++){
      const dy=Math.abs(x-32),y=30+dy*1.1+dy*dy*.03;
      r(ink,x,y,1,h-y-28);
      if(dy>=26)continue;
      for(let j=Math.floor(y+12);j<h-38;j++){
        const a=(x+j)%20,b=(384+x-j)%20;
        r(a<2||b<2?"#4c1743":a+b<12?"#ff8560":a<b?"#dd1849":"#911749",x,j);
      }
    }
    for(const x of [10,51])r(ink,x,81,3,h-112);
    r(ink,27,h-146,11,96);r(ink,11,h-83,43,11);
    r(gold,31,h-142,3,86);r(gold,15,h-79,35,3);
    for(const y of [16,h-30,h-7]){r(ink,0,y,64,5);r("#bb8464",0,y,64);}
    for(let i=0;i<75;i++)r("#ffc25c",rand(64),rand(125)+h-132);
  }
  function cabin(r,d,rand,v){
    for(let y=0;y<64;y+=8){
      r(ink,0,y,64,8);r("#733724",0,y+1,64,6);r("#ce8145",0,y+1,64);
      for(let i=0;i<12;i++)r(i%2?"#a9552c":"#4d251f",rand(64),y+rand(5)+2,rand(14)+3);
    }
    for(const x of [0,59]){r("#311923",x,0,5,64);r("#b46b38",x+1,0,1,64);}
    if(v>=4)return;
    if(v%2){
      r(ink,10,8,44,41);r(gold,12,10,40,37);r("#335684",14,12,36,33);
      d("#f4ffdc",39,19,5);
      for(let i=0;i<36;i++){
        const y=25+Math.floor(Math.sin(i*.22)*6);
        r("#82c7ed",14+i,y,1,45-y);r("#edf6fe",14+i,y,1,4);
      }
      for(let i=0;i<6;i++)pine(r,19+i*5,44,rand(14)+7,"#183449");
      for(let i=0;i<31;i++)r("#fff",14+rand(36),12+rand(31));
      r("#361823",30,10,4,37);r("#361823",13,27,38,3);r("#eafaff",10,45,43,2);
    }else{
      d("#32181d",32,30,12,15);
      for(const s of [-1,1])for(let i=0;i<4;i++){
        line(r,bone,31+s*i*6,28-i*3,32+s*(i+1)*6,24-i*4,2);
        line(r,bone,32+s*(i+1)*6,24-i*4,32+s*(i+1)*6,16-i*4,2);
      }
      d("#d8ad7b",32,29,7,8);r(bone,29,30,7,11);
      for(const x of [26,35])r(ink,x,28,4,4);
      bell(r,d,12,35);bell(r,d,52,40);
    }
  }
  // The triptych across the end wall shares one coordinate system.
  function shrine(kind,h,offset,rect,disk,skull){
    const r=(c,x,y,w,b)=>rect(c,x+offset,y,w,b),d=(c,x,y,a,b)=>disk(c,x+offset,y,a,b);
    const y=h*.46;
    if(kind==="baphomet"){
      for(const [a,c] of [[91,ink],[86,gold],[83,"#69132b"],[78,ink]])d(c,0,y,a);
      for(let i=0;i<16;i++){
        const t=i*Math.PI/8;
        d(i%2?"#b81443":"#ed4b41",57*Math.cos(t),y+57*Math.sin(t),17);
        line(r,ink,0,y,78*Math.cos(t),y+78*Math.sin(t),3);
        d(bone,84*Math.cos(t),y+84*Math.sin(t),3);
      }
      d(gold,0,y,54);d(ink,0,y,50);d("#710e32",0,y,45);
      for(let i=0;i<5;i++){
        const a=i*Math.PI*.4,b=a+Math.PI*.8;
        line(r,bone,46*Math.sin(a)-2,y+46*Math.cos(a)-2,46*Math.sin(b),y+46*Math.cos(b),4);
      }
      horns(r,0,h-82,34);skull(offset,h-78);
    }else if(kind==="krampus"){
      for(let j=0;j<64;j+=8)for(let i=-49;i<50;i+=14){
        const x=i+(j%16?0:6);
        r(ink,x,j,14,8);r("#605059",x+1,j+1,13,7);r("#9a7e6a",x+1,j+1,13);
      }
      r(ink,-39,23,78,40);r("#521420",-34,29,68,31);
      for(let x=-32;x<33;x++){
        const a=18+7*Math.sin(x*.44)+5*Math.cos(x*.8);
        r("#ff5c13",x,60-a,1,a);r("#ffb02d",x,60-a*.64,1,a*.64);r("#fff390",x,60-a*.32,1,a*.32);
      }
      r("#441c1a",-53,18,106,7);r(gold,-53,18,106,2);
      horns(r,0,10,14);skull(offset,11);
      for(const s of [-1,1])bell(r,d,s*65,31);
    }else if(kind==="oracle"){
      for(let i=0;i<4;i++){
        d(i%2?ink:"#7e5bbb",0,y,86-i*6);
      }
      for(let i=0;i<16;i++)d("#67fac4",78*Math.cos(i*.393),y+78*Math.sin(i*.393),3);
      eye(r,d,0,y,61);
    }else if(kind==="fenrir"||kind==="centaur"){
      d(kind==="fenrir"?ice:bone,0,y-18,49);
      for(let i=-94;i<96;i+=12)pine(r,i,h,90+38*Math.cos(i*.16),ink);
    }else if(kind==="minotaur"||kind==="troll"){
      d(ink,0,y,55);d("#852c18",0,y,51);horns(r,0,y-10,42);
      d(bone,0,y,20);r(bone,-9,y,18,38);
      for(const i of [-16,5])r(ink,i,y,11,11);
    }else{
      d("#29685a",0,y,72);d(gold,0,y,61);d(ink,0,y,57);
      eye(r,d,0,y,43);
    }
  }
  function wall(kind,h,v,rand,r,d,skull){
    const [dark,mid,light]=palettes[kind];
    const pier=v===9,rear=v>=4&&!pier;
    r(ink,0,0,64,h);
    for(let y=0;y<h;y+=12)for(let x=y%24?-14:0;x<64;x+=28){
      r(rand(3)?mid:dark,x,y,27,11);r(light,x,y,26);r(dark,x,y+9,27,2);
      for(let i=0;i<9;i++)r(rand(2)?dark:light,x+rand(24),y+rand(9),rand(3)+1);
    }
    if(kind==="krampus")cabin(r,d,rand,v);
    if(pier&&kind==="krampus"){
      for(let x=0;x<64;x+=8){
        r("#381919",x,0,8,64);r("#763520",x+1,0,7,64);r("#bc6738",x+1,0,2,64);
      }
      for(const y of [2,52]){
        r(ink,0,y,64,10);r("#705761",0,y+1,64,5);
        for(let x=4;x<64;x+=12)d(bone,x,y+3,1);
      }
      bell(r,d,32,28);
      return;
    }
    if(pier&&kind!=="centaur"){
      for(let i=0;i<64;i+=8){
        r(dark,i,0,7,h);r(mid,i+1,0,5,h);r(light,i+1,0,2,h);
      }
      for(const y of [0,18,h-45,h-17]){
        r(ink,0,y,64,16);r(dark,0,y+3,64,10);r(light,0,y+5,64,3);
        r(kind==="fenrir"?ice:gold,0,y+3,64,2);
      }
      if(kind==="baphomet"){
        r(ink,11,h-136,42,76);r(red,13,h-134,38,72);
        r(gold,29,h-128,6,56);r(gold,17,h-91,30,6);
      }
      return;
    }
    if(kind==="centaur"||kind==="fenrir"){
      r("#121c37",0,0,64,h);
      for(let i=0;i<220;i++)r(i%3?"#566483":bone,rand(64),rand(h));
      for(let i=0;i<64;i++){
        const a=h-108+18*Math.sin(i*.098);
        if(kind==="fenrir"){
          for(let j=0;j<6;j++)r(["#244865","#246771","#3b9b95","#57d0ae","#367999","#334362"][j],i,a-54+j*5,1,6);
          r(mid,i,a,1,h-a);r(ice,i,a,1,rand(10)+5);
          r(light,i,h-32+rand(5),1,33);
        }else pine(r,i,h,rand(84)+49,rand(3)?dark:mid);
      }
      if(pier){
        for(let i=0;i<24;i++)r(i%2?"#513429":"#7d4830",rand(44)+7,0,rand(6)+2,h);
        for(let i=0;i<78;i++)d([mid,light,dark][rand(3)],rand(64),rand(h-82),rand(18)+5);
      }
    }else if(kind==="oracle"){
      for(let i=0;i<155;i++)r(ice,rand(64),rand(h));
      for(let i=0;i<4;i++)eye(r,d,32,h-38-i*76,22);
    }else if(kind==="medusa"){
      for(let j=0;j<h;j+=64){
        r("#24594a",0,j,64,17);
        for(let i=0;i<64;i+=16){
          r(gold,i,j+2,14,12);r(ink,i+2,j+4,12,8);r(gold,i+4,j+6,10,4);
        }
      }
      for(let j=0;j<115;j++){
        const x=27+Math.sin(j*.13)*15;
        r(ink,x,h-32-j,10,1);r("#338562",x+2,h-32-j,6,1);
      }
      d("#93bf71",43,h-146,9,6);r(ink,47,h-148,3,3);
    }else if(kind==="baphomet"&&!rear)chapel(r,d,h,rand);
    else if(kind==="troll"){
      for(let i=0;i<45;i++){
        const x=rand(64),y=rand(h);
        d(dark,x,y,rand(19)+2,rand(9)+3);r(light,x,y,9,2);
      }
      for(let i=0;i<3;i++)line(r,"#ff973d",i*20,h-2,12+i*20,h-60+rand(40),3);
    }else if(kind==="minotaur"){
      r(ink,9,10,46,99);r("#661e23",11,12,42,95);
      r(gold,30,32,4,64);
      for(const s of [-1,1])for(let i=0;i<20;i++)r(bone,32+s*i,44-i,2,10+2*i);
    }
    if(rear)shrine(kind,h,32+(5-v)*64,r,d,skull);
  }
  function variant(l,{mx,my,side},kind){
    const c=Sanctums.cell(l,mx,my),x=mx-l.start.x;
    if(c==="P")return 9;
    if(side&&my===l.start.y-Sanctums.plans[kind].rows.length+1&&Math.abs(x)<=1)return 5+x;
    return (3*mx+my)%4;
  }
  function texture(paint){
    return canvas(64,64,paint).getContext("2d").getImageData(0,0,64,64).data;
  }
  function surface(kind){
    if(tiles[kind])return tiles[kind];
    const rng=Dungeon.randomFor("domain-"+kind),rand=n=>Math.floor(rng()*n);
    const [dark,mid,light]=palettes[kind];
    const floor=texture((r,d)=>{
      r(dark,0,0,64,64);r(mid,1,1,62,62);
      if(kind==="krampus"){
        for(let y=0;y<64;y+=8){
          r(ink,0,y,64);r(light,0,y+1,64);
          for(let i=0;i<6;i++)r(dark,rand(64),y+2+rand(6),rand(15)+1);
        }
      }else if(kind==="centaur"||kind==="fenrir"){
        r(kind==="centaur"?mid:"#a4c6de",0,0,64,64);
        for(let i=0;i<160;i++)r(rand(2)?light:dark,rand(64),rand(64),rand(4)+1,2);
      }else{
        r(light,2,2,60,1);r(light,2,2,1,60);
        for(let i=0;i<200;i++)r(dark,rand(64),rand(64),rand(3)+1);
        if(kind==="oracle")for(let i=0;i<3;i++)d([light,"#4ad5bc",dark][i],32,32,26-i*2);
        if(kind==="medusa"||kind==="minotaur")for(let i=0;i<4;i++){
          r(i%2?dark:gold,6+i*3,6+i*3,52-i*6,52-i*6);
        }
      }
    });
    const runner=texture(r=>{
      r("#8c142d",0,0,64,64);
      for(let y=0;y<64;y++){
        r(y%2?"#9f1737":"#bc1e39",5,y,54);
        const t=Math.abs(y%32-16);
        for(const s of [-1,1]){
          r(gold,31+s*28,y,2);r("#fdac57",31+s*(23+t%6*.55),y,2);
          r(kind==="krampus"?bone:"#d24a37",31+s*t,y,2);
        }
      }
    });
    return tiles[kind]={floor,runner};
  }
  prop("stein",.34,.4,(r,d)=>{
    r(ink,29,19,17,31);r(gold,31,21,13,27);r(ink,33,24,8,21);
    r(ink,4,10,31,54);r("#a85425",7,11,25,50);
    for(let x=8;x<32;x+=7)r("#5c2822",x,11,2,48);
    for(const y of [14,48,57]){r(gold,4,y,31,5);r(bone,5,y,29);}
    for(let x=9;x<32;x+=8)d("#ffebc1",x,10,7,5+x%4);
    r(bone,10,13,4,12);
  });
  prop("votive",.6,1.35,(r,d)=>{
    r(ink,19,21,10,40);r(gold,21,21,4,40);r(bone,21,25,1,29);
    for(const x of [7,15,23,31,39]){
      const y=9+Math.abs(x-23)*.5;
      line(r,gold,x,23+y,23,41,3);
      r(ink,x-3,y,8,24);r(bone,x-2,y,5,21);r("#a94e37",x+1,y+4,2,17);
      d("#ff6522",x,y-3,3,7);d("#fffaba",x,y-2,2,4);
    }
    for(const y of [42,56,60])r(gold,17-(y-42)/2,y,14+y-42,4);
  });
  prop("blackAltar",2.4,1.08,(r,d,skull)=>{
    for(const x of [5,42]){
      r(bone,x-1,12,3,15);d(gold,x,9,2,6);r("#fff",x,8,1,5);
    }
    r(ink,3,28,42,36);r("#6f4a54",5,29,38,31);
    r(red,14,26,20,36);r(gold,14,26,2,36);r(gold,32,26,2,36);
    r(ink,0,23,48,8);r(gold,1,24,46,3);r(gold,0,60,48,3);
    horns(r,24,41,10);skull(24,43);
  });
  prop("huntTarget",.92,1.4,(r,d)=>{
    for(const x of [5,39])line(r,"#a25a31",24,26,x,62,4);
    for(const [i,c] of [ink,"#aa5c31",bone,red,bone,red].entries())d(c,24,24,23-i*4);
    line(r,ink,24,23,40,9,2);r(gold,36,9,7,3);
  });
  prop("petrified",.86,1.5,(r,d)=>{
    const c="#84989b",lit="#dbdbc8";
    r(ink,6,54,36,10);r(c,8,55,32,6);r(lit,6,54,36,2);
    d(c,24,13,9,11);d(lit,22,12,7,9);r(ink,17,11,5,2);r(ink,25,11,5,2);
    r(c,14,22,19,31);r(lit,14,22,11,31);
    for(let i=0;i<5;i++)line(r,"#566973",14+i*4,24,20+i*3,53,2);
    line(r,c,29,25,40,33,6);line(r,lit,40,33,39,11,5);
    line(r,c,13,23,5,37,5);line(r,lit,5,37,14,16,5);
    for(let i=0;i<4;i++)r(lit,37+i*2,6+i,1,8);
  });
  prop("oreCart",1.24,.96,(r,d)=>{
    for(let i=0;i<12;i++){
      const x=7+(i*19)%34,y=14+i%5*4;
      d("#44354a",x,y,7);r("#ffc15b",x-3,y-3,5,4);
    }
    for(let i=0;i<3;i++){r(ink,2,28+i*8,44,8);r("#9e4b26",3,29+i*8,42,6);}
    for(const x of [10,38]){r("#747382",x-2,27,4,26);d(ink,x,55,8);d("#887d72",x,55,4);}
  });
  prop("fetter",.59,2.1,(r,d)=>{
    for(let i=0;i<6;i++){
      const x=24+Math.sin(i)*6;
      d(ink,x,i*10,8,9);d("#8094b6",x,i*10,6,8);d("#243450",x,i*10,4,6);
      r(ice,x-6,i*10-3,2,5);
    }
  });
  function details(l,props){
    const {x,y}=l.start;
    const locations={
      baphomet:[["votive",1.18,3],["votive",1.43,8.85]],
      krampus:[["fire",.69,7.23],["fire",.28,7.23]],
      centaur:[["huntTarget",1.7,3],["huntTarget",2.35,7]],
      medusa:[["petrified",1.45,2.45],["petrified",1.84,4.4],["petrified",1.6,8]],
      minotaur:[["votive",1.55,1.8],["votive",1.49,7.75]],
      fenrir:[["fetter",.91,3.54],["fetter",1.7,7.38]],
      troll:[["oreCart",1.4,2.4],["fire",1.28,5.7]],
      oracle:[["tentacle",1.28,2.55],["tentacle",.72,5.41],["tentacle",1.54,8.34]]
    };
    for(const [sprite,a,b] of locations[l.sanctum])for(const s of [-1,1]){
      props.push({x:x+a*s,y:y-b,sprite,scenery:true});
    }
    if(l.sanctum==="krampus")for(const dx of [-1.24,-.84,1.09]){
      props.push({x:x+dx,y:y-2,sprite:"stein",scenery:true,table:true,lift:.37});
    }
  }
  // Clip each ray against the seat and the taller strip along its back.
  // These spans also hide the feet of actors behind the furniture.
  function furniture(hits,l,x,y,dx,dy,mx,my,enter,exit,side){
    const table=l.sanctum==="krampus";
    const split=dy?(my+.75-y)/dy:Infinity;
    function box(a,b,h){
      const X=x+a*dx,Y=y+a*dy;
      const end=a===enter&&!side;
      hits.push({a,b,h,end,u:Math.floor((end?Y:X)*64)&63});
    }
    if(table)box(enter,exit,.37);
    else if(split>enter&&split<exit){
      box(enter,split,dy>0?.23:.46);
      box(split,exit,dy>0?.46:.23);
    }else box(enter,exit,y+(enter+exit)*.5*dy>my+.75?.46:.23);
  }
  function column(hits,horizon,scale,data,width,height,col,dim){
    for(let i=hits.length-1;i>=0;i--){
      const t=hits[i],a=Math.max(.02,t.a);
      t.top=horizon+scale*(.5-t.h)/t.b;
      const lip=horizon+scale*(.5-t.h)/a;
      const bottom=horizon+scale*.5/a;
      const light=dim?.24:1.15/(1+a*.13);
      for(let j=Math.ceil(t.top);j<Math.min(height,bottom);j++){
        const k=(j*width+col)*4,v=Math.floor((j-lip)*64*a/scale);
        const u=t.u%32,frame=Math.min(u,31-u,v-4,26-v);
        const trim=v===0||v===2||u===3||frame===4;
        const wood=v<0?1.32:trim?1.5:frame===3||frame===5?.34:v%8===1?.57:frame>4?.63:.9;
        const shade=wood*light*(t.end?.7:1);
        data[k]=146*shade;data[k+1]=(trim?89:62)*shade;data[k+2]=36*shade;
      }
    }
  }
  function beams(l,camera,rx,ry,depth,horizon,scale,data,width,col){
    if(Math.abs(ry)<.001)return;
    const lodge=l.sanctum==="krampus";
    for(let i=0;i<3;i++){
      const plane=l.start.y+.5-(ry<0?7-2*i:3+2*i)+(lodge?1:0);
      const distance=(plane-camera.y)/ry;
      if(distance<.03||distance>=depth)continue;
      const x=Math.abs(camera.x+distance*rx-l.start.x-.5);
      if(x>2.5)continue;
      const lower=lodge?.88:1.55+2.9*Math.sqrt(1-(x/2.5)**1.45);
      const bottom=horizon-(lower-.5)*scale/distance;
      const top=Math.max(0,Math.floor(bottom-(lodge?.12:.29)*scale/distance));
      for(let row=top;row<bottom;row++){
        const v=Math.floor((bottom-row)*64*distance/scale);
        const k=(row*width+col)*4;
        const shade=(v<2?.36:v===5?1.9:v===7?.64:1)/(1+.09*distance);
        data[k]=(lodge?129:103)*shade;
        data[k+1]=(lodge?60:77)*shade;
        data[k+2]=(lodge?34:88)*shade;
      }
    }
  }
  window.SanctumArt={palettes,wall,variant,details,surface,furniture,column,beams,sky};
})();
