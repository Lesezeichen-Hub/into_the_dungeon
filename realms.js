// Pixel textures and billboards for the two special realms.
window.createRealms = function createRealms(art, noise) {
  "use strict";
  const black = "#100b14", ash = "#433441", pink = "#ff297a", gold = "#ffe127", ivory = "#fff4ce";
  const deep = "#090e18", slate = "#343e4b", steel = "#748796", bone = "#dce0d4";
  function pixels(canvas) {
    return canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height).data;
  }

  function skull(r, p, x, y, color, eyes) {
    p(black, [[x-9,y-4],[x-6,y-9],[x+5,y-9],[x+10,y-4],[x+8,y+5],[x+5,y+7],[x+5,y+11],[x-5,y+11],[x-5,y+7],[x-9,y+4]]);
    p(color, [[x-8,y-4],[x-5,y-8],[x+5,y-8],[x+8,y-4],[x+7,y+4],[x+4,y+5],[x+4,y+9],[x-4,y+9],[x-4,y+5],[x-8,y+3]]);
    for (const side of [-1, 1]) {
      r(black, x + side * 4 - 2, y - 2, 5, 5);
      r(eyes, x + side * 4 - 1, y, 2, 1);
      r(ash, x + side * 6, y - 6, 1, 2);
    }
    r(black, x, y + 3, 2, 2);
    for (let i = -3; i <= 3; i += 2) r(black, x + i, y + 7, 1, 3);
  }

  const skyline = pixels(art(512, 128, (r, p) => {
    r(gold, 0, 0, 512, 128);
    for (let i = 0; i < 500; i++) {
      const x = Math.floor(noise(i, 2) * 512), y = Math.floor(noise(i, 8) * 125);
      r(i % 3 ? "#ebad21" : ivory, x, y, Math.ceil(noise(i, 3) * 37), 1);
    }
    for (let y = -29; y <= 29; y++) {
      const w = Math.round(Math.sqrt(29 ** 2 - y ** 2));
      r(pink, 288 - w, 46 + y, w * 2, 1);
      r(black, 285 - w, 43 + y, w * 2, 1);
    }
    for (let i = 0; i < 32; i++) {
      const x = Math.floor(noise(i, 7) * 512), y = Math.floor(noise(i, 5) * 50) + 10;
      p(black, [[x-5,y-2],[x,y],[x+6,y-3],[x,y+3]]);
    }
    for (let x = 0; x < 512; x += 8) {
      const y = Math.floor(74 + noise(x, 7) * 32 + Math.sin(x / 20) * 10);
      r(black, x, y, 10, 80);
      const tip=Math.floor(y-8-noise(x,4)*24);
      p(black, [[x-2,y],[x+4,tip],[x+10,y]]);
      if (x % 32 === 0) {
        r(black, x + 3, tip - 17, 2, 19);
        r(black, x - 1, tip - 6, 10, 2);
      }
      r(pink, x + 3, y + 1, 2, 6);
    }
    for (let i = 0; i < 1400; i++) r(black, Math.floor(noise(i, 17)*512), Math.floor(noise(i, 33)*128), 1, 1);
  }));

  function chapel(variant) {
    return pixels(art(64, 64, (r, p) => {
      r(black, 0, 0, 64, 64);
      for (let y = 0; y < 64; y += 6) {
        for (let x = y % 12 ? -8 : 0; x < 64; x += 16) {
          r(noise(x, y) > .6 ? "#51404a" : "#342632", x, y, 15, 5);
          r("#886043", x, y, 11, 1);
        }
      }
      for (const x of [1, 57]) {
        r(black, x, 0, 6, 64); r("#bc8d48", x + 1, 0, 1, 64);
        for (const y of [2, 50, 56]) r(ash, x - 1, y, 8, 3);
      }
      p(black, [[8,55],[8,22],[16,10],[32,0],[48,10],[56,22],[56,55]]);
      p("#b88132", [[11,52],[11,22],[18,12],[32,3],[46,12],[53,22],[53,52]]);
      p(black, [[13,52],[13,22],[20,13],[32,5],[44,13],[51,22],[51,52]]);
      if (variant === 0) {
        p(pink, [[18,11],[46,11],[46,46],[42,40],[38,54],[33,46],[25,57],[24,42],[18,47]]);
        r(gold, 14, 9, 36, 2);
        skull(r,p,32,28,ivory,black);
      } else {
        for (let x = 17; x < 49; x += 11) {
          const y = x === 28 ? 10 : 18;
          p(variant === 1 ? gold : pink, [[x,48],[x,y+9],[x+4,y],[x+8,y+9],[x+8,48]]);
          r(black, x+3, y+5, 2, 44);
          for (let j = 24; j < 46; j += 8) r(black, x, j, 9, 1);
        }
      }
      for (let i = 0; i < 280; i++) r(black, Math.floor(noise(i, 14)*64), Math.floor(noise(i, 51)*64), 1, 2);
      r(black, 0, 56, 64, 6); r(ash, 0, 57, 64, 2);
    }));
  }

  function cavern(variant, ceiling = false) {
    return pixels(art(64, 64, (r,p) => {
      r(deep,0,0,64,64);
      for (let i = 0; i < 34; i++) {
        const x = Math.floor(noise(i,variant)*72)-4;
        const y = Math.floor(noise(i,9)*35)-12;
        const span = 5 + noise(i,6)*12;
        const length = 11 + noise(i,variant+5)*32;
        p(i%3 ? slate : "#1c2430", [[x-span,y],[x+span,y-9],[x+4,y+length-8],[x,y+length]]);
        p(i%2 ? steel : "#59626b", [[x-span,y],[x-2,y+5],[x,y+length]]);
        p(deep, [[x-3,y],[x+2,y+3],[x+1,y+length-7]]);
        r(bone, x-3, y+7, 1, Math.floor(length/5));
      }
      if (!ceiling) {
        for (let x = 0; x < 64; x += 4) {
          const top = 60 - noise(x, variant) * 21;
          p(slate, [[x-5,64],[x,top],[x+6,64]]);
          p(steel, [[x-5,64],[x,top],[x-1,59]]);
        }
        if (variant === 0) {
          for (let i = 0; i < 3; i++) skull(r,p,11+i*20,49+(i%2)*4,steel,deep);
        }
        if (variant === 1) {
          for (const x of [14,46]) {
            r(deep,x-3,0,8,64);
            for (let y = 0; y < 55; y += 7) {
              r(steel,x-2,y,5,6); r(deep,x-1,y+1,3,4); r(bone,x,y+5,1,3);
            }
          }
        }
      }
      for (let i = 0; i < 450; i++) {
        const x = Math.floor(noise(i, 31)*64), y = Math.floor(noise(i,38)*64);
        r(deep,x,y,1,3); r(deep,x+1,y-2,1,2);
      }
    }));
  }

  function paving(cursed, runes = false) {
    return pixels(art(64,64,(r,p) => {
      r(cursed ? black : deep,0,0,64,64);
      for (let i = 0; i < 130; i++) {
        const x = Math.floor(noise(i, 42)*68)-3, y = Math.floor(noise(i,24)*68)-3;
        const size = 2 + Math.floor(noise(i,51)*6);
        p(cursed ? ash : slate, [[x-size,y],[x+1,y-4],[x+size,y-2],[x+size,y+1],[x,y+3]]);
        r(cursed ? "#9a7242" : steel,x-2,y-2,size,1);
      }
      if (runes) {
        for (let i = 0; i < 360; i++) {
          const a = i * Math.PI / 180;
          r("#dfb021", Math.floor(32+Math.cos(a)*25), Math.floor(32+Math.sin(a)*25), 1, 1);
        }
        p(black, [[6,17],[58,17],[32,59]]);
        p(pink, [[10,19],[54,19],[32,55]]);
        p(black, [[15,21],[49,21],[32,50]]);
        r(gold,31,14,2,27); r(gold,25,32,14,2);
      } else if (!cursed) {
        for (let i = 0; i < 35; i++) {
          const x = Math.floor(noise(i, 11)*64), y = Math.floor(noise(i, 13)*64);
          r("#586574",x,y,6,1);
        }
      }
    }));
  }

  function altar(open) {
    return art(64,64,(r,p) => {
      r(black,5,60,54,4); r(ash,10,55,44,5); r(black,14,43,36,13);
      r("#876243",16,45,4,10); r("#876243",44,45,4,10);
      r(pink,24,42,16,15); p(pink,[[24,55],[40,55],[32,61]]);
      r(black,31,46,2,10); r(black,28,52,8,2);
      r(black,7,39,50,6); r(gold,9,40,46,1);
      for (let x of [9,15,46,52]) {
        r(ivory,x,30+x%4,3,10); r(pink,x,27+x%4,3,5); r(gold,x+1,26+x%4,1,5);
      }
      if (open) return;
      for (const side of [-1,1]) {
        const tip = 32 + side * 27;
        p(black, [[32,22],[tip,24],[tip,1],[32+side*16,15],[32,13]]);
        p(gold, [[32+side*9,19],[tip-side*3,20],[tip-side*2,8],[32+side*19,17]]);
      }
      skull(r,p,32,21,ivory,pink);
      r(pink,31,0,2,12); r(pink,27,8,10,2);
    });
  }

  function hoard(open) {
    return art(64,64,(r,p) => {
      p(deep, [[0,63],[10,49],[20,39],[35,33],[58,47],[64,63]]);
      for (let i=0; i<85; i++) {
        const x = Math.floor(noise(i,54)*56)+3;
        const y = 59 - Math.floor(noise(i,45)*(25-Math.abs(x-32)*.7));
        r(i%2 ? steel : slate,x,y,5,3); r(bone,x,y,4,1);
      }
      skull(r,p,17,51,bone,deep);
      skull(r,p,48,49,steel,deep);
      if (open) return;
      p(deep,[[18,36],[23,14],[32,1],[42,14],[46,36],[32,48]]);
      p(steel,[[21,34],[25,15],[32,4],[41,17],[43,34],[32,45]]);
      p(bone,[[23,33],[27,16],[32,6],[32,41]]);
      p(deep,[[25,24],[33,17],[42,24],[33,29]]);
      r("#ffffff",31,20,4,7);
      r(bone,6,18,1,13); r(bone,2,26,9,1);
      r(bone,55,10,1,13); r(bone,51,18,9,1);
    });
  }

  function totem(cursed) {
    return art(40,80,(r,p) => {
      if (cursed) {
        r(black,9,75,25,5); r(black,18,0,5,78); r(black,1,46,38,4);
        r(gold,19,2,1,70); r(gold,3,47,34,1);
        r(pink,23,50,13,19);
        p(pink, [[23,68],[36,68],[32,76],[29,70],[25,74]]);
        r(black,28,52,2,15); r(black,24,62,10,2);
        r(black,8,50,2,10);
        skull(r,p,9,63,ivory,pink);
      } else {
        for (let i = 0; i < 6; i++) {
          const x = 4 + i*6, top = Math.floor(noise(i,16)*32)+21;
          p(deep,[[x-7,79],[x,top],[x+8,79]]);
          p(steel,[[x-6,77],[x,top+3],[x,62]]);
        }
        for (let i = 0; i < 4; i++) {
          const x = 3 + 9*i, y = 26 - (i%2)*12;
          r(bone,x,y,2,32);
          p(slate,[[x-6,y],[x,y-8],[x+7,y],[x+4,y+4],[x-5,y+4]]);
          r(bone,x-4,y-2,10,2);
        }
        skull(r,p,20,65,bone,black);
      }
    });
  }

  const penitent = art(56,70,(r,p) => {
    p(black,[[3,69],[11,29],[23,19],[28,0],[34,20],[46,29],[55,69]]);
    p(pink,[[11,67],[22,31],[31,34],[44,65],[32,59],[29,69],[22,57]]);
    for (let y=31;y<55;y+=4) r(black,20,y,15,2);
    skull(r,p,28,24,ivory,pink);
    r(gold,27,0,2,16);r(gold,22,10,12,2);
    r(black,6,4,3,62);r(black,0,45,16,3);r(gold,7,6,1,54);r(gold,1,46,14,1);
    r(ivory,4,40,7,4);r(ivory,39,41,6,4);
  });
  const lurker = art(64,56,(r,p) => {
    for (const side of [-1,1]) {
      for (let j=0;j<4;j++) {
        const x = 32+side*(21+j*3);
        p(deep,[[32,31],[x,4+j*9],[x,55],[x-side*5,18+j*6],[32,45]]);
        r(steel,x-1,9+j*9,2,11);
      }
    }
    p(slate,[[12,21],[24,9],[39,9],[52,21],[45,45],[31,55],[18,45]]);
    skull(r,p,32,23,bone,ivory);
    p(deep,[[23,30],[42,30],[32,52]]);
    for(let x=25;x<41;x+=4) p(bone,[[x,31],[x+3,31],[x+2,41]]);
  });
  return {
    gallows: { walls: [chapel(0),chapel(1),chapel(2)], sky: skyline, floor: paving(true), runes: paving(true,true),
      sprites: { chest: altar(false), open: altar(true), torch: totem(true), skeleton: penitent } },
    ink: { walls: [cavern(0),cavern(1),cavern(2)], ceiling: cavern(3,true), floor: paving(false),
      sprites: { chest: hoard(false), open: hoard(true), torch: totem(false), slime: lurker } },
  };
};
