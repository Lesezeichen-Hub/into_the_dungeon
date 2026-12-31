(() => {
  "use strict";
  const {directions, isFloor}=Dungeon;
  const events=[];
  const flights=new WeakMap();
  function launch(enemy,from,time=performance.now()){
    flights.set(enemy,{from,time});
  }
  function pose(enemy,now){
    const flight=flights.get(enemy);
    if(!flight){
      const swing=events.findLast(e=>e.attacker===enemy&&Math.abs(now-e.time)<145);
      if(!swing)return enemy;
      const arc=Math.cos((now-swing.time)*Math.PI/290);
      return {...enemy,x:enemy.x+swing.dx*arc*.32,y:enemy.y+swing.dy*arc*.32,lift:.065*arc};
    }
    const t=Math.max(0,(now-flight.time)/340);
    if(t>=1){flights.delete(enemy);return enemy;}
    const {x,y}=flight.from;
    return {...enemy,x:enemy.x+(x-enemy.x)*(1-t)**2,y:enemy.y+(y-enemy.y)*(1-t)**2,lift:t*(1-t)*.77};
  }
  const skins=new WeakMap();
  function queue(target,mode,time=performance.now(),duration=660) {
    events.push({...target,sprite:target.kind??target.type,mode,time,duration});
    if(events.length>128)events.shift();
  }
  function frame(now){
    const visible=[],pending=[];
    let shake=0;
    for(let i=events.length-1;i>=0;i--){
      const e=events[i], t=(now-e.time)/e.duration;
      if(t>=1){events.splice(i,1);continue;}
      if(t<0){
        if(e.mode==="clash"&&e.hp<=0)pending.push(e.victim);
        continue;
      }
      if(e.mode==="critical"||e.mode==="king"||e.mode==="cathedral")shake=Math.max(shake,1-t);
      if(e.mode==="strike")shake=Math.max(shake,(e.execution?1.35:e.hp<=0?.55:.28)*Math.max(0,1-t*3));
      visible.push({...e,t});
    }
    return {visible,pending,shake};
  }
  function strike(e,amount,weapon,time,critical,seal){
    const execution=Chronicle.boss(e.kind)&&e.hp<=0;
    queue({...e,amount,weapon,critical,seal,execution},"strike",time,execution?1450:e.hp<=0?810:490);
  }
  function clash(s,attacker,victim,amount,start){
    // Let the first blow land before the opponent lunges back.
    const reply=events.some(e=>e.victim===attacker&&e.time>=start);
    const time=start+(reply?320:145);
    const dx=victim.x-attacker.x,dy=victim.y-attacker.y;
    const dir=directions.findIndex(([x,y])=>x===dx&&y===dy);
    queue({...victim,attacker,victim,amount,dx,dy},"clash",time,475);
    hit(s,victim,"rival",time,false,dir);
    return time;
  }
  function mark(l,x,y,type,side=-1){
    const marks=l.marks??=[];
    const seed=x*23+y*17+marks.length*31;
    marks.push({x,y,type,side,u:14+seed%36,v:13+seed*13%36});
    if(marks.length>256)marks.shift();
  }
  function wall(l,p,type,range){
    const [dx,dy]=directions[p.dir];
    for(let i=1;i<=range;i++){
      const x=p.x+dx*i,y=p.y+dy*i;
      if(!isFloor(l,x,y)){
        if(!l.upper)mark(l,x,y,type,p.dir);
        return;
      }
    }
  }
  function hit(s,e,weapon,time,critical,dir=s.player.dir){
    const l=s.level;
    const lethal=e.hp<=0;
    const boss=Chronicle.boss(e.kind);
    const cold=e.frozen||weapon==="eye";
    if(critical)queue(e,"critical",time,450);
    mark(l,e.x,e.y,weapon==="maw"?"scorch":"blood");
    if(weapon!=="maw"&&weapon!=="hand")wall(l,{...e,dir},"blood",2);
    if(!lethal){
      if(e.kind==="skeleton"&&!e.headless&&["axe","sword","wheel","hook"].includes(weapon)){
        queue(e,"head",time);
        e.headless=true;
      }
      return;
    }
    const finish=boss ? ({god:"halo",cathedral:"cathedral",boss:"king",troll:"burst",centaur:"pierce",
      krampus:"ice",medusa:"shock",minotaur:"cleave",fenrir:"ice",oracle:"drain",baphomet:"ash"})[e.kind]
      : cold ? "ice" : ({storm:"shock",maw:"ash",hand:"judgment",chalice:"drain",
        wheel:"saw",hook:"tear",bell:"pulse",organ:"burst",spear:"pierce",
        club:"burst",longbow:"pierce",chain:"tear",gorgon:"ice",labrys:"cleave",
        fang:"drain",tendrils:"tear",sabbath:"ash"})[weapon]??"cleave";
    queue(e,finish,time,boss?1450:critical?1050:740);
  }

  // Rasterize once per changed tile, in the same UV space as the raycaster.
  const surfaces=new WeakMap();
  function decals(l){
    const marks=l.marks;
    if(!marks?.length)return null;
    const prev=surfaces.get(marks);
    if(prev?.last===marks.at(-1))return prev.tiles;
    const tiles=new Map();
    for(const {x,y,u,v,type,side} of marks){
      const id=(y*64+x)*5+side+1;
      if(!tiles.has(id))tiles.set(id,new Uint32Array(4096));
      const data=tiles.get(id);
      const hole=type==="hole",soot=type==="scorch";
      for(let j=-12;j<=16;j++)for(let i=-12;i<=12;i++){
        const d=i*i+j*j, n=Math.abs((i*73+j*101+i*j*37+u*v)%97);
        if(hole){
          if(d<9||d<42&&n<22)data[(v+j)*64+u+i]=d<5?0x0a0710:0xc2a283;
        }else if(d<34+n*.48||d<150&&n<9||side>=0&&j>0&&i%4===0&&j<15-Math.abs(i))
          data[(v+j)*64+u+i]=soot?0x140e12:n<25?0xbd1739:0x660d27;
      }
    }
    surfaces.set(marks,{tiles,last:marks.at(-1)});
    return tiles;
  }
  function headless(sprite){
    if(!skins.has(sprite)){
      const c=document.createElement("canvas");
      c.width=sprite.width;c.height=sprite.height;
      const ctx=c.getContext("2d");ctx.drawImage(sprite,0,0);
      ctx.clearRect(c.width*.21,0,c.width*.58,c.height*.39);
      skins.set(sprite,c);
    }
    return skins.get(sprite);
  }
  function draw(ctx,e,img,skull,x,y,w,h){
    const {mode:m,t}=e;
    const d=Math.min(1,1.4/e.distance);
    const c=x+w/2;
    ctx.save();
    ctx.globalAlpha=Math.min(1,(1-t)*4);
    const rect=(color,x,y,a,b)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b));};
    const piece=(u,v,a,b,ox,oy,angle=0,k=1)=>{
      ctx.save();
      ctx.translate(Math.round(x+(u+a/2+ox)*w),Math.round(y+(v+b/2+oy)*h));
      ctx.rotate(angle);
      ctx.drawImage(img,u*img.width,v*img.height,a*img.width,b*img.height,-w*a*k/2,-h*b*k/2,w*a*k,h*b*k);
      ctx.restore();
    };
    if(m==="fall"){
      const u=Math.min(1,t/.66);
      ctx.globalAlpha=1;
      if(u<1){
        ctx.translate(c,y+h-w*(1.9-1.6*u*u));
        ctx.rotate(u*2.7);
        ctx.drawImage(skull,-w*.22,-w*.42,w*.44,w*.84);
      }else{
        ctx.drawImage(img,x,y,w,h);
        const v=(t-.66)/.34;
        ctx.globalAlpha=1-v;
        for(let i=0;i<18;i++)rect(i%3?"#c9234c":"#ffe6b4",c+w*v*Math.sin(i*4),y+h*(.5-v*(1-v)*(i%5)),3,2);
      }
    }else if(m==="strike"){
      BattleFX.contact(ctx,e,x,y,w,h);
    }else if(m==="clash"){
      const size=Math.max(9,Math.min(38,w*.6)),cy=y+h*.42;
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,r=size*(.18+t*(1+j%3)*.65);
        rect(j%3===0?"#ffe298":"#dc213d",c+Math.cos(a)*r,cy+Math.sin(a)*r+t*t*size,2,3);
      }
      if(t<.46)for(const slope of [-1,1])for(let i=-size;i<size;i+=2){
        rect(Math.abs(i)<size*.6?"#fff1c6":"#fa722d",c+i,cy+i*slope,3,3);
      }
      ctx.textAlign="center";ctx.font="bold 13px monospace";
      const top=Math.max(14,y-3-18*t);
      ctx.fillStyle="#140616";ctx.fillText("−"+e.amount,c+1,top+1);
      ctx.fillStyle="#ffbf70";ctx.fillText("−"+e.amount,c,top);
    }else if(m==="critical"){
      ctx.textAlign="center";ctx.font="bold 16px monospace";ctx.fillStyle="#140616";
      const top=Math.max(26,y+12-t*30);
      ctx.fillText("KRITISCH",c+2,top+2);ctx.fillStyle="#ffdb63";ctx.fillText("KRITISCH",c,top);
    }else if(m==="shelf"){
      const shift=t*t*(3-2*t);
      ctx.drawImage(img,0,0,img.width*(1-shift),img.height,x+w*shift,y,w*(1-shift),h);
    }else if(m==="swing"){
      const a=t*Math.PI*.5;
      for(let i=0;i<24;i++){
        const k=i/24, scale=1/(1+k*Math.sin(a)*.58);
        ctx.drawImage(img,(4+i)*img.width/32,img.height/8,img.width/32,img.height*.875,
          x+w*(.125+k*.75*Math.cos(a)*scale),y+h*(.5-.375*scale),w/31*scale,h*.875*scale);
      }
    }else if(m==="kick"){
      piece(.125,.125,.75,.875,t*.35,t*t*.36-t*.22,t*2.7,1-t*.76);
    }else if(m==="head"){
      piece(.21,0,.58,.39,.45*t,1.6*t*t-.95*t,8*t);
    }else if(["cleave","saw","tear","pierce"].includes(m)){
      const rows=m==="saw"?4:2;
      for(let i=0;i<rows;i++){
        const side=i%2?1:-1;
        piece(0,i/rows,1,1/rows,t*side*(m==="pierce"?.09:.31),
          t*t*(1-i/rows)-(m==="tear"?.84:.46)*t,side*t*.95);
      }
      for(let i=1;i<=34;i++)rect(i%2?"#bf153c":"#ff624f",c+Math.sin(i*17)*w*t*.69,
        y+h*(.5+1.4*t*t-t*(i%9)/6),3*d,6*d);
    }else{
      const gold=["king","halo","judgment"].includes(m), ice=m==="ice",shock=m==="shock";
      const up=gold||m==="ash";
      const colors=gold?["#fff6b0","#ffa734"]:ice||shock?["#daffff","#59beff"]:m==="ash"?["#ff822d","#453543"]:["#f44045","#821334"];
      if(shock&&t<.42){
        ctx.drawImage(skull,x,y,w,h);
        for(let i=0;i<28;i++)rect(i%2?"#fff":"#5bf",c+w*Math.sin(i*.65+t*44)*.17,y+h*i/28,w*.05,h/22);
      }
      if(gold){
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6+t*(m==="halo"?3:.3);
          ctx.save();ctx.translate(c,y+h*.45);ctx.rotate(a);
          rect(colors[i%2],w*t*.45,-1,w*.86*Math.sin(t*Math.PI),2+d*2);ctx.restore();
        }
        if(m==="king"){
          const cy=y+h*(.12-.33*t);
          rect(colors[1],c-w*.17,cy,w*.34,h*.045);
          for(let i=-1;i<=1;i++)rect(colors[1],c+i*w*.14,cy-h*.06,w*.035,h*.09);
        }
      }
      for(let i=0;i<100;i++){
        const u=(i%10)/10,v=Math.floor(i/10)/10;
        const n=(i*67%101)/101;
        let p=Math.max(0,Math.min(1,(t-(up?v*.45:m==="cathedral"?(1-v)*.4:shock?.32:0))*1.6));
        let ax=(u-.45)*p*1.6+Math.sin(i)*p*.24,ay=p*(p*1.65-n-.67);
        if(up)ay=-p*(.6+n);
        if(m==="drain"){ax=(.45-u)*p;ay=(1-v)*p;}
        if(m==="pulse"){ax*=2;ay=(v-.45)*p*2;}
        if(m==="cathedral")ay=(1-v)*p;
        if(!shock&&p<.9)piece(u,v,.1,.1,ax,ay,p*(n-.5)*8,1-p);
        if(p>0&&p<1)rect(colors[i%2],x+(u+ax)*w,y+(v+ay)*h,(ice?6:3)*d,(ice?9:4)*d);
      }
    }
    ctx.restore();
  }
  window.Impacts={frame,draw,hit,strike,clash,queue,wall,mark,decals,headless,launch,pose,clear:()=>{events.length=0;},active:()=>events.length>0};
})();
