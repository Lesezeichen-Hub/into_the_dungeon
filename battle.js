(() => {
  "use strict";
  const tau=Math.PI*2;
  const {seals,name,entries,identify}=DungeonCollection;
  const colors={eye:"#72eaff",storm:"#96aaff",hand:"#ffe469",maw:"#ff7836",chalice:"#ff3260",bomb:"#ff8d38",
    club:"#ecae65",longbow:"#8cdaff",chain:"#ffb137",gorgon:"#8cff65",labrys:"#ff8049",
    fang:"#50ffe0",tendrils:"#47ffc2",sabbath:"#ff4192"};
  // Use world-projected sprite bounds. Nothing in combat rendering consumes game RNG.
  function contact(ctx,e,x,y,w,h){
    const {t,seal,execution,critical}=e,dead=e.hp<=0;
    const hue=seals[seal]?.color??colors[e.weapon]??(critical?"#ffbf35":"#f95339");
    const shine=seals[seal]?.light??"#fff3c9";
    const cx=x+w/2,cy=Math.max(50,Math.min(ctx.canvas.height-35,y+h*.46));
    const radius=Math.min(90,Math.max(14,w*.58))*(execution?1.32:dead?1.1:.91);
    const dot=(color,x,y,a=2,b=a)=>{
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(cx+x),Math.round(cy+y),a,b);
    };
    const ray=(angle,start,end,color,size=2)=>{
      const dx=Math.cos(angle),dy=Math.sin(angle);
      for(let r=start;r<end;r+=size*.82)dot(color,r*dx,r*dy,size);
    };
    const ring=(r,k,angle,count,size)=>{
      for(let i=0;i<count;i++){
        const a=i*tau/count+angle;
        if(i%12<9)dot(i%4? hue:shine,Math.cos(a)*r,Math.sin(a)*r*k,size);
      }
    };
    const flash=Math.min(1,t*e.duration/250);
    ctx.save();
    if(flash<1){
      ctx.globalAlpha=1-flash;
      const bloom=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);
      bloom.addColorStop(0,shine);bloom.addColorStop(.28,hue+"b0");bloom.addColorStop(1,hue+"00");
      ctx.fillStyle=bloom;ctx.fillRect(cx-radius,cy-radius,2*radius,2*radius);
      for(let i=0;i<12;i++){
        const length=radius*(i%3?.53:1.24)*(1-.5*flash);
        ray(i*tau/12-.65,0,length,shine,i%3?2:4);
      }
    }
    const p=1-(1-t)**3;
    ctx.globalAlpha=1-t*t;
    if(dead||critical){
      ring(radius*(.25+p),.64,t,96,2);
      if(execution){
        ring(radius*(.35+1.4*p),.84,-t,144,3);
        for(let i=0;i<12;i++){
          const a=i*tau/12+t*.9;
          ray(a,radius*p,radius*(p+.35),i%2?hue:shine,3);
        }
      }
    }
    // A six-pointed discharge, spectral wisps, lightning, a vortex or ballistic debris.
    if(seal==="collector"){
      for(let i=0;i<6;i++){
        const a=i*tau/6+.3+t*.6,r=radius*(p+.16);
        ray(a,r*.55,r,shine,4);
        for(const side of [-1,1])ray(a+side*.13,r*.55,r*.7,hue,3);
      }
    }else if(seal==="hound"){
      for(let i=0;i<5;i++){
        const ox=radius*(Math.sin(i*7+t*6)*.3+(i-2)*.34)*p;
        const oy=radius*(.18-t*(1+i%3*.35));
        for(let j=8;j>=0;j--)dot(j>2?hue:shine,ox+Math.sin(j*.5+t*12)*3,oy+j*2,9-j,3);
        dot("#143438",ox+2,oy+3);dot("#143438",ox+6,oy+3);
      }
    }else if(seal==="forge"){
      for(let i=0;i<3;i++)for(let j=0;j<cy;j+=2){
        const zig=Math.sin(j*.29+i*9+Math.floor(t*9))*5+Math.sin(j*.13)*5;
        const dx=(i-1)*j*.44+zig;
        dot(hue,dx-2,-j,6,3);dot(shine,dx,-j,2,3);
      }
    }else if(seal==="abyss"){
      for(let arm=0;arm<4;arm++)for(let j=0;j<26;j++){
        const a=arm*tau/4+t*6+j*.11,r=radius*(1-t)*(j+3)/19;
        dot(j%5?hue:shine,Math.cos(a)*r,Math.sin(a)*r*.72,j<10?4:2);
      }
    }else{
      const blood=seal==="finish",fire=seal==="bomb";
      for(let i=0;i<(dead?38:20);i++){
        const a=i*2.39996, speed=radius*(.62+(i%7)*.15);
        const dx=Math.cos(a)*speed,dy=blood?-speed*1.52:Math.sin(a)*speed;
        const ox=dx*p*(blood?.55:1),oy=dy*p+radius*t*t*(blood?1.96:.86);
        if(fire)ray(a,speed*p*.75,speed*p, i%2?shine:hue,3);
        dot(i%4?hue:shine,ox,oy,fire?4:2,blood?7:3);
      }
    }
    if(dead&&seal){
      const size=Math.round((execution?44:28)*(1+.3*Math.sin(t*Math.PI)));
      ctx.globalAlpha=Math.min(1,t*7,(1-t)*4);
      const top=Math.max(execution?72:22,cy-size/2-p*radius*.48);
      ctx.drawImage(DungeonRenderer.collectionArt.sigils[seal],Math.round(cx-size/2),Math.round(top),size,size);
    }
    if(!execution){
      ctx.globalAlpha=Math.min(1,4*(1-t));
      const text="−"+e.amount,top=Math.max(72,cy-radius*.44-p*28);
      ctx.font="bold "+(critical?19:14)+"px monospace";
      ctx.textAlign="center";ctx.lineWidth=3;ctx.strokeStyle="#170e19";
      ctx.strokeText(text,cx,top);ctx.fillStyle=shine;ctx.fillText(text,cx,top);
    }
    ctx.restore();
  }
  function mythAttack(ctx,x,kind,t){
    const {width:w,height:h}=ctx.canvas;
    const p=Math.sin(Math.PI*t),cx=w/2,cy=h*.49;
    const dot=(color,u,v,a,b=a)=>{
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(u),Math.round(v),Math.ceil(a),Math.ceil(b));
    };
    if(kind==="oracle"){
      for(const sign of [-1,1]){
        // The large foreground arms curl inward from below the camera.
        const path=Array.from({length:96},(_,i)=>{
          const n=i/95;
          const u=cx+sign*(w*(.38-.2*n)+p*42*Math.sin(n*7+t*6))+(x-cx)*n;
          return [u,h+14-p*h*.8*n,Math.round(22-20*n)];
        });
        for(const [color,shrink] of [["#0b172a",0],["#174458",2],["#288c81",5],["#59c7a6",8]]){
          for(const [u,v,r] of path)if(r>shrink){
            const size=r-shrink;
            dot(color,u-size-sign*shrink*.55,v-size,size*2,size*2);
          }
        }
        for(let i=2;i<90;i+=6){
          const [u,v,r]=path[i],a=u+sign*r*.56,b=Math.ceil(r*.4);
          dot("#592950",a-b-1,v-b-1,2*b+2);dot("#ff93b9",a-b,v-b,2*b);
          dot("#984571",a-b/2,v-b/2,b);
        }
      }
    }else if(kind==="baphomet"){
      for(let i=0;i<90;i++){
        const v=(i*.618+t)%1;
        const u=cx+Math.sin(i*17)*w*.48+Math.sin(v*9+i)*13;
        const top=h-v*h*.84*p;
        dot("#fb3064",u-2,top-5,10,26);dot("#1d0d28",u,top,9,24);
      }
    }else if(kind==="medusa"){
      for(let i=0;i<24;i++){
        const a=i*tau/24;
        for(let j=0;j<52*p;j++){
          const r=28+j*3,k=a+Math.sin(j*.7)*.04;
          dot(j%5?"#94e79a":"#efffb9",cx+Math.cos(k)*r,cy+Math.sin(k)*r,2);
        }
      }
    }else if(kind==="troll"){
      for(let i=0;i<60;i++){
        const speed=80+i%7*32;
        const u=x+Math.sin(i*12)*speed*t,v=h-42-speed*t+245*t*t;
        const size=2+i%8;
        dot("#533c39",u,v,size,size+3);dot("#cf9b64",u,v,size,2);
      }
    }else if(kind==="centaur"||kind==="krampus"){
      const arrow=kind==="centaur",n=1+t*(arrow?10:17);
      for(let i=0;i<14;i++){
        const u=x+(cx-x)*t+n*Math.sin(i*.42+t*6)*(arrow?0:1.6),v=cy+n*(i-4);
        dot("#222036",u-n*.5,v,n,n*1.4);
        dot(arrow?"#bc8149":"#d4cdd8",u-n*.5,v,n*.8,n*.8);
        if(!arrow)dot("#272237",u-n*.3,v+n*.2,n*.4);
        if(!i&&arrow)for(let k=0;k<14;k++)dot("#ffdea2",u-k*2*t,v+k*2,1+k*4*t,2);
      }
    }else{
      for(const side of [-1,1])for(let j=0;j<(kind==="fenrir"?3:1);j++)for(let i=0;i<60;i++){
        const v=(t*2-i/80)*h;
        const u=cx+side*(42+j*17+Math.abs(v-cy)*.38);
        dot(kind==="fenrir"?"#80faff":"#ffbd67",u,v,kind==="fenrir"?4:10,5);
      }
    }
  }
  function counter(ctx,x,kind,t){
    const {width:w,height:h}=ctx.canvas;
    const rise=Math.sin(t*Math.PI);
    ctx.save();
    ctx.globalAlpha=rise;
    if(Myths.isMyth(kind)){
      mythAttack(ctx,x,kind,t);
    }else if(kind==="cathedral"){
      // Two jaws converge on the viewer, with gaps between the teeth.
      for(const side of [-1,1])for(let i=0;i<w;i+=24){
        const length=(26+30*Math.abs(Math.sin(i*13)))*rise;
        const edge=side===1?0:h;
        for(let j=0;j<length;j+=2){
          const r=Math.ceil(11*(1-j/length));
          ctx.fillStyle=j<9?"#9f1237":"#f2bd94";
          ctx.fillRect(i-r,edge+j*side,2*r,2);
          ctx.fillStyle="#681a32";
          ctx.fillRect(i-r,edge+j*side,Math.ceil(r*.53),2);
        }
      }
    }else if(kind==="god"){
      for(let i=0;i<16;i++){
        const a=i*tau/16+.6*t;
        for(let j=0;j<36;j++){
          const r=19+j+170*t*t;
          ctx.fillStyle=j<30?"#f8993b":"#fff7ad";
          ctx.fillRect(Math.round(x+r*Math.cos(a)),Math.round(h*.46+r*Math.sin(a)),3,3);
        }
      }
    }else{
      for(const side of [-1,1])for(let i=0;i<75;i++){
        const v=t*320-75-i*2;
        const dx=side*(v-112),dy=v+Math.floor(dx*dx*.0011);
        ctx.fillStyle=i<15?"#fff1c1":i<44?"#ff8b38":"#b01039";
        ctx.fillRect(Math.round(x+dx),Math.round(dy),Math.ceil((75-i)/8),4);
      }
    }
    ctx.restore();
  }
  function health(ctx,s,e,impacts,now){
    const max=Math.max(e.hp,Dungeon.bestiary[e.kind].hp+(s.meta.mode==="endless"?2*s.depth:0));
    const loss=impacts.filter(hit=>hit.mode==="strike"&&hit.bossMark===e.bossMark)
      .reduce((n,hit)=>n+hit.amount*(1-hit.t),0);
    const c=ctx.canvas.width/2,w=212,x=c-w/2;
    ctx.save();
    // Keep faces unobscured in melee, above the bottom action prompt.
    ctx.translate(0,ctx.canvas.height-101);
    ctx.fillStyle="#110b15e8";ctx.fillRect(x-9,19,w+18,33);
    ctx.fillStyle="#ffcf83";ctx.textAlign="center";ctx.font="bold 13px Georgia";
    ctx.fillText(name(s,e),c,31,w);
    ctx.fillStyle="#e9dcc0";ctx.font="10px monospace";
    ctx.fillText(Depths.label(e)+entries[identify(s,e)].name+"  "+e.hp+" / "+max+" LP",c,42,w);
    ctx.fillStyle="#4a232b";ctx.fillRect(x,45,w,4);
    ctx.fillStyle="#ffe285";ctx.fillRect(x,45,Math.round(w*Math.min(1,(e.hp+loss)/max)),4);
    ctx.fillStyle="#b91b43";ctx.fillRect(x,45,Math.round(w*e.hp/max),4);
    ctx.fillStyle="#ff6574";ctx.fillRect(x,45,Math.round(w*e.hp/max),1);
    if(e.aimAt){
      const width=Math.round(w*(.55+.45*Math.sin(now*.013)));
      ctx.fillStyle="#ffb445";ctx.fillRect(c-Math.floor(width/2),50,width,2);
    }
    for(const side of [-1,1]){
      const dx=c+side*(w/2+6);
      ctx.fillStyle="#ffd06a";ctx.fillRect(dx-1,34,2,17);ctx.fillRect(dx-4,45,8,2);
      for(let i=0;i<3;i++){
        const f=(now/940+i*.33)%1;
        ctx.globalAlpha=1-f;ctx.fillRect(dx+Math.round(4*Math.sin(f*9)),35-f*15,2,3);
      }
      ctx.globalAlpha=1;
    }
    ctx.restore();
  }
  function victory(ctx,s,e){
    const {width:w,height:h}=ctx.canvas,c=w/2,t=e.t;
    ctx.save();
    ctx.globalAlpha=Math.min(1,t*8,(1-t)*5);
    ctx.fillStyle="#100811e8";
    ctx.fillRect(0,0,w,12);ctx.fillRect(0,h-12,w,12);
    ctx.fillRect(c-126,27,252,38);
    ctx.fillStyle="#edb356";
    const span=Math.round(Math.min(1,t*4)*132);
    for(const y of [26,65])ctx.fillRect(c-span,y,2*span,1);
    ctx.textAlign="center";ctx.font="bold 10px monospace";
    ctx.fillText("✦  B O S S   B E S I E G T  ✦",c,40);
    ctx.fillStyle="#fff0bd";ctx.font="bold 16px Georgia";
    ctx.fillText(name(s,e),c,58,242);
    ctx.restore();
  }
  window.BattleFX={contact,health,victory,counter};
})();
