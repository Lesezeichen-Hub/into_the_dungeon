(() => {
  "use strict";
  const shades=["#150e19","#423046","#864458","#df6d60","#ffbc78","#ffedbc","#81e6b3","#4a8986","#cf2653","#89798e"];
  const sprites={},sizes={},events=[];
  let title;
  function paint(fn){
    const c=document.createElement("canvas");c.width=c.height=32;
    const ctx=c.getContext("2d");
    function r(color,x,y,w=1,h=1){ctx.fillStyle=shades[color]??color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.floor(w),Math.floor(h));}
    function disk(color,x,y,a,b=a){
      for(let j=-b;j<=b;j++){
        const w=Math.round(a*Math.sqrt(1-j*j/(b*b)));
        r(color,x-w,y+j,w*2+1);
      }
    }
    function skull(x,y){
      disk(0,x,y,6,5);disk(9,x,y,5,4);disk(5,x-1,y-1,4,3);
      r(5,x-3,y+3,7,3);r(0,x-4,y,3,2);r(0,x+1,y,3,2);r(0,x,y+2,1,2);
      for(let i=-2;i<3;i+=2)r(1,x+i,y+4,1,2);
    }
    function eye(x,y){
      disk(0,x,y,7,5);disk(5,x,y,6,3);disk(8,x,y,3);r(0,x-1,y-3,2,7);r(5,x+1,y-2,2,2);
    }
    function teeth(x,y,width){
      for(let i=0;i<width;i+=3){r(5,x+i,y,2,2);r(4,x+i,y+2,1,i%2?1:3);}
    }
    fn(r,disk,skull,eye,teeth);return c;
  }
  function register(id,w,h,fn){sprites[id]=paint(fn);sizes[id]=[w,h];}
  const robes={confessor:8,faceless:9,eater:7,thief:2,digger:1,god:4,twin:6,trader:4};
  for(const [id,tint] of Object.entries(robes)){
    register(id,.78,id==="god"?1.2:.93,(r,d,skull,eye)=>{
      const god=id==="god";
      if(god){d(4,16,12,12);d(0,16,12,11);d(8,16,12,10);d(0,16,12,9);}
      for(let y=10;y<31;y++){
        const w=Math.floor((y-1)*.39);
        r(0,16-w,y,2*w+1);r(tint,17-w,y,w);r(1,19-w,y,w-2);r(2,18,y,w-4);
        if(y%5===0)r(4,15,y,2,2);
      }
      d(0,16,10,8,9);d(tint,16,10,7,8);d(1,16,10,6,7);d(0,16,11,5,6);
      if(id==="faceless"){d(5,16,10,4,6);r(9,14,12,1,3);}
      else if(god)eye(16,10);
      else if(id==="eater"){skull(16,10);r(0,13,12,7,5);r(4,15,12,2,4);}
      else {r(4,12,9,3,1);r(4,17,9,3,1);r(5,13,9);r(5,17,9);}
      if(id==="confessor"){r(4,5,6,2,25);r(5,2,22,8,2);skull(22,20);}
      if(id==="digger"){r(3,5,9,2,22);r(9,2,3,8,8);r(5,2,3,1,7);r(9,10,3,15,2);}
      if(id==="trader"){r(4,16,16,1,11);r(4,5,18,23);for(const x of [6,26]){r(5,x,18,1,5);r(4,x-4,23,9,2);r(3,x-3,25,7);}}
      if(id==="thief"){d(0,24,23,6);d(3,24,23,5);d(4,24,23,3);r(1,24,21,1,5);}
      if(id==="eater")for(const x of [5,26]){r(5,x,13,2,12);d(3,x,11,2,3);r(5,x,10,1,3);}
    });
  }
  for(const id of ["jaws","mimic","cathedral","swarm"]){
    register(id,id==="cathedral"?1.28:.88,id==="cathedral"?1.18:.68,(r,d,skull,eye,teeth)=>{
      if(id==="cathedral")for(const x of [5,16,26]){
        for(let i=0;i<10;i++)r(8,x-i/2,i,i+1);
        r(2,x-4,10,9,19);r(4,x-1,8,3,8);r(0,x,9,1,8);
      }
      if(id==="swarm"){
        for(let i=0;i<32;i++){const x=2+i*19%26,y=6+i*7%23;r(0,x,y,5,3);r(5,x,y,3,2);r(8,x+3,y,1,2);}
        return;
      }
      if(id==="mimic"){r(0,1,7,30,24);r(2,2,8,28,21);r(4,2,8,28,4);r(4,3,23,26,6);}
      else{d(0,16,20,15,11);d(8,16,20,14,10);}
      d(0,16,20,12,7);teeth(6,16,21);teeth(8,23,17);
      r(8,14,22,4,8);r(3,16,24,6,3);eye(16,10);
      if(id==="jaws"){eye(6,15);eye(25,14);}
    });
  }
  register("forge",.98,.98,(r,d,skull)=>{
    // Horns, coal bed, molten metal and the iron horn of the anvil.
    d(0,16,29,15,3);r(0,5,21,22,9);r(1,6,21,20,7);
    for(let i=0;i<6;i++)r(i%2?2:9,7+i*3,25,2,4);
    for(const sign of [-1,1])for(let i=0;i<9;i++){
      const x=16+sign*(12-Math.floor(i*i/11));
      r(0,x-2,3+i,5,4);r(i<3?5:3,x-1,4+i,3,2);
    }
    for(let i=0;i<11;i++){
      const h=4+(i*7%11);
      r(8,6+i*2,16-h,2,h);r("#ff712e",6+i*2,18-h,2,h);
      r(4,6+i*2,17-Math.floor(h*.55),2,h*.6);
    }
    r(0,1,13,30,4);r(9,2,13,28,2);r(5,3,13,23);
    for(let i=0;i<6;i++)r(i%2?1:0,3+i*2,15+i,26-i*4,2);
    r(0,10,19,12,4);r(9,6,23,20,2);
    r(0,8,21,16,8);skull(16,23);r("#fe4d24",13,23,2,1);r("#fe4d24",18,23,2,1);
  });
  for(const id of Object.keys(Chronicle.features)){
    if(sprites[id])continue;
    const flat=["water","blood","bones","corpse","rift"].includes(id);
    register(id,flat?.94:.75,flat?.22:["door","gate","barricade"].includes(id)?.98:.62,(r,d,skull,eye)=>{
      if(flat){
        d(id==="water"?7:id==="rift"?6:2,16,16,15,13);
        d(id==="water"?1:id==="rift"?0:8,16,16,13,10);
        if(id==="corpse"||id==="bones"){r(5,3,17,26,4);skull(18,12);skull(8,22);}
        if(id==="water"||id==="rift")for(let i=0;i<5;i++)r(6,5+i,6+i*4,11+i*2,2);
      }else if(["door","gate","barricade"].includes(id)){
        r(4,1,1,30,3);r(2,1,4,3,28);r(2,28,4,3,28);
        if(id!=="gate"){
          r(0,4,4,24,28);
          for(let x=5;x<27;x+=4)r(1,x,4,3,27);
          r(4,13,14,7,8);r(0,16,16,2,4);
          if(id==="barricade")for(let y=6;y<30;y+=7)r(3,0,y,32,4);
        }
      }else if(id==="key"){d(4,10,11,7);d(0,10,11,4);r(5,14,11,16,3);r(4,26,14,3,6);r(4,20,14,2,4);}
      else if(id==="oil"){r(0,6,5,21,27);r(2,7,6,19,24);r(3,9,6,3,23);for(const y of [8,24])r(9,6,y,21,3);skull(16,16);}
      else if(["gas","fire"].includes(id)){
        for(let i=0;i<21;i++)d(id==="gas"?(i%2?6:7):(i%2?3:4),4+i*13%25,8+i*7%21,3);
      }else if(id==="altar"){
        r(1,6,16,20,15);r(2,1,13,30,5);r(8,4,14,24,2);skull(16,9);
        r(8,15,18,2,12);r(8,11,25,10,2);
      }
      else {for(let i=0;i<10;i++)r(9,3+i*11%21,23+i%7,6,3);r(4,15,5,2,11);r(4,15,18,2,2);}
    });
  }
  function icon(id){
    const idx=Object.keys(Chronicle.items).indexOf(id);
    return paint((r,d,skull,eye)=>{
      const tint=[6,3,4,8,9][idx%5];
      d(0,16,16,15);d(1,16,16,13);d(0,16,16,12);
      if(id==="eye")eye(16,16);
      else if(id==="dice"){r(8,7,7,18,18);r(3,7,7,16,16);for(const x of [10,18])for(const y of [10,18])r(5,x,y,3,3);r(0,14,14,3,3);}
      else if(id==="crown"){for(let x=6;x<28;x+=9)r(4,x,9,3,14);r(4,7,16,19,7);r(8,15,17,4,4);}
      else if(["ring","luck","leash","medallion"].includes(id)){d(tint,15,17,9);d(0,15,17,6);d(4,15,9,4);d(6,15,9,2);}
      else if(["mail","skin"].includes(id)){r(tint,5,9,22,7);r(tint,10,14,12,12);r(2,14,10,4,15);r(5,6,9,6,2);}
      else if(["helm","mask"].includes(id)){d(9,16,15,10);r(0,8,15,16,4);r(tint,14,9,4,17);}
      else if(id==="mirror"||id==="womb"){d(4,16,14,8,10);d(tint,16,14,6,8);r(5,13,10,2,6);r(4,15,24,3,5);}
      else if(id==="finger"){r(3,12,6,8,21);r(4,13,5,6,20);r(5,14,6,4,5);r(2,12,15,7,2);r(8,16,24,5,4);}
      else if(id==="tooth"){d(9,16,11,7);for(let y=9;y<26;y++)r(5,10+y/4,y,13-y/2,1);}
      else if(id==="seal"){d(8,16,16,11);skull(16,15);}
      else if(id==="wood"){for(let i=0;i<3;i++)r(3,5+i*2,8+i*6,18,4);}
      else if(id==="key"){r(4,9,15,17,3);d(4,9,16,5);r(4,22,16,3,6);}
      else if(id==="heart"){d(6,16,15,10);skull(16,15);}
      else if(id==="bomb"){d(9,15,18,8);d(1,16,20,6);r(4,15,6,2,6);r(4,16,6,6,2);r(8,20,4,4,5);}
      else {d(tint,16,19,8);r(5,13,5,6,9);r(9,12,5,8,3);r(5,11,16,2,5);}
    });
  }
  function effect(t,type,time=performance.now()){events.push({x:t.x,y:t.y,kind:t.kind,type,time});if(events.length>40)events.shift();}
  function intro(name,mark){title={name,mark,time:performance.now()};}
  function clear(){events.length=0;title=null;}
  function lunge(t,now){
    const hit=events.find(e=>e.x===t.x&&e.y===t.y&&e.type==="attack");
    return hit&&now>hit.time?Math.sin(Math.PI*Math.min(1,(now-hit.time)/360)):0;
  }
  function portrait(canvas,hp){
    const ctx=canvas.getContext("2d");
    if(hp<.65){ctx.fillStyle="#be293a";ctx.fillRect(10,17,2,6);ctx.fillRect(12,21,2,hp<.3?7:2);}
  }
  function paintEffects(ctx,s,camera,now,depth,fov,leader,impacts){
    ctx.save();
    const width=ctx.canvas.width,center=width/2;
    if(s.level.theme==="gallows"){
      ctx.fillStyle="#ffcc785e";
      for(let i=0;i<80;i++)ctx.fillRect((i*83+now*.026)%width,(i*71+now*.18)%270,1,6);
    }
    const dx=Math.sin(camera.angle),dy=-Math.cos(camera.angle);
    for(let i=events.length-1;i>=0;i--){
      const e=events[i],t=Math.max(0,(now-e.time)/670);
      if(now<e.time)continue;
      if(t>=1){events.splice(i,1);continue;}
      const rx=e.x+.5-camera.x,ry=e.y+.5-camera.y,d=rx*dx+ry*dy;
      const x=Math.round(center+(ry*dx-rx*dy)*center/(fov*d));
      if(d<.15||x<0||x>=width||depth[x]<d-.1)continue;
      ctx.globalAlpha=1-t;
      if(e.type==="attack"){
        if(Chronicle.boss(e.kind)){
          BattleFX.counter(ctx,x,e.kind,t);
          continue;
        }
        ctx.fillStyle="#ffccb4";
        for(let j=0;j<3;j++)for(let k=0;k<30;k++)ctx.fillRect(x+j*12-k,90+80*t+k*2,3,3);
      }else if(e.type==="thaw"){
        for(let j=0;j<28;j++){
          const dx=Math.cos(j*2.39),dy=Math.sin(j*2.39);
          const a=Math.max(1,Math.floor((5+j%6)/d));
          ctx.fillStyle=j%2?"#95ebff":"#e4fffe";
          ctx.fillRect(x+dx*(25+110*t)/d,145+(dy*(44+100*t)+174*t*t)/d,a,a*2);
        }
      }else{
        const soul=e.type==="soul";
        ctx.fillStyle=({soul:"#f7e394",slime:"#8dff67",burst:"#ff913f"})[e.type]??"#cb1640";
        for(let j=0;j<46;j++){
          const speed=(j%11+4)*8/d;
          ctx.fillRect(x+Math.sin(j*12)*speed*t,130+(soul?-140*t:180*t*t)/d-Math.abs(Math.cos(j))*speed*t,3,4);
        }
      }
    }
    ctx.globalAlpha=1;
    const finish=impacts.find(e=>e.execution);
    if(finish){
      if(title?.mark===finish.bossMark)title=null;
      BattleFX.victory(ctx,s,finish);
    }else if(leader){
      BattleFX.health(ctx,s,leader,impacts,now);
    }
    if(title&&!finish){
      const t=(now-title.time)/2300;
      if(t>=1)title=null;
      else if(!leader||title.mark!==leader.bossMark){
        ctx.globalAlpha=Math.min(1,t*5,(1-t)*4);
        const w=Math.min(300,1200*t);
        ctx.fillStyle="#120913eb";ctx.fillRect(center-w/2,50,w,38);
        ctx.fillStyle="#ffce72";ctx.fillRect(center-w/2,50,w,2);
        ctx.textAlign="center";ctx.font="bold 20px Georgia";ctx.fillText(title.name,center,76,w);
      }
    }
    ctx.restore();
  }
  window.Visions={sprites,sizes,icon,effect,portrait,clear,intro,lunge,paintEffects};
})();
