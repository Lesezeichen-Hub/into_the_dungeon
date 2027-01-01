// A cutaway has its own camera and clock. It never advances the dungeon simulation.
window.BossEntrance=(()=>{
  "use strict";
  const duration=4600;
  const {sin,cos,PI,abs,floor}=Math;
  const clamp=x=>Math.min(1,Math.max(0,x));
  function ease(t,a,b){
    const p=clamp((t-a)/(b-a));
    return p*p*(3-2*p);
  }
  const styles={
    baphomet:["#100917","#64112a","#ff5726","#ffdf78"],
    krampus:["#0b1021","#283553","#99d3f0","#ffe5ae"],
    troll:["#251823","#6c3e37","#ff8942","#fee999"],
    centaur:["#0d1627","#285649","#8ad17c","#fff19c"],
    medusa:["#0b0e22","#234557","#46e8af","#f4ff99"],
    minotaur:["#150d19","#622328","#e94b25","#ffc260"],
    fenrir:["#0c102b","#24396e","#50cbff","#c3fff4"],
    oracle:["#0e071e","#47226f","#b14dff","#5affc2"],
    boss:["#120b20","#502134","#dc435f","#ffd88c"]
  };

  function find(s,blocked){
    const {level:l,player:p}=s;
    const [dx,dy]=Dungeon.directions[p.dir];
    const solid=(x,y)=>!Dungeon.isFloor(l,x,y)||blocked(x,y);
    return l.enemies.find(e=>{
      if(!Chronicle.boss(e.kind)||e.hp<=0||e.announced)return false;
      const x=e.x-p.x,y=e.y-p.y,d=x*dx+y*dy,range=Math.hypot(x,y);
      const threat=range===1||e.aimAt&&Dungeon.at(e.aimAt,p.x,p.y);
      if(!threat&&(d<=0||d>10||abs(x*dy-y*dx)>d*.76))return false;
      if(!threat&&range>2&&!l.sanctum&&(l.phenomenon?.kind==="night"||l.theme==="ink"&&!p.light))return false;
      // Trace cell boundaries. At a corner both adjoining cells must be clear.
      let a=p.x,b=p.y;
      const sx=Math.sign(x),sy=Math.sign(y);
      while(a!==e.x||b!==e.y){
        const vx=(2*abs(a-p.x)+1)*abs(y),vy=(2*abs(b-p.y)+1)*abs(x);
        if(vx===vy&&(solid(a+sx,b)||solid(a,b+sy)))return false;
        if(vx<=vy)a+=sx;
        if(vy<=vx)b+=sy;
        if(solid(a,b))return false;
      }
      return true;
    });
  }

  // Three planes travel at different speeds during the tracking shots.
  function scenery(kind,colors){
    const [dark,mid,light,bright]=colors;
    const rand=Dungeon.randomFor("entrance/"+kind);
    const snowy=kind==="krampus"||kind==="fenrir";
    const temple=kind==="baphomet"||kind==="minotaur";
    const sky=Architecture.canvas(1024,300,(r,d)=>{
      r(dark,0,0,1024,300);
      for(let y=0;y<180;y+=6)r(mid+Math.round(y*1.35).toString(16).padStart(2,"0"),0,y+12,1024,6);
      for(let i=0;i<600;i++)r(rand()<.15?bright:light,rand()*1024,rand()*168);
      if(!temple){
        const x=kind==="medusa"?620:kind==="centaur"?386:512;
        for(let i=8;i>0;i--)d(light+"10",x,97,48+i*9);
        d(light,x,97,48);d(bright,x,96,46);
        if(kind==="oracle"||!styles[kind])d(dark,x,94,43);
        for(let i=0;i<40;i++)r(mid+"62",x+rand()*138-90,80+rand()*62,rand()*60+5,1+rand()*3);
        for(let j=0;j<3;j++)for(let i=0;i<1024;i++){
          const y=150+j*21+sin(i*.042+j)*20+cos(i*.089)*10+rand()*4;
          r(j?dark:mid,i,y,1,300-y);
          if(snowy&&!j)r("#acceec",i,y,1,rand()*6);
        }
      }
    });
    const set=Architecture.canvas(1024,270,(r,d,skull)=>{
      if(temple){
        for(let x=0;x<1024;x+=64){
          for(let j=0;j<64;j++){
            const k=abs(j-32),h=12+k+k*k*.051;
            r(dark,x+j,0,1,h);
            if(k>25)r(dark,x+j,0,1,215);
            else for(let y=h;y<192;y+=4)r((j+y)%19<5?mid:light+"7a",x+j,y,1,4);
          }
          r(dark,x+31,50,3,155);
          for(let i=0;i<4;i++)r(dark,x,95+i*28,64,3);
        }
        if(kind==="baphomet"){
          for(const [a,c] of [[85,dark],[79,bright],[76,mid],[72,dark],[67,"#af1531"]])d(c,512,90,a);
          for(let i=0;i<20;i++)d(i%2?light:bright,512+60*cos(i*PI/10),90+60*sin(i*PI/10),5);
          for(let i=0;i<5;i++){
            const a=i*PI*.4,b=a+PI*.8;
            for(let j=0;j<100;j++){
              const u=j/100;
              r(bright,511+51*(sin(a)*(1-u)+sin(b)*u),89+51*(cos(a)*(1-u)+cos(b)*u),3,3);
            }
          }
        }
      }
      if(kind==="centaur"||snowy)for(let i=0;i<95;i++){
        const x=rand()*1024,h=rand()*90+30;
        r(dark,x-2,200-h,4,h);
        for(let j=0;j<h;j+=3){
          const w=(j%27+5)*.4+j*.11;
          r(dark,x-w,200-h+j,w*2,4);
          if(snowy)r("#7397ad",x-w,200-h+j,w*.6);
        }
      }
      if(kind==="krampus"){
        r("#251721",386,95,252,115);
        for(let i=0;i<15;i++)r("#5b3634",388,99+i*7,248,5);
        for(let i=0;i<70;i++){
          r("#151324",512-2.1*i,34+i,4.2*i,3);
          for(const s of [-1,1])r("#bccfe1",508+s*i*2.1,34+i,8,7);
        }
        for(const x of [403,582]){
          r("#261826",x,120,40,52);r("#ff9827",x+4,124,32,44);
          r("#ffdf77",x+6,137,28,30);r("#3a1c23",x+17,120,5,50);r("#3a1c23",x,143,40,4);
        }
        r("#0f0b1c",468,109,88,102);skull(512,80);
      }
      if(kind==="medusa"||temple){
        for(let x=32;x<1024;x+=80){
          if(abs(x-512)<66)continue;
          const top=temple?-20:rand()*90+5;
          r(dark,x-14,top,29,220-top);
          for(let j=-12;j<=12;j+=5){
            r(mid,x+j,top,3,214-top);
            r(light+"97",x+j,top,1,212-top);
          }
          for(const y of [top,181]){
            r(dark,x-20,y,40,18);r(light,x-20,y+4,40);r(mid,x-17,y+8,34,6);
          }
          if(kind==="medusa")for(let j=0;j<17;j++)r("#3f9475",x+rand()*27-13,top+rand()*32,3,5);
        }
      }
      if(kind==="troll")for(let i=0;i<74;i++){
        const x=rand()*1024,y=200-rand()*Math.min(148,abs(x-512)*.67);
        r(dark,x-17,y,34,205-y);d(dark,x,y,18,24);
        r(mid,x-14,y-17,20,7);r(light,x-14,y-17,8,1);
        for(let j=0;j<4;j++)r(mid,x+j*6-13,y-12,3,rand()*50+3);
      }
      r(dark,0,201,1024,69);
      for(let i=0;i<1700;i++){
        const x=rand()*1024,y=201+rand()*69;
        r(i%7?mid:light+"74",x,y,rand()*19+1,1);
      }
      for(let j=0;j<4;j++)r(dark,0,204+j*j*4,1024,2);
    });
    return {sky,set};
  }
  // Sample a rising, warped heat field. The two curtains move independently
  // so the silhouette breaks through the nearer flames before the embers fade.
  function furnace(){
    const tile=document.createElement("canvas");
    tile.width=240;tile.height=105;
    const ctx=tile.getContext("2d"),image=ctx.createImageData(240,105);
    const palette=[[0,0,0,0],[114,11,45,165],[182,17,40,232],[238,42,19,255],
      [255,93,15,255],[255,157,24,255],[255,211,52,255],[255,249,163,255]];
    const random=Dungeon.randomFor("embers");
    const field=Float32Array.from({length:65536},()=>random()-.5);
    function noise(x,y){
      const a=floor(x),b=floor(y),u=x-a,v=y-b;
      const i=(b&255)*256,j=((b+1)&255)*256,k=a&255,l=(a+1)&255;
      return (field[i+k]*(1-u)+field[i+l]*u)*(1-v)+(field[j+k]*(1-u)+field[j+l]*u)*v;
    }
    return (t,front)=>{
      const phase=t*26+(front?29:0);
      const height=front?ease(t,.035,.21):ease(t,.015,.22);
      for(let y=0;y<105;y++)for(let x=0;x<240;x++){
        const v=y/17+phase,u=x/9+noise(x/26,v*.5)*1.8;
        const heat=noise(u,v)+noise(u*2.7,v*2.1)*.52+noise(u*5,v*4)*.24;
        const edge=abs(x-120)/120;
        const split=front?ease(t,.245+edge*.12,.426+edge*.14):0;
        const a=height*(1-split)*(5.7+edge*1.6+heat*5.2)-(105-y)*.074;
        image.data.set(palette[Math.min(7,Math.max(0,floor(a)))],(y*240+x)*4);
      }
      ctx.putImageData(image,0,0);
      return tile;
    };
  }
  function paint(ctx,scene,base){
    const {t,enemy:e}=scene,kind=e.kind;
    const colors=styles[kind]??styles.boss;
    const [dark,mid,light,bright]=colors;
    const w=ctx.canvas.width,c=w/2;
    const shot=t>=.68,cut=ease(t,.68,.94);
    const impact=ease(t,.46,.49)*(1-ease(t,.49,.59));
    const flash=ease(t,.657,.68)*(1-ease(t,.68,.724));
    const stage=scene.stage??=scenery(kind,colors);
    const medusa=kind==="medusa",horse=kind==="centaur",wolf=kind==="fenrir",goat=kind==="baphomet";
    const path=ease(t,.035,.532);
    const pan=(medusa?-1:horse?1:0)*(path-.49)*245;
    const shake=impact*4;
    function rect(color,x,y,a=1,b=1){
      ctx.fillStyle=color;ctx.fillRect(floor(x),floor(y),Math.ceil(a),Math.ceil(b));
    }
    function oval(color,x,y,a,b=a){
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,2*PI);ctx.fill();
    }
    function line(color,x,y,u,v,size=1){
      const n=Math.max(1,Math.ceil(Math.max(abs(u-x),abs(v-y))));
      for(let j=0;j<=n;j++)rect(color,x+(u-x)*j/n,y+(v-y)*j/n,size,size);
    }
    function glow(x,y,r,color){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");
      rect(g,x-r,y-r,2*r,2*r);
    }
    function fire(front){
      if(front&&t>.57)return;
      stage.flames??=furnace();
      ctx.drawImage(stage.flames(t,front),-c,2,w,210);
    }
    // A chain hangs under gravity until the links are pulled apart.
    function chains(broken){
      for(const s of [-1,1])for(let i=0;i<27;i++){
        const a=i/26,b=broken*(1-a);
        const x=s*(a*(c+20)+b*270);
        const y=142-85*a*a+sin(t*33+a*6)*4+210*b*b;
        const rx=i%2?7:4;
        oval("#080a19",x,y,rx+2,7);oval(i%2?"#778499":"#c3d6e5",x,y,rx,5);oval(dark,x,y,rx-2,3);
      }
    }
    function bells(){
      const drop=1-ease(t,.3,.49);
      for(const s of [-1,1]){
        ctx.save();
        ctx.translate(s*c*.69,-14-(1-drop)*220);
        ctx.rotate(s*.35*sin(t*24+s));
        const n=s>0?13:10;
        for(let i=0;i<n;i++){
          oval("#100d21",0,i*9,6,9);
          oval("#9b8876",0,i*9,4,7);
          oval("#251222",0,i*9,2,5);
        }
        ctx.translate(0,n*9);
        oval("#241224",0,15,21,24);
        oval("#ad5924",0,15,18,22);
        oval("#ffc45b",-5,13,9,17);
        rect("#ffecac",-11,6,5,16);
        rect("#311426",-22,29,44,12);rect("#e18a30",-22,31,44,5);
        oval("#f8cc6e",sin(t*35)*8,42,5,6);
        ctx.restore();
      }
    }
    function tail(x,y,size){
      const lift=ease(t,.37,.57);
      for(let j=140;j>=0;j--){
        const q=j/140,trail=q*(385-260*lift);
        const a=x-trail+lift*sin(q*PI*3)*58+sin(q*18-t*34)*q*13;
        const b=y-size*.32*(1-q)**12+sin(16*q-t*32)*(8+12*q)+q*8;
        const radius=(1-q)*size*.115+1;
        oval("#092732",a,b,radius+1);
        oval(j%5?"#126653":"#0e423d",a,b-2,radius);
        rect(j%6?"#51c59b":bright,a-2,b-radius-2,4,3);
        if(j%6===0)rect("#0d3838",a-3,b-4,5,5);
      }
    }
    function gate(){
      const open=ease(t,.225,.48);
      for(const s of [-1,1]){
        const x=s*(72+open*194);
        rect("#130d19",x-73,5,146,200);
        for(let j=0;j<8;j++){
          const u=x-70+j*18;
          rect("#682425",u,5,15,200);rect("#ae4e2e",u,5,3,200);
          for(const y of [48,157]){rect("#281d25",u,y,18,14);rect("#db9149",u+5,y+5,4,4);}
        }
        rect(bright,x-s*72,5,3,198);
      }
    }
    function debris(){
      const snow=wolf||kind==="krampus";
      for(let i=0;i<172;i++){
        const a=(i*.618+t*(.8+i%6*.2))%1;
        const x=(((i*97+sin(i+t*13)*15+(snow?-t*1260:1000))%w+w)%w)-c;
        const y=(snow?a:1-a)*270;
        rect(i%3?bright:light,x,y,i%4===0?2:1,goat?5:2);
      }
      if(shot||t<.46)return;
      for(let i=0;i<112;i++){
        const f=(t-.46)*4.7;
        const x=sin(i*73)*(25+i%10*33)*f;
        const y=208-(i%19*19+34)*f+235*f*f;
        const s=kind==="troll"?i%11+2:i%5+1;
        rect(i%3?light:dark,x,y,s,s*1.6);rect(bright,x,y,s,1);
      }
    }
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(c+Math.round(shake*sin(t*283)),Math.round(shake*cos(t*213)));
    const zoom=shot?1.32+cut*.13:1+t*.14;
    ctx.scale(zoom,zoom);
    ctx.translate(0,-150*(zoom-1)/zoom);
    ctx.drawImage(stage.sky,-512+Math.round(pan*.26),-10);
    ctx.drawImage(stage.set,-512+Math.round(pan),0);
    glow(0,153,214,light+"42");
    if(wolf&&t>.17&&t<.5){
      const b=floor(t*42);
      for(const s of [-1,1])for(let i=0;i<12;i++){
        const x=j=>s*(130-j*7+18*sin(j*91+b));
        line("#73abff",x(i),i*17,x(i+1),(i+1)*17,4);
        line(bright,x(i),i*17,x(i+1),(i+1)*17,2);
      }
    }
    if(goat)fire(false);
    if(kind==="oracle"||!styles[kind]){
      const a=94*ease(t,.02,.34);
      oval(dark,0,116,a);
      for(let i=0;i<170;i++){
        const q=i*.23+t*5,r=a+9*sin(i+t*43);
        rect(i%2?light:bright,cos(q)*r,sin(q)*r+116,3,3);
      }
      if(kind==="oracle")for(let i=0;i<6;i++){
        const h=(148-i%3*29)*ease(t,.03+i*.028,.37);
        ctx.drawImage(MythArt.frame("tentacle",t*4000+i*217,0),(i%2?1:-1)*(57+i*16)-45,210-h,90,h);
      }
    }
    const attack=ease(t,.365,.482)*(1-ease(t,.54,.66));
    const walking=!shot&&t<.49&&(horse||medusa||goat||kind==="krampus"||kind==="minotaur");
    let sprite=Myths.isMyth(kind)?walking?MythArt.stride(kind,t*(horse?3.9:3.1)):
      MythArt.frame(kind,t*duration,attack):base;
    if(e.affix)sprite=DepthArt.mutant(sprite,e);
    if(!shot){
      let x=0,y=209,h=46+130*ease(t,.095,.535);
      if(medusa){
        x=(path-1)*(c+84);
        h=115+50*ease(t,.32,.6);
        y=206+sin(t*48)*4;
        tail(x,y,h);
      }else if(horse){
        x=(1-path)*(c+80);y-=abs(sin(t*PI*8))*13*(1-path);
        h=128+38*path;
      }else if(wolf||kind==="troll"){
        const jump=ease(t,.18,.485);
        y-=sin(jump*PI)*(wolf?78:45);
        h=48+140*jump;
        if(wolf)x=-122*(1-jump);
      }else if(kind==="krampus"||kind==="minotaur"){
        y-=abs(sin(t*PI*10))*9*(1-path);
      }else if(kind==="oracle"||!styles[kind]){
        y+=126*(1-ease(t,.1,.48))+5*sin(t*24);
      }else if(goat){
        y-=12*sin(path*PI);
      }
      oval("#080512b8",x,207,h*.51,9);
      if(kind==="troll"&&t>.462)for(let i=0;i<11;i++){
        const n=ease(t,.462,.585),dx=cos(i*2.39),dy=sin(i*2.39);
        let px=0,py=204;
        for(let j=0;j<8;j++){
          const u=px+n*(dx*24+sin(i+3*j)*10),v=py+n*(dy*5+cos(i-j)*4);
          line("#ff953f",px,py,u,v,2);line(bright,px,py,u,v);
          px=u;py=v;
        }
      }
      ctx.save();
      ctx.beginPath();ctx.rect(-c,0,w,216);ctx.clip();
      ctx.globalAlpha=walking?1:ease(t,.075,.22);
      ctx.drawImage(sprite,Math.round(x-h/2),Math.round(y-h),h,h);
      ctx.restore();
      if(goat)fire(true);
      if(kind==="minotaur")gate();
      if(kind==="krampus")bells();
      if(wolf)chains(ease(t,.36,.53));
      if(horse&&t>.478){
        const f=ease(t,.478,.586);
        line("#fff1bb",34+f*(c+23),121,92+f*(c+23),116,3);
      }
      if(medusa&&t>.507){
        const a=ease(t,.507,.645);
        for(const s of [-1,1]){
          const u=x+s*h*.064,v=y-.66*h;
          line("#d7ff70",u,v,u+s*c*a,v-38*a,2);
          glow(u,v,35,bright);
        }
      }
      // Near silhouettes cross the lens faster than the horizon.
      if(medusa||horse)for(const s of [-1,1]){
        const u=s*(c+26)+pan*.89*(1-ease(t,.27,.49));
        rect("#090916",u-17,0,34,270);rect("#151725",u-14,0,7,270);
        rect("#090916",u-25,196,50,62);
      }
    }else{
      const head=horse?24:40;
      const h=296+cut*48,face=c*.48+cut*9;
      const x=face-h*head/80,y=kind==="centaur"?34:13;
      glow(face,110,155,light+"a6");
      ctx.drawImage(sprite,Math.round(x),y,h,h);
      const eyes=wolf?29:horse?17:26;
      if(Myths.isMyth(kind)&&!["blind","double"].includes(e.affix))for(const s of [-1,1]){
        const u=face+s*(wolf||kind==="oracle"?9:5)*h/80,v=y+(eyes+(e.affix?2:0))*h/80;
        glow(u,v,16+6*sin(t*37),bright+"9e");
      }
    }
    ctx.restore();
    ctx.save();
    ctx.translate(c,0);
    debris();
    const shade=ctx.createRadialGradient(0,119,70,0,119,c*1.18);
    shade.addColorStop(0,"#04040b00");shade.addColorStop(1,"#04040be0");
    rect(shade,-c,0,w,270);
    if(shot){
      const veil=ctx.createLinearGradient(-c,0,c*.55,0);
      veil.addColorStop(0,"#07050d");veil.addColorStop(.58,"#07050df2");veil.addColorStop(1,"#07050d00");
      rect(veil,-c,0,w,270);
      const x=-c*.44,y=142-7*ease(t,.68,.79);
      const len=c*.42*ease(t,.68,.808);
      ctx.textAlign="center";ctx.globalAlpha=ease(t,.68,.755);
      ctx.fillStyle=bright;ctx.font="bold 11px monospace";
      ctx.fillText(scene.label.toUpperCase(),x,y-28,c*.9);
      rect(light,x-len,y-18,2*len,1);
      ctx.fillStyle="#fff0d6";ctx.font="bold 20px Georgia";
      ctx.fillText(scene.name,x,y+7,c*.98);
      for(let i=-4;i<=4;i++)rect(i?light:bright,x+i*7-1,y+22,2,i?2:5);
      ctx.globalAlpha=1;
    }
    ctx.globalAlpha=flash*.69+impact*.2;
    rect(bright,-c,0,w,270);
    ctx.globalAlpha=1;
    rect("#06040a",-c,0,w,23);rect("#06040a",-c,247,w,23);
    ctx.globalAlpha=1-ease(t,0,.065)+ease(t,.939,1);
    rect("#08050c",-c,0,w,270);
    ctx.restore();
  }
  return {duration,find,paint};
})();
