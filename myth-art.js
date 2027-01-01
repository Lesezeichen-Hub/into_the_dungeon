(() => {
  "use strict";
  const ink="#120e20",ivory="#fff1ba",gold="#ffc448",red="#ff3151",mint="#5fffd7";
  const bronze=["#552937","#a65336","#e6914f"],iron=["#38354e","#67708b","#bac2c8"],
    moss=["#2a3e45","#577052","#a3b85c"],jade=["#123840","#146969","#43cfab"],
    hide=["#492338","#803342","#c35442"],fur=["#222039","#3a3554","#695578"];
  const frames={},sizes={},sprites={};
  const curve=(a,b,c,t)=>(1-t)**2*a+2*t*(1-t)*b+t*t*c;
  function paint(id,phase,attack,travel=false){
    const wave=Math.sin(phase),breath=Math.round(wave);
    return Architecture.canvas(80,80,(r,d)=>{
      function part(x,y,w,h,p){
        d(ink,x,y,w+1,h+1);d(p[0],x,y,w,h);
        d(p[1],x-1,y-1,w-1,h-1);d(p[2],x-2,y-h+2,Math.max(1,w-4),1);
      }
      function line(color,x,y,u,v,size=1){
        const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)));
        for(let i=0;i<=steps;i++)r(color,x+(u-x)*i/steps,y+(v-y)*i/steps,size,size);
      }
      function limb(p,x,y,u,v,w){
        line(ink,x-w-1,y-w-1,u-w-1,v-w-1,2*w+3);
        line(p[0],x-w,y-w,u-w,v-w,2*w+1);
        line(p[1],x-w,y-w,u-w,v-w,w+2);
        line(p[2],x-w,y-w,u-w,v-w,2);
      }
      function arc(p,x,y,u,v,a,b,w,tip=1,suckers=false){
        const path=Array.from({length:33},(_,i)=>{
          const t=i/32;
          return [Math.round(curve(x,u,a,t)),Math.round(curve(y,v,b,t)),Math.round(w*(1-t)+tip*t)];
        });
        for(const [cx,cy,n] of path)d(ink,cx,cy,n+1);
        for(const [cx,cy,n] of path)d(p[0],cx,cy,n);
        for(const [cx,cy,n] of path)d(p[1],cx-1,cy,Math.max(1,n-1));
        for(const [i,[cx,cy,n]] of path.entries()){
          if(n>1)r(p[2],cx-n+1,cy,1,2);
          if(suckers&&i%5===0)r("#ff95bb",cx+n-1,cy,2,2);
        }
      }
      function horns(x,y,w,high,twist){
        for(const s of [-1,1]){
          const end=x+s*w;
          arc(bronze,x+s*7,y,end,y+2,end,y-high,5,2);
          arc(["#673e37","#cd9762",ivory],end,y-high,end-s*3,y-high-6,end-s*twist,y-high-7,3);
          for(let j=0;j<3;j++)r(ivory,end-s*j-2,y-high+2+j*3,4,1);
        }
      }
      function eyes(x,y,color){
        for(const s of [-1,1]){
          r(ink,x+s*5-3,y-1,7,5);r(color,x+s*5-2,y,4,2);r(ivory,x+s*5-1,y,1);
          line(ink,x+s*8,y-3,x+s*2,y,2);
        }
      }
      function feet(x,y,p,hoof=false){
        for(const s of [-1,1]){
          const lift=travel?Math.round(9*Math.max(0,s*wave)):0;
          limb(p,x+s*9,y,x+s*13,71-lift,5);
          r(ink,x+s*14-7,71-lift,15,8);r(p[1],x+s*14-6,71-lift,12,4);
          if(!hoof)for(let j=0;j<3;j++)r(ivory,x+s*14-5+j*4,75-lift,2,2);
          else r(gold,x+s*14-6,71-lift,12,1);
        }
      }
      function wings(p,light){
        for(const s of [-1,1]){
          const tip=12+breath*3-attack*6+(travel?wave*8:0);
          for(let i=0;i<31;i++){
            const x=40+s*(8+i),y=40-(40-tip)*Math.sin(i*.052);
            const length=11+i*.74+6*Math.cos(i*.63);
            r(ink,x,y,1,length);r(p[0],x,y+2,1,length-5);
            if(i%10>1)r(p[1],x,y+5,1,length*.45);
            r(light,x,y,1,2);
          }
          for(let j=0;j<3;j++)line(ink,40+s*36,tip+3,40+s*(18+j*9),49-j*3,2);
        }
      }
      function torso(x,y,p){
        part(x,y+5,16,19,p);
        for(const s of [-1,1]){
          part(x+s*15,y-2,9,8,p);part(x+s*7,y+1,8,6,p);
        }
        r(ink,x-16,54,33,7);r("#7c4231",x-14,55,29,4);
        r(gold,x-4,54,9,7);r(ink,x-2,55,5,4);
      }
      function chain(x,y,dx,dy,n){
        for(let i=0;i<n;i++){
          const a=x+i*dx,b=y+i*dy;
          r(ink,a-1,b-1,6,6);r(i%2?iron[1]:iron[2],a,b,4,4);r(ink,a+1,b+1,2,2);
        }
      }
      if(id==="tentacle"){
        const x=40+wave*12;
        arc(jade,32,89,75,42,x,25,15,7,true);
        arc(jade,x,25,x-22,10,x-3,4,7,1,true);
        for(let j=0;j<5;j++)d(mint,29+j*5,75-j*4,2);
        return;
      }
      if(id==="troll"){
        const y=25+breath;
        feet(42,54,moss);torso(42,39+breath,moss);
        limb(moss,59,39,68,56,7);part(69,60,8,7,moss);
        limb(moss,26,39,15,49,6);
        for(const s of [-1,1])arc(moss,42+s*10,y,42+s*16,y,42+s*21,y-8,5);
        part(42,y,14,13,moss);part(42,y+9,13,7,moss);
        eyes(42,y-1,gold);part(42,y+3,4,3,moss);
        r(ink,34,y+10,17,3);
        for(const s of [-1,1])arc(["#82563d","#e5c586",ivory],42+s*8,y+12,42+s*10,y+11,42+s*10,y+6,3);
        for(let j=0;j<7;j++)r("#354535",30+j*4,y-12+j%2,3,4+j%3);
        // Knotted oak club pivots around the fist, iron bands follow the shaft.
        const theta=-.13+wave*.07+attack*1.52;
        const ax=Math.sin(theta),ay=-Math.cos(theta);
        for(let i=-9;i<=43;i++){
          const x=15+ax*i,y=48+ay*i,w=i<13?3:i<20?5:i>40?7:10;
          const band=i===21||i===22||i===36||i===37;
          for(let k=-w;k<=w;k++){
            const col=Math.abs(k)===w?ink:band?iron[2]:k%4===0?bronze[2]:k>1?bronze[0]:bronze[1];
            r(col,x-ay*k,y+ax*k,2,2);
          }
          if(i===28||i===39)for(const side of [-1,1])d(iron[2],x-ay*side*9,y+ax*side*9,2);
        }
        part(15,48,6,6,moss);
      }else if(id==="centaur"){
        arc(fur,61,44,80,40,75,68+wave*6,6);
        for(let i=0;i<4;i++){
          const x=[19,29,50,61][i],k=i%2?4:-5;
          const step=phase+i*1.72;
          const knee=x+k+(travel?Math.round(Math.sin(step)*7):0);
          const hoof=knee-3+(travel?Math.round(6*Math.sin(step-.8)):0);
          const y=74-(travel?Math.round(11*Math.max(0,Math.cos(step))):0);
          limb(bronze,x,52,knee,64,3);limb(bronze,knee,64,hoof,y,2);
          r(ink,hoof-5,y,9,5);r(gold,hoof-3,y-1,6,1);
        }
        part(42,49,27,11,bronze);part(56,48,12,11,bronze);part(24,46,11,12,bronze);
        r("#342235",35,38,16,15);r("#b6294d",37,39,12,11);r(gold,37,48,12,2);
        part(24,33,10,14,bronze);part(24,16+breath,9,10,bronze);
        arc(hide,24,10,36,0,43,23,5);r(iron[1],15,9,19,7);r(gold,14,13,21,3);
        eyes(24,17+breath,ivory);
        limb(bronze,29,28,48,31,3);limb(bronze,16,29,27+attack*10,33,3);
        arc(bronze,44,8,67,30,44,55,3);
        const draw=26+attack*22;
        line(ivory,44,8,draw,32);line(ivory,44,55,draw,32);
        line(gold,draw,32,draw+26,32,2);
        for(let i=0;i<6;i++)r(ivory,draw+25+i,29+i*.6,1,7-i);
      }else if(id==="oracle"){
        wings(["#152340","#2c5261"],mint);
        for(const s of [-1,1])for(let i=0;i<3;i++){
          arc(jade,40+s*9,49,40+s*(29+i*6),57+Math.sin(phase+i)*24,40+s*(17+i*8),75-i*11,7,2,true);
        }
        part(40,44,17,20,jade);part(40,23+breath,17,20,jade);
        d("#146969",40,10+breath,13,6);
        for(let i=-2;i<=2;i++)arc(jade,40+i*6,22,40+i*6,12,40+i*4,9,2);
        for(const s of [-1,1]){
          d(ink,40+s*9,26,7,5);d("#ffae47",40+s*9,26,5,3);
          r(ink,39+s*9,23,2,6);r(ivory,37+s*9,25,2,2);
        }
        for(const j of [-3,3,-2,2,-1,1,0]){
          const x=40+j*4,delta=Math.sin(phase+j*1.7);
          arc(jade,x,32,x+delta*10+j*3,50,x+j*3+delta*5,65-Math.abs(j)*6+attack*14,4,1,true);
        }
        d(ink,40,16,4,5);d(mint,40,16,2,4);
      }else if(id==="medusa"){
        if(!travel){
          for(let j=0;j<5;j++)part(40+Math.sin(j*2+phase)*9,74-j*5,20-j*2,4,jade);
          arc(jade,38,65,68,81,75,56+wave*6,7);
        }
        part(40,46,11,13,jade);r(gold,30,48,21,3);
        for(let i=-4;i<=4;i++){
          const x=40+i*8+Math.sin(i+phase)*3,y=7+Math.abs(i)*5+Math.cos(i*3+phase)*4;
          arc(moss,40+i*2,27,x-wave*6,y+14,x,y,5,3);
          part(x,y,4,3,moss);r(red,x-2,y,2,2);r(red,x+2,y,2,2);
        }
        for(const s of [-1,1]){
          limb(jade,40+11*s,40,40+20*s,48,3);limb(jade,40+20*s,48,40+26*s,35-attack*6,2);
          r(gold,40+26*s-3,39-attack*6,7,3);
        }
        const face=travel?45:40;
        part(face,27+breath,11,11,jade);r(gold,face-11,20,23,2);d(red,face+(travel?6:0),21,3);
        if(travel){
          r(ink,47,25+breath,8,4);r("#eeff42",50,26+breath,4,2);
          r(ink,49,32,8,2);r(red,55,33,6+wave*3,1);
        }else{
          eyes(40,26+breath,"#eeff42");r(ink,36,33,9,2);r(red,40,34,1,5);
        }
      }else if(id==="fenrir"){
        arc(fur,51,47,83,42,72,16+wave*9,8);
        part(43,49,24,17,fur);
        for(const s of [-1,1]){
          limb(iron,40+s*16,51,40+s*23,69-attack*10,6);
          part(40+s*23,71-attack*10,8,5,fur);
          for(let i=-1;i<=1;i++)r(ivory,40+s*23+i*4-1,74-attack*10,2,4);
          arc(fur,40+s*14,29,40+s*21,23,40+s*24,4,9);
          line("#94caff",40+s*16,20,40+s*22,9,2);
          for(let j=0;j<6;j++)arc(j%2?fur:iron,40+s*12,24+j*5,40+s*24,30+j*4,40+s*(29-j),21+j*7,6);
        }
        part(40,32+breath,17,17,fur);
        for(const s of [-1,1])line(mint,40+s*4,31,40+s*14,25,3);
        d(ink,40,49,11,10+attack*5);d("#b82549",40,55+attack*4,6,4);
        part(40,40,10,6,iron);d(ink,40,38,6,4);
        for(let j=-2;j<=2;j++)r(ivory,39+j*4,45,2,Math.abs(j)===2?9:4);
        chain(5,46,2,4,6);chain(66,63,3,-4,4);
      }else{
        const goat=id==="baphomet",winter=id==="krampus";
        const coat=goat?fur:winter?hide:bronze;
        if(goat)wings(["#32182f","#812440"],red);
        feet(40,56,coat,true);torso(40,41,coat);
        for(const s of [-1,1]){
          const high=goat&&s===1||!goat&&s===-1;
          limb(coat,40+s*16,40,40+s*24,50,5);
          limb(coat,40+s*24,50,40+s*29,high?32+attack*15:62,4);
        }
        const y=25+breath;
        horns(40,y-3,winter?17:goat?14:22,goat?13:10,winter?9:goat?-5:-9);
        part(40,y,12,12,coat);eyes(40,y,goat?mint:red);
        if(goat||winter){
          arc(fur,40,y+9,37,38,40,45,6);
          r(ink,34,y+5,13,5);r(ivory,35,y+6,2,3);r(ivory,43,y+6,2,3);
          if(winter){
            arc(["#8b163a","#ff3056","#ff8276"],40,y+9,49,49,54,37+wave*3,3);
            chain(9,33+attack*15,-.6,4,7);
            for(const x of [6,14,22]){d(gold,x,62,4);r(ink,x-4,63,9,2);}
            for(let j=0;j<6;j++)line("#bc7246",69,61,62+j*3,20+j%3*5,2);
          }else{
            for(let i=0;i<6;i++)d(i%2?gold:red,40+Math.sin(phase+i)*2,14-i*2,6-i);
            for(const sign of [-1,1]){
              arc(iron,40+sign*10,y,40+sign*17,y-5,40+sign*21,y-4,4);
              line("#d7ada1",40+sign*3,y+1,40+sign*2,y+7);
            }
            d("#85545d",40,y+8,5,3);r(ink,37,y+7,2,2);r(ink,41,y+7,2,2);
            r(gold,39,44,3,10);r(gold,35,50,11,2);
            d(red,69,26+attack*15,6);d(ivory,68,26+attack*15,3);
          }
        }else{
          part(40,y+8,9,6,bronze);d(gold,40,y+12,5);d(ink,40,y+12,3);
          r(ink,35,y+7,3,3);r(ink,43,y+7,3,3);
          const cy=21+attack*21;
          limb(bronze,11,cy-11,11,66,2);
          for(const s of [-1,1])for(let j=0;j<9;j++){
            const h=3+Math.floor(j*.96);
            r(iron[1],11+s*(j+2),cy-h,1,2*h);r(iron[2],11+s*(j+2),cy-h,1,2);
            if(j===8)r(ivory,11+s*10,cy-h,1,2*h);
          }
        }
      }
    });
  }
  for(const id of [...Object.keys(Myths.all),"tentacle"]){
    sizes[id]=id==="tentacle"?[.57,1.3]:id==="oracle"?[1.4,1.4]:[1.08,1.12];
    frames[id]=Array.from({length:12},(_,i)=>paint(id,i*Math.PI/4,i<8?0:(i-7)/4));
    sprites[id]=frames[id][0];
  }
  function frame(id,now,attack){
    return frames[id][attack>0?7+Math.ceil(attack*4):Math.floor(now/150)%8];
  }
  const steps={};
  function stride(id,phase){
    steps[id]??=Array.from({length:12},(_,i)=>paint(id,i*Math.PI/6,0,true));
    return steps[id][Math.floor(phase*12)%12];
  }
  window.MythArt={sprites,sizes,frame,stride};
})();
