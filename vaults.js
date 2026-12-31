// Pixel masonry, overhead ornaments and freestanding silhouettes for the ten vaults.
window.Vaults=(()=>{
  "use strict";
  const {canvas,prop}=Architecture;
  const dark="#100d20",bone="#f6ddb0",gold="#ffc958",brass="#a85a30",fire="#ff4623",mint="#53ffd5",pink="#ff4f81";
  const palettes={
    ichor:["#3b1027","#6d1633","#a32849"],stacks:["#281327","#482539","#6c3a31"],
    web:["#161631","#252038","#3d3157"],mine:["#131824","#253044","#384959"],
    ossuary:["#2a1922","#4c3030","#76513b"],spores:["#092433","#0e3941","#234c50"],
    stars:["#0d0e25","#212047","#333468"],foundry:["#201723","#3b2425","#613131"],
    inverted:["#191333","#382553","#573c6a"],gulletHall:["#350e24","#6c1635","#a5344a"]
  };
  function line(r,c,x,y,u,v,size=1){
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-u),Math.abs(y-v))));
    for(let i=0;i<=n;i++)r(c,x+(u-x)*i/n,y+(v-y)*i/n,size,size);
  }
  function ring(r,c,x,y,a,b,w=1){
    for(let i=0;i<180;i++)r(c,x+a*Math.cos(i*.035),y+b*Math.sin(i*.035),w,w);
  }
  function crystal(r,x,y,h,c){
    for(let j=0;j<h;j++){
      const w=Math.min(j,h-j,Math.round(h/4));
      r("#15223d",x-w-1,y+j,w*2+3);r(c,x-w,y+j,w*2+1);
      r("#ffffff88",x-w,y+j,w);r("#10194e70",x+1,y+j,w);
    }
  }
  function cap(r,disk,x,y,w,c){
    disk("#231a41",x,y,w+1,Math.ceil(w/2)+1);
    disk(c,x,y,w,Math.ceil(w/2));
    disk("#214b63",x,y+2,w,Math.ceil(w/4));
    r("#b2fff1",x-w+2,y+2,2*w-4,2);
    for(let i=-1;i<=1;i++)r(bone,x+i*Math.floor(w/2)-1,y-3+Math.abs(i),2,2);
  }
  function spider(r,disk,x,y,w){
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const u=x+s*(w+6),v=y+i*4-7;
      line(r,dark,x,y,u,v,3);line(r,dark,u,v,u+4*s,v+7,2);
      line(r,"#a36aaa",x,y,u,v,1);
    }
    disk(dark,x,y,w,w+2);disk("#512a61",x,y-2,w-2,w-1);
    r(pink,x-4,y,3,2);r(pink,x+2,y,3,2);r(bone,x-3,y+4,1,3);r(bone,x+3,y+4,1,3);
  }
  function tooth(r,x,y,sign,h){
    for(let j=0;j<h;j++){
      const w=Math.floor((1-j/h)*5);
      r("#54102e",x-w-1,y+j*sign,w*2+3);
      r("#c07969",x-w,y+j*sign,w*2+1);r(bone,x-w,y+j*sign,w+1);
    }
  }
  function wall(kind,h,variant,rand,r,disk,skull){
    const [base,mid,high]=palettes[kind];
    r(base,0,0,64,h);
    for(let y=0;y<h;y+=8)for(let x=y%16?-8:0;x<64;x+=16){
      r(rand(4)?mid:high,x,y,15,7);
      r("#ffffff19",x,y,15);r("#0b0a2444",x,y+5,15,2);
    }
    for(let y=0;y<h;y+=64){
      switch(kind){
        case "ichor":
          for(let j=0;j<64;j++){
            const w=Math.floor(22*Math.min(1,Math.sqrt(j/22)));
            r("#8a213d",30-w,y+j,2*w+5);r(dark,32-w,y+j,w*2+1);
            for(const s of [-1,1]){
              const x=32+s*(w+4);
              r("#f28a77",x,y+j,2);
              r("#ff2456",32+s*(13+5*Math.sin(j*.21)),y+j,2);
              if(j>24&&j%9===1)line(r,"#ae4957",32+s*23,y+j,32+s*7,y+j+6,3);
            }
          }
          disk("#6c0e34",32,y+35,11,15);
          disk("#fa3550",28,y+30,7,9);disk("#d5163f",36,y+31,6,9);
          r("#ffad83",25,y+25,4,5);line(r,pink,29,y+36,32,y+47,2);
          for(const x of [1,60])for(let j=0;j<64;j+=8)r(gold,x,y+j,3,2);
          break;
        case "stacks":
          for(let j=0;j<4;j++){
            const b=y+j*16;
            r(dark,0,b,64,16);r(brass,0,b+13,64,3);r(bone,0,b+13,64);
            for(let x=3;x<60;){
              const w=2+rand(5),height=6+rand(7);
              r(["#7d2850","#26807c","#be6d32","#674399"][rand(4)],x,b+13-height,w,height);
              r(gold,x,b+14-height,w);r("#3d2031",x,b+10,w);x+=w+1;
            }
          }
          for(const x of [0,59]){r("#572632",x,y,5,64);r("#db8151",x+1,y,1,64);}
          if(variant%2===0){
            for(let j=0;j<64;j+=7)r("#ddb06a",15,y+j,15,2);
            for(const x of [13,29]){r("#34162c",x,y,4,64);r("#a95123",x+1,y,2,64);}
          }else if(y===h-64){
            disk(dark,32,y+31,12,16);ring(r,gold,32,y+31,12,16);skull(32,y+30);
          }
          break;
        case "web":{
          const x=variant%2?18:42;
          for(let i=0;i<10;i++)line(r,"#9d8fa7",x,y+28,x+53*Math.cos(i*.628),y+28+53*Math.sin(i*.628));
          for(let j=7;j<52;j+=9)ring(r,"#cac7d9",x,y+28,j,j*.8);
          if(variant===1)spider(r,disk,x,y+28,7);
          else{
            disk("#574c70",32,y+36,10,20);disk("#a396b8",30,y+34,8,18);
            skull(30,y+21);
            for(let i=0;i<10;i++)line(r,"#ded5ec",21,y+23+i*3,40,y+31+i*2);
          }
          break;
        }
        case "mine":
          for(let i=0;i<45;i++)disk(rand(2)?base:mid,rand(64),y+rand(64),2+rand(6),2+rand(5));
          for(let i=0;i<6;i++)crystal(r,12+rand(40),y+rand(44),7+rand(14),i%2?"#4cbbff":"#77fff4");
          for(const x of [0,55]){
            r("#431f25",x,y,9,64);r("#a35c35",x+1,y,4,64);r("#efac56",x+1,y,1,64);
            line(r,"#833823",x+2,y+25,x?34:24,y,5);r(bone,x+3,y+20,2,2);
          }
          r("#77412c",0,y,64,7);r("#d28a43",0,y,64,2);r(dark,0,y+7,64,2);
          break;
        case "ossuary":
          for(let j=0;j<4;j++)for(let i=0;i<4;i++)skull(i*15+8,y+j*16+6);
          r(dark,24,y,16,64);
          for(let j=0;j<64;j+=8){
            disk("#b38260",32,y+j+4,8,4);r(bone,27,y+j+1,10,4);r("#ffefc6",29,y+j+3,4,4);
            for(const s of [-1,1])line(r,bone,32+s*6,y+j+2,32+s*12,y+j-2,2);
          }
          break;
        case "spores":
          for(let x=0;x<64;x+=4)for(let j=0;j<64;j++){
            const a=x+Math.sin(j*.09+x)*4;
            r(x%3?"#14615c":"#412d61",a,y+j,3);r("#267270",a,y+j);
          }
          for(let i=0;i<6;i++){
            const x=8+rand(48),v=y+6+rand(45);
            r("#ce9dd4",x-1,v,3,15);cap(r,disk,x,v,5+rand(7),[mint,"#df51fb","#6699ff"][rand(3)]);
          }
          break;
        case "stars":
          r("#141331",4,y+3,56,58);
          for(let i=0;i<54;i++)r("#9c90ff",rand(54)+5,y+rand(56)+4);
          for(const radius of [10,17,25])ring(r,brass,32,y+32,radius,radius);
          for(let i=0;i<8;i++){
            const a=i*.785+variant;
            const x=32+Math.cos(a)*25,v=y+32+Math.sin(a)*25;
            line(r,"#956653",32,y+32,x,v);disk(gold,Math.round(x),Math.round(v),2);
          }
          disk("#5654ce",32,y+32,9);disk("#81e2ff",30,y+31,6);ring(r,bone,32,y+32,14,4);
          r(gold,0,y,64,2);r(brass,0,y+60,64,4);
          break;
        case "foundry":
          r(dark,6,y+5,52,54);
          for(let x=9;x<55;x++){
            const f=rand(21);
            r("#aa1d24",x,y+12+f,1,45-f);r(fire,x,y+26+f,1,31-f);r(gold,x,y+45+f/2,1,11-f/2);
          }
          for(let x=10;x<56;x+=8){r(dark,x,y+5,4,53);r("#973327",x,y+5,1,53);}
          for(const x of [4,55])for(let j=0;j<64;j+=9)ring(r,"#968188",x,y+j,3,5,2);
          r("#66242b",0,y+58,64,6);r("#ffa632",8,y+59,48,1);
          break;
        case "inverted":
          for(let j=0;j<58;j++){
            const w=Math.floor(Math.min(22,(58-j)*.76));
            r(dark,29-w,y+j,2*w+7);r("#6433a0",32-w,y+j,w*2);
            for(const s of [-1,1]){
              r(gold,32+s*(w+2),y+j,2);
              r("#9d6bec",32+s*w*.56,y+j,2);
            }
          }
          ring(r,"#e48cff",32,y+18,14,14,2);
          r(dark,29,y,7,46);r(dark,19,y+28,27,6);r(bone,31,y,3,44);r(bone,20,y+29,25,3);
          for(const x of [4,57]){r("#bda5d3",x,y,3,54);r(gold,x-3,y,9,5);}
          break;
        case "gulletHall":
          for(let i=0;i<24;i++)disk(rand(2)?mid:high,rand(64),y+rand(64),4+rand(9),5);
          disk("#52102e",32,y+32,32,24);disk("#20081b",32,y+32,30,17);
          for(let i=0;i<6;i++)for(const s of [-1,1]){
            const x=i*10+7;
            tooth(r,x,y+32+s*(17-Math.floor(Math.abs(32-x)*.24)),-s,5+rand(10));
          }
          for(let i=0;i<5;i++)r("#f87b91",rand(64),y+rand(64),1,rand(12)+2);
          break;
      }
    }
  }

  // These tiles are sampled directly by the raycaster, like the existing floors.
  function pixels(c){return c.getContext("2d").getImageData(0,0,c.width,c.height).data;}
  const roofs={};
  for(const [kind,[base,mid,high]] of Object.entries(palettes)){
    const rng=Dungeon.randomFor("tiles|"+kind),rand=n=>Math.floor(rng()*n);
    Living.floors[kind]=pixels(canvas(64,64,(r,disk,skull)=>{
      r(base,0,0,64,64);
      for(let y=0;y<64;y+=16)for(let x=0;x<64;x+=16){
        r(mid,x,y,15,15);r(high,x,y,15);
      }
      for(let i=0;i<320;i++)r(rand(2)?base:high,rand(64),rand(64),rand(3)+1);
      if(kind==="mine"){
        for(let y=0;y<64;y+=16){r("#6e3c2b",8,y,48,7);r("#a86643",8,y,48);}
        for(const x of [15,45]){r(dark,x-1,0,6,64);r("#b5bccc",x,0,3,64);r("#515569",x,0,1,64);}
      }else if(kind==="foundry"){
        for(let x=0;x<64;x+=32){
          r(fire,x,0,6,64);r(gold,x+2,0,2,64);
          for(let y=0;y<64;y+=9)r(dark,x,y,6,3);
        }
      }else if(kind==="stacks"||kind==="inverted"||kind==="ichor"){
        r(kind==="inverted"?"#4d2779":"#711838",8,0,48,64);
        for(const x of [9,53])r(gold,x,0,2,64);
        for(const n of [11,17])ring(r,brass,32,32,n,n);
        if(kind==="ichor")skull(32,32);
        if(kind==="inverted")for(let i=0;i<8;i++)r("#b78fff",18+i*4,32-Math.round(Math.sin(i)*10),2,3);
      }else if(kind==="ossuary"){
        for(let i=0;i<6;i++)skull(7+rand(51),7+rand(50));
      }else if(kind==="stars"||kind==="web"){
        const c=kind==="stars"?"#c38a57":"#7f759b";
        for(let j=7;j<34;j+=8)ring(r,c,32,32,j,j);
        for(let i=0;i<8;i++)line(r,c,32,32,32+46*Math.cos(i*.785),32+46*Math.sin(i*.785));
      }else if(kind==="spores"){
        for(let i=0;i<23;i++)disk(i%2?"#399583":"#4974b8",rand(64),rand(64),2);
      }else{
        for(let i=0;i<64;i++){
          const x=32+Math.sin(i*.196)*14;
          r("#b33957",x-5,i,10);r("#ef7281",x,i,2);
        }
      }
    }));
    if(kind==="inverted"){
      roofs[kind]=pixels(canvas(64,64,(r,disk)=>{
        r("#382853",0,0,64,64);disk("#624385",32,32,28);
        for(const n of [8,17,28])ring(r,gold,32,32,n,n);
        for(let j=0;j<6;j++)r(brass,2,j*10+2,10,5);
      }));
    }
    if(kind==="mine")roofs[kind]=pixels(canvas(64,64,r=>{
      r("#1c101c",0,0,64,64);
      for(let x=0;x<64;x+=8){
        r("#55342e",x,0,7,64);r("#825035",x,0,1,64);
        for(let i=0;i<10;i++)r("#382537",x+rand(7),rand(64),1,rand(12)+1);
      }
      r("#301823",0,0,64,10);r("#b46a34",0,0,64,2);r("#81462b",0,2,64,6);
      for(const x of [4,57])r("#b6b0a8",x,3,3,3);
    }));
    if(["ichor","gulletHall","web"].includes(kind))roofs[kind]=Living.floors[kind];
  }
  const sky=pixels(canvas(512,160,(r,disk)=>{
    const rand=Dungeon.randomFor("black-sun");
    r("#05061a",0,0,512,160);
    for(let i=0;i<800;i++){
      const x=rand()*512,y=56+Math.sin(x*.036)*28+rand()*39;
      disk(i%2?"#b14bff12":"#3060ed17",x,Math.round(y),5+Math.floor(rand()*10),5);
    }
    for(let i=0;i<660;i++){
      const x=rand()*512,y=rand()*160;
      r(i%4?"#b2caff":"#fff7b2",x,y);
      if(i%27===0){r("#b2cbff",x-2,y,5);r(bone,x,y-2,1,5);}
    }
    disk("#7754c7",262,40,26);disk("#e8a4ce",259,37,23);disk("#34265c",251,33,22);
    ring(r,"#dcbafc",262,40,43,6);
    for(let x=0;x<512;x+=64){
      line(r,brass,x,0,x+16,160,4);line(r,gold,x,0,x+16,160);
    }
  }));
  prop("astrolabe",.98,1.35,(r,disk)=>{
    r(brass,20,39,8,24);r(gold,22,39,2,24);r(brass,8,60,32,4);
    disk("#252452",24,24,16);disk("#6861cb",24,24,12);disk(mint,21,21,6);
    for(const n of [9,21]){ring(r,gold,24,24,n,21,2);ring(r,gold,24,24,21,n,2);}
    disk(bone,5,21,3);disk(pink,31,5,3);
  });
  prop("cocoon",.49,1.25,(r,disk,skull)=>{
    r("#cabee7",24,0,1,19);disk("#403654",24,36,13,25);disk("#a393be",23,35,11,23);
    skull(24,22);
    for(let i=0;i<9;i++)line(r,"#e0dbed",14,28+i*3,34,35+i*2,2);
  });
  prop("weaver",1.33,1.26,(r,disk)=>{r("#c9aac9",24,0,1,33);spider(r,disk,24,40,10);});
  prop("wagon",.9,.7,(r,disk)=>{
    for(let x=5;x<42;x+=9)crystal(r,x,7+x%7,20,mint);
    r(dark,2,23,44,31);r("#925633",4,26,40,25);
    for(const y of [26,35,45]){r("#e2994a",5,y,38,2);r("#562e28",5,y+2,38,3);}
    for(const x of [10,37]){r("#586379",x-2,23,4,30);disk(dark,x,56,7);disk("#8a97af",x,56,4);}
  });
  prop("greatCap",1.24,2.1,(r,disk)=>{
    for(let i=22;i<64;i++){
      const x=23+4*Math.sin(i*.12);
      r("#5d386d",x-6,i,12);r("#af80bb",x-3,i,6);r("#7ad6e4",x-2,i,2);
    }
    cap(r,disk,24,19,22,mint);
  });
  prop("glowcap",.48,.46,(r,disk)=>{
    for(const x of [11,33,20]){
      const y=x===20?22:38;
      r("#85aeda",x-2,y,5,63-y);cap(r,disk,x,y,11,x===20?mint:"#b980ff");
    }
  });
  prop("hangingBook",.52,.38,(r)=>{
    for(let j=0;j<19;j++)for(const s of [-1,1]){
      const x=23+s*j,v=13+Math.abs(j-10)*.9;
      r("#8c2846",x,v,2,32);r(bone,x,v+1,2,28);
      for(let i=0;i<4;i++)if(j>2&&j<16)r("#6d3d37",x,v+6+i*5,1,2);
    }
  });
  prop("hammer",.84,1.48,(r,disk)=>{
    for(let j=0;j<42;j+=7)ring(r,"#9f838e",24,j,4,5,2);
    r(dark,3,37,42,26);r("#664457",5,40,38,21);r("#ff5027",5,57,38,5);
    r(gold,5,60,38,2);for(const x of [10,38])disk("#ef9164",x,47,3);
  });
  prop("throne",.95,1.3,(r,disk,skull)=>{
    r(brass,7,9,34,6);r(gold,8,12,32,2);
    for(const x of [9,34]){r(gold,x,0,4,12);r(brass,x,12,4,42);}
    r("#5d1f48",13,16,21,36);r("#bb376e",16,18,14,31);
    disk(brass,23,52,15,8);skull(23,51);r(gold,22,59,3,5);
  });
  prop("spine",.48,1.84,(r,disk,skull)=>{
    for(let y=3;y<62;y+=6){
      disk("#93604f",24,y,8,4);r(bone,19,y-2,10,4);
      for(const s of [-1,1])line(r,bone,24+s*6,y,24+s*16,y-4,2);
    }
    skull(24,9);
  });
  const ornaments={
    web:["weaver","cocoon"],mine:["wagon"],ossuary:["spine"],spores:["greatCap","glowcap"],
    stars:["astrolabe"],foundry:["hammer"],stacks:["hangingBook"],inverted:["throne"]
  };
  function decorate(props,l,rooms,kind,x,y,n){
    const choices=ornaments[kind];
    const main=l.architecture===kind,dx=x-l.start.x,d=l.start.y-y;
    if(l.phenomenon?.kind==="night"&&n%7===1)props.push({x:x+.32,y,sprite:"glowcap",scenery:true});
    if(!choices||main&&dx===0)return;
    const featured=main&&Math.abs(dx)===1&&(d===(kind==="mine"?3:4)||d===7);
    if(!featured&&n%8!==1)return;
    const sprite=choices[featured?Number(dx>0)%choices.length:Math.floor(n/8)%choices.length];
    const lift=sprite==="throne"?rooms[y][x].height-1.3:sprite==="hammer"?1.1:
      sprite==="hangingBook"||sprite==="weaver"||sprite==="cocoon"?.55:0;
    props.push({x:x+(dx>=0?.3:-.3),y,sprite,lift,scenery:true});
  }
  return {palettes,wall,decorate,sky,roofs};
})();
