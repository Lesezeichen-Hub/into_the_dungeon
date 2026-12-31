// Original 40-pixel relics. The same artwork is used on the belt and in the player's hand.
window.weaponArt = function weaponArt(art, noise, icons) {
  "use strict";
  const dark = "#180f20", bone = "#ffedbb", rust = "#944432", brass = "#dda045";
  const steel = "#96afb8", shade = "#41405b", gold = "#ffdf57", white = "#fffce7";
  const blood = "#ff225b", ice = "#61eaff", violet = "#bb79ff";
  function disc(r, color, x, y, radius) {
    for (let i = -radius; i <= radius; i++) {
      const w = Math.round(Math.sqrt(radius * radius - i * i));
      r(color, x - w, y + i, 2 * w + 1, 1);
    }
  }
  function eye(r, x, y, color) {
    disc(r, dark, x, y, 7);
    disc(r, bone, x, y, 6);
    disc(r, color, x, y, 5);
    r(dark, x - 1, y - 4, 3, 9);
    r(white, x - 3, y - 3, 3, 2);
  }
  icons.organ = art(40,40,(r,p) => {
    p(dark, [[1,10],[28,4],[39,15],[36,25],[28,28],[32,39],[23,39],[16,28],[5,26]]);
    for (let i=0; i<4; i++) {
      const x = 2+i*7, y = 11-i*2;
      r(rust,x,y,7,14); r(brass,x+1,y,4,13); r(bone,x+1,y,1,11);
      r(dark,x-1,y-2,9,5); r(gold,x,y-1,7,1);
      p(bone,[[x+1,y-2],[x,y-8],[x+3,y-6],[x+6,y-8],[x+5,y-2]]);
    }
    p(shade,[[5,22],[34,14],[37,21],[26,27],[32,37],[24,37],[16,26],[6,25]]);
    p(brass,[[5,22],[34,14],[34,17],[6,25]]);
    for(let i=0; i<5; i++) r(bone,10+i*4,24-i,2,4);
    disc(r,dark,29,21,4); disc(r,blood,29,21,2);
  });
  icons.hook = art(40,40,(r,p) => {
    for (let i=0; i<4; i++) {
      const x = 7+i*4, y = 32-i*4;
      r(dark,x-2,y-2,9,8); r(steel,x-1,y-1,7,6); r(shade,x,y,6,5); r(dark,x+1,y,4,3);
    }
    p(dark,[[14,20],[23,17],[31,13],[27,8],[21,12],[25,1],[35,4],[39,11],[35,20],[22,27],[14,26]]);
    p(steel,[[17,22],[29,17],[33,12],[27,6],[24,9],[26,3],[34,6],[37,12],[33,19],[20,25]]);
    p(white,[[18,22],[31,17],[36,10],[34,17],[29,20]]);
    p(blood,[[21,10],[26,6],[24,15]]);
    r(rust,13,18,8,7);r(brass,14,19,6,2);
  });
  icons.maw = art(40,40,(r,p) => {
    p(dark,[[2,22],[10,10],[23,7],[37,1],[32,12],[39,17],[31,21],[34,35],[21,39],[13,28],[3,29],[12,21]]);
    p(rust,[[4,20],[13,10],[23,10],[35,4],[28,15],[36,17],[29,20],[32,34],[24,37],[16,25],[6,28],[15,20]]);
    p("#f26930",[[4,20],[15,11],[27,10],[22,14],[25,18],[15,17]]);
    p(bone,[[21,10],[29,7],[33,0],[32,9],[26,13]]);
    p(dark,[[14,13],[23,12],[20,17]]);
    r(gold,16,13,4,2);
    for(let i=0;i<4;i++) p(bone,[[6+i*3,19],[9+i*3,18],[8+i*3,23]]);
    for(let i=0;i<3;i++) r(brass,21+i,26+i*4,9,2);
    r(gold,2,23,10,2);r(white,1,23,6,1);
  });
  icons.storm = art(40,40,(r,p) => {
    p(dark,[[12,3],[9,17],[22,23],[30,35],[24,39],[10,23],[4,20]]);
    for(let i=0;i<6;i++) {
      const x=12+i*3,y=14+i*4;
      r(shade,x-4,y,10,6); r(bone,x-3,y,6,3);r(steel,x-1,y+3,4,2);
      p(bone,[[x-3,y],[x-8,y+5],[x,y+3]]);
    }
    for (const x of [6,25]) {
      r(brass,x-2,8,5,11);disc(r,dark,x,7,5);disc(r,violet,x,7,4);disc(r,white,x,6,2);
    }
    p(ice,[[6,7],[17,0],[15,7],[26,6],[11,14],[15,8]]);
    r(white,9,6,13,1);
  });
  icons.chalice = art(40,40,(r,p) => {
    p(dark,[[2,6],[38,6],[31,20],[24,24],[24,30],[33,36],[32,39],[8,39],[7,36],[16,30],[16,24],[8,20]]);
    p(brass,[[4,8],[35,8],[29,19],[22,23],[22,32],[31,37],[9,37],[18,32],[18,23],[10,19]]);
    p(rust,[[22,10],[32,10],[27,18],[21,21],[20,33],[16,34],[18,29]]);
    r(gold,3,7,34,3);r(dark,6,6,28,2);r(blood,8,5,23,3);
    for(const x of [8,13,27]) r(blood,x,7,2,6+x%5);
    disc(r,dark,20,16,5);disc(r,blood,20,16,4);r(white,18,14,2,2);
    r(gold,15,24,10,3);r(gold,10,35,19,2);
    p(blood,[[17,3],[20,0],[22,4],[20,6]]);
  });
  icons.bell = art(40,40,(r,p) => {
    disc(r,brass,20,7,6);disc(r,dark,20,7,3);
    disc(r,rust,20,33,5);disc(r,gold,19,33,3);
    p(dark,[[1,33],[6,26],[9,13],[16,8],[24,8],[31,13],[34,26],[39,33]]);
    p(brass,[[4,31],[8,25],[11,14],[17,10],[23,10],[29,14],[32,25],[36,31]]);
    p(rust,[[21,10],[28,15],[32,25],[34,30],[22,30]]);
    p(gold,[[10,25],[13,15],[18,11],[15,25]]);
    r(dark,6,26,28,2);r(gold,4,29,32,2);
    disc(r,dark,20,18,5);r(dark,17,21,6,4);r(gold,17,17,2,2);r(gold,21,17,2,2);
  });
  icons.eye = art(40,40,(r,p) => {
    for(let i=0;i<9;i++) {
      const angle=i*Math.PI*2/9;
      p(steel,[[14,15],[20+19*Math.cos(angle),19+18*Math.sin(angle)],[25,23]]);
    }
    disc(r,dark,20,19,13);disc(r,"#235786",20,19,12);disc(r,ice,19,17,10);
    p(white,[[9,18],[16,10],[25,12],[31,18],[19,24]]);
    eye(r,20,17,ice);
    r(ice,14,26,2,9);r(white,24,27,2,6);r(white,11,11,3,3);
  });
  icons.wheel = art(40,40,(r,p) => {
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      p(i%2 ? bone : steel, [[20,20],[20+20*Math.cos(a),20+20*Math.sin(a)],
        [20+14*Math.cos(a+.65),20+14*Math.sin(a+.65)]]);
    }
    disc(r,dark,20,20,13);disc(r,rust,20,20,11);disc(r,dark,20,20,8);
    for(let i=0;i<8;i++)r(gold,Math.round(19+10*Math.cos(i*Math.PI/4)),Math.round(19+10*Math.sin(i*Math.PI/4)),2,2);
    eye(r,20,20,blood);
  });
  icons.hand = art(40,40,(r,p) => {
    const fingers = [[7,9],[13,4],[19,1],[25,5],[32,15]];
    for (const [x,y] of fingers) {
      r(dark,x-1,y-1,7,26-y); r(brass,x,y,5,25-y);
      r(bone,x,y,3,21-y);r(white,x,y,2,4);r(rust,x,y+6,5,1);
    }
    p(brass,[[7,18],[30,15],[30,23],[37,16],[36,24],[27,33],[27,39],[12,39],[12,32],[7,26]]);
    p(bone,[[8,18],[28,16],[28,24],[35,19],[27,30],[14,31],[8,25]]);
    r(gold,10,32,19,5);r(rust,10,35,19,2);r(blood,17,32,5,5);
    eye(r,20,23,gold);
  });

  const clamp = value => Math.max(0, Math.min(1, value));
  const pulse = t => Math.sin(Math.PI * clamp(t));
  const tau = Math.PI * 2;
  function line(ctx, color, width, points) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(Math.round(x),Math.round(y));
    ctx.stroke();
  }
  function ring(ctx, color, x, y, radius, height, thickness) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.ellipse(x,y,radius,height,0,0,tau);
    ctx.stroke();
  }
  function spark(ctx, color, x, y, size) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x-size),Math.floor(y-1),size*2,2);
    ctx.fillRect(Math.floor(x-1),Math.floor(y-size),2,size*2);
  }
  function burst(ctx,x,y,t,color,count=30) {
    if (t <= 0 || t >= 1) return;
    for (let i=0;i<count;i++) {
      const angle = i*2.4, speed = 16 + 62 * noise(i,9);
      const px = x+Math.cos(angle)*speed*t, py = y+Math.sin(angle)*speed*t+34*t*t;
      const size = Math.ceil(5*(1-t));
      if (i%7===0) spark(ctx, white, px, py, size);
      else {
        ctx.fillStyle = i%3 ? color : white;
        ctx.fillRect(Math.floor(px),Math.floor(py),size,size);
      }
    }
  }

  function held(ctx,kind,bob,now,t,forged) {
    const relic = window.Dungeon.weapons[kind].relic;
    const swing = pulse(t), recoil = pulse(t*1.6);
    let x = relic ? 377 : 374;
    let y = 273 + bob * 1.7 + Math.sin(now/380)*1.5;
    let angle = relic ? -.12 : -.27, size = 127;
    switch (kind) {
      case "sword": x -= swing*134; y -= swing*23; angle -= swing*1.02; break;
      case "axe": x -= swing*160; y -= pulse(t*2.5)*55; angle += pulse(t*3)*.65-swing*1.13; break;
      case "spear": x -= swing*45; y -= swing*16; angle -= swing*.98; size = 150+swing*24; break;
      case "organ": angle -= recoil*.28; x += recoil*25; y += Math.sin(t*37)*recoil*8; break;
      case "hook": x -= swing*16; y += swing*16; break;
      case "maw": x -= swing*24; y += Math.sin(t*50)*swing*4; angle -= swing*.19; break;
      case "storm": y -= swing*28; x -= swing*26; angle += Math.sin(55*t)*swing*.08; break;
      case "chalice": x -= swing*68; y -= swing*47; angle += swing*.24; break;
      case "bell": angle += Math.sin(t*18)*swing*.84; y -= swing*24; break;
      case "eye": y -= swing*38; size += swing*13; x -= swing*30; break;
      case "wheel": y += pulse(t)*178; angle += swing*2; break;
      case "hand": y += swing*175; break;
    }
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.rotate(angle);
    const offset = relic ? -size*.48 : -27;
    if ((kind !== "hook" || !t)&&!(forged&&kind==="axe"&&t)) {
      ctx.drawImage(icons[kind], offset, -size, size, size);
      if(forged){
        const tint=Forge.recipes[kind].color;
        for(let i=0;i<12;i++){
          const phase=(now/1150+noise(i,9))%1;
          ctx.globalAlpha=Math.sin(phase*Math.PI);
          spark(ctx,tint,offset+size*(.15+.7*noise(i,17)),-size*(.25+.75*phase),i%4?2:4);
        }
        ctx.globalAlpha=1;
      }
    }
    if (!relic || !["wheel","eye","hand","bell"].includes(kind)) {
      ctx.fillStyle = "#2b1923";
      ctx.fillRect(-18,-28,39,96);
      for (let finger=0; finger<3; finger++) {
        ctx.fillStyle = "#995c43";
        ctx.fillRect(-16+finger,-26+finger*7,29,6);
        ctx.fillStyle = "#dda072";
        ctx.fillRect(-16+finger,-26+finger*7,17,2);
      }
      ctx.fillStyle = "#52373a";
      ctx.fillRect(-16,-5,36,68);
      ctx.fillStyle = brass;
      ctx.fillRect(-16,1,36,3);
    }
    ctx.restore();
  }

  function lightning(ctx,from,to,t) {
    const path = [from];
    for(let i=1;i<12;i++){
      const jitter = noise(i, Math.floor(t*27))*30-15;
      path.push([from[0]+(to[0]-from[0])*i/12+jitter,from[1]+(to[1]-from[1])*i/12+jitter]);
    }
    path.push(to);
    line(ctx,"#582ea8",10,path);
    line(ctx,violet,6,path);
    line(ctx,white,2,path);
  }

  function judgment(ctx,t,points) {
    const rise = clamp(t/.36);
    const squash = pulse((t-.35)/.42);
    const fade = clamp((1-t)*4);
    ctx.save();
    ctx.fillStyle = "rgba(25,7,43," + (.57*pulse(t)) + ")";
    const left=240-ctx.canvas.width/2;
    ctx.fillRect(left,0,ctx.canvas.width,270);
    ctx.globalAlpha = fade;
    const y = Math.floor(-102+168*rise+36*squash);
    for(let i=0;i<32;i++) {
      const a = i*tau/32 + t*.55;
      const inner = 66 + 5*Math.sin(t*17);
      const outer = 102 + 50*noise(i,9);
      line(ctx,i%2 ? "#ea9e3b" : bone, i%2 ? 2 : 4,[[240+inner*Math.cos(a),y+inner*Math.sin(a)],
        [240+outer*Math.cos(a),y+outer*Math.sin(a)]]);
    }
    ring(ctx,brass,240,y,80,80,4);
    ring(ctx,white,240,y,73,73,1);
    ctx.save();
    ctx.translate(240,y);
    ctx.rotate(Math.PI);
    ctx.drawImage(icons.hand,-82,-82,164,164);
    ctx.restore();
    if(t>.34) {
      const power = pulse((t-.34)/.66);
      for(const [x,py] of points) {
        const w = Math.ceil(3+power*35);
        ctx.fillStyle = "#ef943788"; ctx.fillRect(x-w,0,2*w,py+58);
        ctx.fillStyle = gold; ctx.fillRect(x-w*.55,0,w*1.1,py+52);
        ctx.fillStyle = white; ctx.fillRect(x-w*.26,0,w*.52,py+49);
        ring(ctx,gold,x,py+48,w*1.7,w*.45,3);
        burst(ctx,x,py,(t-.4)*1.75,gold,48);
      }
      for(let i=0;i<44;i++) spark(ctx,i%3 ? gold : white,left+noise(i,47)*ctx.canvas.width,(noise(i,30)*270+t*115)%270,Math.ceil(power*4));
    }
    ctx.restore();
  }

  function draw(ctx,kind,bob,now,attack,points,forged) {
    const t = attack?.progress ?? 0;
    held(ctx,kind,bob,now,t,forged);
    if (!attack) return;
    const [x,y] = points[0];
    const power = pulse(t);
    const frame = Math.floor(t*30);
    ctx.save();
    switch (kind) {
      case "sword":
      case "axe": {
        const axe = kind === "axe";
        if(axe&&forged){
          const u=Math.sin(t*Math.PI), size=126-88*u;
          ctx.save();
          ctx.translate(374+(x-374)*u+Math.sin(t*tau)*50,219+(y-219)*u-42*u);
          ctx.rotate(t*tau*3);
          ctx.drawImage(icons.axe,-size/2,-size/2,size,size);
          ctx.restore();
        }
        const arc = [];
        const sweep = clamp((t-.08)*2.1);
        for(let i=0; i<=32; i++) {
          const u = sweep - i*.015;
          if(u<0) break;
          arc.push([430-375*u, axe ? 157-64*Math.sin(u*Math.PI) : 204-187*u+24*Math.sin(u*Math.PI)]);
        }
        ctx.globalAlpha = pulse(t*1.16);
        line(ctx,axe ? rust : steel,axe ? 18 : 8,arc);
        line(ctx,axe ? gold : white,axe ? 7 : 3,arc);
        break;
      }
      case "spear": {
        if(forged&&attack.targets.length){
          burst(ctx,x,y,(t-.32)*1.6,"#ff6430",70);
          ring(ctx,gold,x,y,68*power,46*power,3);
        }
        ctx.globalAlpha = power;
        for (const side of [-1,1]) {
          const dx = side * (13+15*power);
          line(ctx,bone,2,[[x+dx,y],[x+dx+77*power,y+93*power]]);
        }
        break;
      }
      case "organ":
        for(let i=0;i<7;i++){
          const flight = (t-i*.068)*2.7;
          if(flight<0 || flight>1) continue;
          const px = 330+(x-330)*flight + Math.sin(i*8)*14;
          const py = 177+(y-177)*flight - pulse(flight)*(16+i*7);
          line(ctx,rust,5,[[px+20,py+12],[px,py]]);
          line(ctx,white,3,[[px+10,py+8],[px,py]]);
          ctx.fillStyle = forged?"#bcff56":bone;
          ctx.fillRect(Math.floor(px)-4,Math.floor(py)-3,9,7);
          spark(ctx,gold,330,177,6+Math.floor(noise(i,frame)*12));
        }
        break;
      case "hook": {
        const pull = Math.min(1,t*3,(1-t)*2);
        const px = 364+(x-364)*pull, py = 235+(y-235)*pull;
        for(let i=0;i<14;i++){
          const u=i/14;
          const sag = Math.sin(Math.PI*u)*20*(1-pull);
          ring(ctx,i%2 ? steel : bone,367+(px-367)*u,245+(py-245)*u+sag,6,i%2 ? 3 : 6,3);
        }
        if(forged)for(const point of points)lightning(ctx,[367,235],point,t);
        ctx.drawImage(icons.hook,px-35,py-18,54,54);
        break;
      }
      case "maw":
        for(let i=0;i<150;i++){
          const u = (t*2.5+noise(i,27))%1;
          const spread = u*power;
          const px = 325+(x-325)*u+(noise(i,3)-.5)*240*spread;
          const py = 215+(y-215)*u-55*spread+(noise(i,5)-.5)*93*spread;
          const size = Math.ceil((4+u*14)*power);
          const palette=forged?["#0c0412","#261133","#091022","#892be0","#db94ff"]:["#aa2134","#ff5034","#ff962c",gold,white];
          ctx.fillStyle = palette[Math.floor(noise(i,frame)*5)];
          ctx.fillRect(Math.floor(px),Math.floor(py),size,size);
        }
        break;
      case "storm": {
        let start = [321,151];
        ctx.globalAlpha=power;
        for (const [i,point] of points.entries()) {
          if(t < i*.12) break;
          lightning(ctx,start,point,t);
          ring(ctx,ice,point[0],point[1],19*power,22*power,2);
          start=point;
        }
        break;
      }
      case "chalice":
        for(let i=0;i<24;i++){
          const u = clamp(t*1.65-noise(i,14)*.65);
          const px = x+(302-x)*u+Math.sin(i*7+u*6)*42*pulse(u);
          const py = y+(159-y)*u-pulse(u)*noise(i,3)*116;
          const size = Math.ceil(6*pulse(u));
          if(!size) continue;
          ctx.fillStyle = blood;
          ctx.fillRect(Math.floor(px),Math.floor(py),size,size*2);
          ctx.fillStyle = bone; ctx.fillRect(Math.floor(px),Math.floor(py),2,3);
        }
        ring(ctx,blood,297,157,49*power,12*power,3);
        break;
      case "bell":
        for(let i=0;i<4;i++){
          const u = clamp(t*1.5-i*.17);
          ctx.globalAlpha = pulse(u);
          ring(ctx,i%2 ? bone : gold,240,153,290*u,123*u,5-u*4);
          ring(ctx,brass,240,153,277*u,114*u,2);
        }
        break;
      case "eye":
        if(forged&&points.length>1){
          const [sx,sy]=points[1];
          line(ctx,"#8c5cfa",power*12,[[323,157],[sx,sy]]);
          line(ctx,white,power*4,[[323,157],[sx,sy]]);
        }
        line(ctx,"#4287ee",power*14,[[331,160],[x,y]]);
        line(ctx,ice,power*6,[[331,160],[x,y]]);
        for(let i=0;i<12;i++){
          const angle=i*tau/12;
          const length=(i%2 ? 45 : 72)*power;
          line(ctx,ice,4,[[x,y],[x+Math.cos(angle)*length,y+Math.sin(angle)*length]]);
          spark(ctx,white,x+Math.cos(angle)*length,y+Math.sin(angle)*length,4);
        }
        break;
      case "wheel": {
        const path = forged?Math.abs(Math.sin(t*Math.PI*1.5)):Math.sin(t*Math.PI);
        const size = 100-(60*path);
        ctx.translate(356+(x-356)*path+Math.sin(t*tau)*45,225+(y-225)*path-19*Math.sin(t*tau));
        ctx.rotate(t*tau*4);
        ctx.drawImage(icons.wheel,-size/2,-size/2,size,size);
        break;
      }
      case "hand":
        judgment(ctx,t,points);
        break;
    }
    ctx.restore();
    if(kind !== "hand" && attack.targets.length) {
      for(const point of points) burst(ctx,point[0],point[1],(t-.38)*1.8,kind === "eye" ? ice : gold);
    }
  }
  return draw;
};
