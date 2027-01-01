window.DepthArt=(()=>{
  "use strict";
  const {canvas}=Architecture;
  const dark="#150f21",iron="#483854",wine="#8f1b3c",blood="#ea3854",gold="#f8ae52",bone="#ffe6ad";
  const colors=["#e0b376","#ff475d","#f359ad","#eb8727","#839bfd","#a9da50","#67fae7","#f2f1e4","#c57ef7","#ffa496"];
  const ids=Object.keys(Depths.realms);
  const color=id=>colors[ids.indexOf(id)]??gold;
  const cache=new Map();
  function art(key,paint){
    if(!cache.has(key))cache.set(key,canvas(64,64,paint));
    return cache.get(key);
  }
  function relic(n,frame=0){
    const type=n%10,accent=colors[Math.floor(n/10)];
    return art("relic"+n+"-"+frame,(r,d,skull)=>{
      for(let i=0;i<6;i++)d(accent+"13",32,31,26-3*i);
      const gem=(x,y,a=6)=>{
        for(let i=-a;i<=a;i++){
          const w=a-Math.abs(i);
          r(iron,x-w-1,y+i,w*2+3);r(accent,x-w,y+i,w*2+1);r(bone,x-w,y+i,1);
          if(w>1)r("#32123977",x,y+i,w);
        }
      };
      const rim=(x,y,w,h)=>{r(dark,x-2,y-2,w+4,h+4);r(iron,x,y,w,h);r(gold,x,y,w,2);r(accent,x+1,y+2,2,h-2);};
      switch(type){
        case 0:
          rim(17,26,30,22);rim(23,14,18,16);rim(20,12,24,5);
          r(accent,20,34,24,11);d(bone,25,31,2);skull(32,38);break;
        case 1:
          for(let i=0;i<4;i++){r(iron,15+i,15+i,34-2*i,32);r(accent,17+i,16+i,30-2*i,28);}
          d(dark,25,31,4);d(dark,39,31,4);r(wine,30,36,4,8);gem(32,18,4);break;
        case 2:
          for(let i=0;i<23;i++){r(bone,20+i*.45,15+i,23-i);r(accent,20+i*.45,15+i,5);}
          rim(18,34,28,5);rim(29,40,6,12);gem(32,49);break;
        case 3:
          d(gold,32,31,17,20);d(iron,32,31,14,17);d(accent,32,31,11,14);d(bone,28,24,3);r(dark,31,20,3,22);break;
        case 4:
          d(gold,32,20,10);d(dark,32,20,7);rim(29,29,6,24);rim(35,42,10,5);gem(32,20);break;
        case 5:
          rim(14,14,36,36);r(wine,19,17,29,28);r(bone,18,44,31,4);gem(33,30,10);break;
        case 6:
          for(let i=0;i<5;i++){const y=12+Math.abs(2-i)*4;rim(15+i*7,y,5,39-y);gem(17+i*7,y,3);}
          rim(14,33,36,10);gem(32,36);break;
        case 7:
          d(accent,32,32,17);d(dark,32,32,13);skull(32,32);gem(32,14,5);gem(32,50,5);break;
        case 8:
          rim(26,18,12,30);rim(21,46,22,6);
          for(let i=0;i<6;i++){d(accent,32+Math.sin(i+frame)*2,21-i*2,7-i,6-i);r(bone,31,18-i,2,4);}
          r(accent,26,20,3,14);break;
        case 9:
          for(let i=0;i<23;i++){r(accent,14+i*.6,14+i,36-i*1.2);r(bone,14+i*.6,14+i,2);}
          rim(13,13,38,5);rim(29,36,6,14);rim(22,48,20,5);gem(32,24);break;
      }
      for(let j=0;j<7;j++){
        const a=j*.8976+frame*.79;
        r(j%2?bone:accent,32+27*Math.cos(a),30+27*Math.sin(a),j%3+1,2);
      }
    });
  }
  function legend(id,frame=0){
    return art("legend-"+id+frame,(r,d,skull)=>{
      const a=color(id),t=frame*Math.PI/4,h=Math.round(Math.sin(t)*2);
      for(let j=0;j<6;j++)d(a+"12",32,32,28-j*4);
      for(let j=0;j<12;j++){
        const u=t+j*Math.PI/6;
        d(j%2?a:bone,32+26*Math.cos(u),32+26*Math.sin(u),j%3===0?2:1);
      }
      if(id==="gods"){
        for(let i=0;i<34;i++){
          const x=17+i*i/62,w=Math.ceil(25*(1-i/34));
          r("#936042",x,15+i,w+2);r(bone,x+1,15+i,w);r("#fff8cf",x+2,15+i,Math.ceil(w/4));
        }
        r(gold,15,12,30,6);skull(30,16);r(wine,28,21,2,11+h);
      }else if(id==="skin"){
        for(const s of [-1,1]){r(wine,30+7*s,11,6,16);d(a,32+s*8,26,10+h);}
        for(let i=0;i<20;i++)r(i<15?a:wine,15+i,28+i,35-i*1.6);
        for(let i=0;i<14;i++)r(wine,29+Math.sin(i*.65)*4,21+i*2,3,2);
        d(bone,23,23,3);
      }else if(id==="fair"){
        for(const s of [-1,1]){
          d(a,32+s*12,29,13,10);d(dark,32+s*11,29,7,4);r(bone,30+s*12,27,3,5);
          for(let j=0;j<10;j++)r(gold,30+s*(17+j),21-j+h,7-j*.6,2);
          d(gold,32+s*13,41+h,3);
        }
        r(gold,29,26,6,12);d(blood,32,36,5);
      }else if(id==="gears"){
        for(let i=0;i<10;i++){
          const v=i*Math.PI/5+t/5;
          r(gold,29+19*Math.sin(v),29+19*Math.cos(v),7,7);
        }
        d(a,32,32,18);d(iron,32,32,13);skull(32,32);
      }else if(id==="unborn"){
        r(bone,17,14+h,30,37);r(gold,14,12+h,34,4);r(gold,17,49+h,34,4);
        for(let i=0;i<7;i++)r(iron,22,20+h+i*4,20-i%3*3,1);
        d(a,32,32+h,10);skull(32,32+h);
      }else if(id==="garden"){
        for(let i=0;i<8;i++){const u=i*Math.PI/4;d("#567540",32+14*Math.cos(u),32+14*Math.sin(u),7+h);}
        d(dark,32,32,13);d(a,32,32,10,12);r(wine,30,23,4,19);d(bone,27,26,2);
      }else{
        for(let i=0;i<34;i++){
          r(a,12+i*.6,15+i,40-i*1.2);r("#496acb",32-i*.21,15+i,20-i*.57);
          r(bone,12+i*.6,15+i,2);
        }
        r(bone,12,14,40,2);d(dark,32,25+h,6);d(a,32,25+h,3);
      }
    });
  }
  function site(id,time=0){
    const frame=Math.floor(time/150)%8;
    return art(id+":"+frame,(r,d,skull)=>{
      const h=Math.round(Math.sin(frame*Math.PI/4)*2),a=color(id);
      function eye(x,y,w){
        d(wine,x,y,w+2,Math.ceil(w*.62)+2);d(bone,x,y,w,Math.ceil(w*.6));
        d(blood,x+h,y,w>>1,w>>1);r(dark,x+h-1,y-w*.5,3,w);r("#ffffff",x+h-2,y-3,2,2);
      }
      const torch=(x,y)=>{r(gold,x-1,y,3,14);d(blood,x,y-3,4,7+h);d(bone,x,y-2,2,4);};
      const jaw=(x,y)=>{
        d(wine,x,y,24,18+h);d(dark,x,y,21,15+h);
        for(let j=-3;j<=3;j++)for(const s of [-1,1]){
          const v=y+s*(13+h-j*j*.63);
          for(let i=0;i<6;i++)r(bone,x+j*5-2+Math.floor(i*.4),v-i*s,5-Math.floor(i*.8));
        }
      };
      if(ids.includes(id)){
        d(dark,32,32,26,31);d(a,32,32,24,30);d(iron,32,32,22,28);
        for(let i=0;i<9;i++)d(i%2?a+"42":dark,32,32,20-i*2,26-i*2);
        for(let i=0;i<12;i++){
          const t=i*Math.PI/6+frame*Math.PI/4;
          d(i%2?bone:a,32+22*Math.cos(t),32+28*Math.sin(t),2);
        }
        skull(32,31+h);r(gold,8,59,48,4);return;
      }
      if(id==="eye"){for(let j=0;j<8;j++)r(wine,8+j*7,0,3,21+j%3*6);eye(32,21+h,22);return;}
      if(id==="bars"){
        r(dark,3,1,58,62);const x=17+frame*4;
        d("#735067",x,47,19,35);d("#947060",x,22,16,15);
        r(blood,x-10,23,20,3);r(bone,x+4,23,4,3);
        for(let i=0;i<7;i++){r(iron,4+i*9,0,5,64);r("#907d8d",4+i*9,0,1,64);}
        r(iron,2,5,60,6);r(iron,2,53,60,6);return;
      }
      if(id==="maw"||id==="door"){
        if(id==="door"){r(iron,7,3,50,60);r("#744334",11,5,42,56);r(gold,11,55,42,4);}
        else for(let j=0;j<7;j++)eye(10+j*7,18+Math.abs(3-j)*3,5);
        jaw(32,38);return;
      }
      if(id==="supper"){
        for(let i=0;i<3;i++){r(iron,10+i*18,32,10,22);skull(14+i*18,28+h*(i-1));}
        r(wine,2,45,60,16);r(gold,2,45,60,2);torch(23,32);torch(41,32);return;
      }
      if(id==="throne"){
        r(iron,13,5,38,55);r(wine,16,8,32,34);r(dark,16,41,32,6);
        for(const x of [9,47]){r(gold,x,36,8,25);skull(x+4,35);}
        skull(32,9);r(gold,12,54,40,3);return;
      }
      if(id==="chest"){
        for(const x of [18,40])r("#bd7244",x,45,5,12+h);
        r(iron,10,22,44,29);r("#a8532d",13,25,38,23);r(gold,11,34,42,3);
        jaw(32,36);return;
      }
      if(id==="twins"){
        for(const x of [13,51]){d(iron,x,41,10,21);skull(x,18-h);}
      }
      if(id!=="head"){d(dark,32,43,17,21);r(iron,24,28,16,33);r(gold,31,29,2,31);}
      d(id==="dealer"?wine:dark,32,21+h,14,16);skull(32,22+h);
      if(id==="demon"||id==="head"){
        for(let i=0;i<12;i++)for(const s of [-1,1])r(blood,31+s*(9+i*.65),17+h-i,6-i*.4,2);
        eye(32,21+h,7);
      }else torch(12,32);
    });
  }

  const mods=new WeakMap();
  function mutant(base,e){
    const id=[e.affix,e.strain,e.fused,e.victories,e.revived,e.native,e.necro].join("/");
    if(!mods.has(base))mods.set(base,new Map());
    const variants=mods.get(base);
    if(variants.has(id))return variants.get(id);
    const c=canvas(64,64,()=>{}),ctx=c.getContext("2d");
    ctx.imageSmoothingEnabled=false;
    const two=e.affix==="double"||e.fused;
    if(two)ctx.drawImage(base,0,1,44,61);
    ctx.drawImage(base,two?19:0,3,two?45:64,61);
    if(e.strain||e.affix==="mirror"){
      ctx.globalCompositeOperation="source-atop";
      ctx.fillStyle=(Depths.strains[e.strain]?.[2]??"#70cfff")+"72";ctx.fillRect(0,0,64,64);
      ctx.globalCompositeOperation="source-over";
    }
    const overlay=canvas(64,64,(r,d,skull)=>{
      if(e.necro){r("#6d396d",6,12,4,50);skull(8,12);d("#78ffc9",8,5,3);}
      const tint=color(e.native);
      switch(e.native){
        case "gods":for(const x of [11,53]){r(tint,x-2,21,5,19);skull(x,18);}break;
        case "skin":for(let i=0;i<5;i++){d(wine,14+i*9,26+i%2*11,5);d(tint,14+i*9,26+i%2*11,2);}break;
        case "fair":
          d(dark,32,21,16,16);d(bone,32,21,14,15);d(tint,15,16,7);d(tint,49,16,7);
          r(wine,23,26,18,5);r(dark,24,16,5,5);r(dark,36,16,5,5);d(blood,32,23,4);break;
        case "gears":
          for(let i=0;i<8;i++){const t=i*Math.PI/4;r(tint,29+12*Math.cos(t),31+12*Math.sin(t),6,6);}
          d(iron,32,34,11);d(tint,32,34,9);d(dark,32,34,6);r(blood,28,33,8,2);break;
        case "unborn":
          for(let j=0;j<2;j++){r(bone,9+24*j,32,22,18);for(let y=35;y<48;y+=3)r(iron,12+24*j,y,14,1);}
          skull(32,40);break;
        case "garden":
          for(const s of [-1,1])for(let i=0;i<20;i++){r("#7c4a31",30+s*i,22-i,5,8);if(i%4===0)d(tint,30+s*i,22-i,4);}
          r("#523525",17,19,32,22);r(tint,21,24,8,3);r(tint,36,24,8,3);r(dark,24,32,18,4);break;
        case "reverse":
          for(const sign of [-1,1])for(let j=0;j<20;j++)r(tint,30+sign*(10+j),29-j,3,7);
          break;
      }
      if(e.victories){
        for(let i=0;i<5;i++)r(gold,20+5*i,3+Math.abs(i-2),4,7);
        r(gold,20,9,24,3);r(e.victories>1?blood:iron,30,7,4,4);
        if(e.victories>1){skull(11,26);skull(53,26);}
      }
      switch(e.affix){
        case "undying":d(e.revived?wine:gold,32,8,16,5);d(dark,32,8,13,3);break;
        case "blind":r(dark,13,16,38,7);r(blood,13,18,38,3);r(wine,47,19,4,17);break;
        case "brood":for(let i=0;i<5;i++)d("#d9d782",17+i*7,42+i%2*4,4,6);break;
        case "eater":d(wine,32,37,15,12);d(dark,32,37,13,10);for(let i=0;i<6;i++)r(bone,21+i*4,30,2,6);break;
        case "mirror":for(let i=0;i<21;i++)r("#9cfdff",12+i,42-i,3,2);break;
        case "shards":case "rot":
          for(let i=0;i<8;i++)r(e.affix==="rot"?"#a8b63d":"#90dcef",9+i*6,39-i%3*8,3,8+i%4*3);break;
      }
      if(e.strain){
        const tint=Depths.strains[e.strain][2];
        for(let i=0;i<5;i++){
          const x=12+i*10;
          if(e.strain==="crystal"||e.strain==="fiend"){
            for(let u=0;u<14;u++)r(tint,x-u*.21,14+u-i%2*7,1+u*.44,2);
          }else d(tint,x,33+(i*7)%12,2+i%2);
        }
      }
    });
    ctx.drawImage(overlay,0,0);variants.set(id,c);return c;
  }
  // Transparent wall inlays use the same UV grid as the masonry.
  function mural(id){
    if(!id)return null;
    const k="wall-"+id;
    if(cache.has(k))return cache.get(k);
    const a=color(id);
    const c=canvas(64,64,(r,d,skull)=>{
      for(const x of [3,58]){r(dark,x,0,4,64);r(a,x+1,0,1,64);}
      if(id==="gods"){
        d(iron,32,30,21,24);d("#b19368",32,30,19,22);
        for(const x of [17,35]){r(dark,x,26,12,8);r(a,x,34,2,22);}
        r(dark,23,42,18,3);r(gold,15,10,34,3);
      }else if(id==="fair"){
        for(let i=0;i<8;i++){const h=12+Math.abs(4-i)*4;r(i%2?a:gold,8+i*6,0,6,h);d(bone,10+i*6,h,2);}
        skull(32,38);d(blood,32,39,2);
      }else if(id==="gears"){
        for(let i=0;i<12;i++){const t=i*Math.PI/6;r(a,28+20*Math.sin(t),28+20*Math.cos(t),8,8);}
        d(iron,32,32,21);d(a,32,32,18);d(dark,32,32,14);skull(32,32);
      }else if(id==="garden"){
        for(let i=0;i<6;i++)d(a,32+14*Math.cos(i*1.047),32+14*Math.sin(i*1.047),8);
        d(wine,32,32,12);skull(32,32);
      }else if(id==="unborn"){
        r(dark,13,13,38,36);r(bone,16,16,32,30);r(wine,31,16,2,30);
        for(let y=21;y<42;y+=4){r(iron,18,y,9);r(iron,35,y,11);}
        skull(32,30);
      }else if(id==="reverse"){
        for(let i=0;i<18;i++)r(a,12+i,18+i*2,40-i*2,2);
        d(iron,32,25,9);skull(32,25);
      }else{
        d(wine,32,32,22,14);d(bone,32,32,17,9);d(a,32,32,8);r(dark,30,25,4,14);
      }
    });
    const data=c.getContext("2d").getImageData(0,0,64,64).data;
    cache.set(k,data);return data;
  }
  return {mutant,mural,relic,legend,site};
})();
