(() => {
  "use strict";
  const {directions,at,key,isFloor,distances,bestiary} = Dungeon;
  const {boss,features,items,values,guards,capacity,guardMax,roll,free,inside,plagues} = Chronicle;
  const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const hostile=["confessor","faceless","eater","thief","jaws","digger"];
  function front(p,n=1){
    const [dx,dy]=directions[p.dir];
    return {x:p.x+dx*n,y:p.y+dy*n};
  }
  function facing(l,p,t){
    const [dx,dy]=directions[p.dir], x=t.x-p.x,y=t.y-p.y;
    const d=dx*x+dy*y;
    if(d<=0||Math.abs(x*dy-y*dx)>d*.76)return false;
    for(let i=1;i<d*2;i++)if(!isFloor(l,Math.round(p.x+x*i/(d*2)),Math.round(p.y+y*i/(d*2))))return false;
    return true;
  }
  function create({current,log,sound,damage,strike,healLimit,advanceTurn,startFloor,snapCamera,show,door=()=>{},onLoot=()=>{}}) {
    const divine=()=>current().meta.mode==="divine";
    const has=id=>current().meta.gear.includes(id);
    const skill=i=>current().player.build.skills.includes(i);
    const rand=n=>roll(current().meta,n);
    const nearby=(type)=>{
      const {level:l,player:p}=current();
      return l.props.find(t=>(!type||t.type===type)&&(at(t,p.x,p.y)||distance(t,front(p))===0));
    };
    const blocked=(x,y)=>current().level.props.find(t=>at(t,x,y)&&["door","barricade"].includes(t.type));
    const remove=t=>{
      const a=current().level.props;
      if(a.includes(t))a.splice(a.indexOf(t),1);
    };
    function give(id){
      const {player:p,meta:m}=current();
      onLoot(id);
      const prop={potion:"potions",bomb:"bombs",heart:"hearts"}[id];
      if(prop)p[prop]++;
      else m.bag.push(id);
      return items[id][0];
    }
    function consume(id){
      const {bag}=current().meta;
      if(!divine()&&bag.includes(id))bag.splice(bag.indexOf(id),1);
    }
    function heal(n){
      const {player:p,meta:m,status}=current();
      if(status==="dead")return;
      if(m.law==="Heilverbot")return log("Der Falsche Gott verbietet Heilung.");
      p.health=Math.min(healLimit(),p.health+n);
    }
    function spawn(kind,t){
      const s=current(),{level:l,player:p,meta:m}=s;
      if(!t||distance(t,p)===0||l.enemies.some(e=>e.hp>0&&distance(e,t)===0)||guards(s).some(g=>distance(g,t)===0)){
        const valid=free(l,p,2).filter(v=>!guards(s).some(g=>distance(g,v)===0));
        t=valid[rand(Math.min(valid.length,15))];
      }
      if(!t)return;
      const e={kind,x:t.x,y:t.y,hp:bestiary[kind].hp+(m.mode==="endless"?s.depth*2:0)};
      if(m.mode!=="editor")Depths.mark(s,e,l.enemies.length);
      if(l.enemies.length>=500){
        const index=l.enemies.findIndex(o=>o.hp<=0);
        if(index<0)return;
        l.enemies[index]=e;
      } else l.enemies.push(e);
      return e;
    }
    function wave(){
      const {meta:m}=current();
      for(let i=0;i<2+m.wave;i++)spawn(hostile[rand(hostile.length)]);
      const leader={3:"boss",5:"cathedral",7:"god"}[m.wave];
      if(leader)spawn(leader);
      log("Arena · Welle "+m.wave+"/7");
      sound.play("doom");
    }
    function drill(x,y){
      const l=current().level;
      if(l.upper||!inside(l,x,y)||isFloor(l,x,y)||Dungeon.gap(l,x,y))return false;
      l.grid[y][x]=0;
      l.props=l.props.filter(t=>!at(t,x,y)||!["shift","secret","rubble"].includes(t.type));
      log("Der Stein bricht. Ein neuer Weg!");
      return true;
    }
    function collapse(t){
      const {level:l,player:p}=current();
      if(l.upper||l.architecture==="abyss"||l.stairs?.some(v=>at(v,t.x,t.y)))return;
      if([p,l.start,l.exit,...l.items,...l.traps,...guards(current()),...l.enemies,...l.torches].some(e=>at(e,t.x,t.y)))return;
      if(!isFloor(l,t.x,t.y)){l.grid[t.y][t.x]=0;return;}
      const before=distances(l,p.x,p.y).size;
      l.grid[t.y][t.x]=1;
      if(distances(l,p.x,p.y).size<before-1)l.grid[t.y][t.x]=0;
      else {sound.play("rubble");log(t.type==="shift"?"Die Wände wandern.":"Ein Gewölbe stürzt ein.");}
    }
    function blast(t,electric=false){
      const {level:l,player:p}=current();
      const area=distances(l,t.x,t.y,electric?3:2);
      const hit=o=>area.has(key(o.x,o.y));
      for(const enemy of l.enemies)if(enemy.hp>0&&hit(enemy))strike(enemy,electric?15:18);
      if(hit(p))damage(electric?4:6,electric?"Stromschlag im Wasser!":"Die Druckwelle trifft dich.");
      if(!electric){
        t.type="fire"; t.ttl=4;
        for(const v of l.props)if(hit(v)&&["oil","gas"].includes(v.type)){v.type="fire";v.ttl=4;}
      }else remove(t);
      sound.play(electric?"storm":"bomb");
      Visions.effect(t,"burst");
    }
    function environment(kind,area){
      const {level:l,player:p}=current();
      const bolts=kind==="storm";
      if(!["maw","storm","bomb"].includes(kind))return;
      if(!area){
        area=new Set();
        for(let i=1;i<=(bolts?4:3);i++){
          const t=front(p,i);
          if(!isFloor(l,t.x,t.y))break;
          area.add(key(t.x,t.y));
        }
      }
      for(const t of [...l.props]){
        if(!area.has(key(t.x,t.y)))continue;
        if(t.type==="water"&&bolts)blast(t,true);
        else if(["oil","gas"].includes(t.type)&&!bolts)blast(t);
        else if(kind==="bomb"&&["door","barricade"].includes(t.type))t.type="gate";
      }
    }
    function portal(){
      const s=current(),m=s.meta;
      if(m.secret){
        s.level=m.returnLevel;Object.assign(s.player,m.home);
        delete m.returnLevel;delete m.home;delete m.law;delete m.realm;m.secret=false;m.lure=null;
        for(const g of guards(s))Object.assign(g,{x:s.player.x,y:s.player.y});
        snapCamera();
        log("Wieder im alten Gewölbe.");
      }else{
        m.secret=true;m.returnLevel=s.level;m.home={x:s.player.x,y:s.player.y,dir:s.player.dir};
        startFloor();
      }
    }
    function useSite(type){
      const s=current(),{player:p,meta:m}=s;
      const t=nearby(type);
      if(!t)return false;
      if(type==="trader"){show("trade");return true;}
      if(type==="forge"){show("forge");return true;}
      if(type==="rift"){
        if(m.secret||m.mode==="arena")return false;
        remove(t);portal();return true;
      }
      if(type==="altar"){
        if(p.health<=5&&!divine())return log("Du brauchst mehr als 5 LP.");
        damage(5,"Blutopfer · 5 LP.");
        const gift=["leash","crown","mirror","seal","mail","medallion"][rand(6)];
        log("Der Altar gibt dir "+give(gift)+".");remove(t);
      }else if(type==="gate"){
        if(!m.bag.includes("wood"))return log("Du brauchst Bretter.");
        if(distance(t,p)===0||[...s.level.enemies,...guards(s)].some(e=>e.hp>0&&distance(t,e)===0))return log("Der Durchgang muss frei sein.");
        consume("wood");t.type="barricade";log("Der Weg ist verrammelt.");
      }else if(type==="door"){
        if(!m.bag.includes("key"))return log("Ein Schlüssel fehlt. Bomben öffnen Türen.");
        consume("key");door(t,"swing");t.type="gate";log("Die Tür schwingt auf.");
      }else if(type==="barricade"){door(t,"kick");t.type="gate";give("wood");}
      else if(type==="secret"){
        if(s.level.architecture==="library"){
          door({...t,type:"shelf"},"shelf");
          log("Das Bücherregal gleitet zur Seite.");
        }
        drill(t.x,t.y);
      }
      else if(type==="key"){give("key");remove(t);log("Eisenschlüssel gefunden.");}
      else if(["bones","corpse"].includes(type)){
        remove(t);const gold=2+rand(7)+values(s).luck;
        p.gold+=gold;log("Geborgen · "+gold+" Gold und "+give(["wood","potion","finger"][rand(3)])+".");
      }else return false;
      sound.play(type==="door"?"door":type==="secret"?"rubble":"loot");advanceTurn();return true;
    }
    function companion(g){
      const s=current();
      if(guards(s).length>=capacity(s))return false;
      if(s.player.guard)s.meta.extra.push(g);else s.player.guard=g;
      return true;
    }
    function dismiss(g){
      const {player:p,meta:m}=current();
      if(g===p.guard){
        if(m.extra.length)p.guard=m.extra.shift();else delete p.guard;
      }else m.extra=m.extra.filter(a=>a!==g);
    }
    function use(id){
      const s=current(), {player:p,meta:m}=s;
      if(!m.bag.includes(id))return;
      const slot=items[id][3];
      if(slot){
        if(slot==="charm"&&guards(s).length>1&&!divine())return log("Die Leine hält dein Rudel zusammen.");
        const equipped=has(id);
        m.gear=m.gear.filter(k=>items[k][3]!==slot);
        if(!equipped)m.gear.push(id);
        sound.play("equip");return;
      }
      if(id==="dice"){p.build.attrs=p.build.attrs.map(()=>1+rand(6));log("Neue Grundwerte · "+p.build.attrs.join(" / "));}
      else if(id==="finger"){const t=front(p);if(!drill(t.x,t.y))return log("Blicke auf eine Innenwand.");}
      else if(id==="crown"||id==="mirror"){
        const kind=id==="mirror"?"twin":"swarm";
        if(!companion({kind,x:p.x,y:p.y,hp:bestiary[kind].hp}))return log("Kein Platz im Gefolge.");
      }else if(id==="womb"){
        if(m.egg)return log("Etwas regt sich bereits.");
        m.egg=5;
      }else if(id==="seal"){
        if(m.mode==="editor"&&!m.secret)return log("Deine eigene Karte ist versiegelt.");
        m.seal++;consume(id);startFloor();return;
      }else if(id==="wood"||id==="key")return useSite(id==="wood"?"gate":"door");
      else return;
      consume(id);
      sound.play("bind");advanceTurn();
    }
    function feed(g){
      const t=nearby("corpse");
      if(!t)return log("Du brauchst eine Leiche unter oder vor dir.");
      remove(t);
      if(!g){heal(10);log("Der schwarze Zahn knackt.");}
      else{
        g.feeds=(g.feeds??0)+1;
        g.rank=Math.min(5,(g.rank??0)+1);g.hp=guardMax(g);
        log("Dein Begleiter wächst. Rang "+g.rank);
      }
      sound.play("bite");advanceTurn();
    }
    function death(e,credited=true){
      const s=current(),{player:p,level:l,meta:m}=s;
      if(e.stolen)give(e.stolen);
      p.gold+=e.stolenGold??0;
      if(!["swarm","twin"].includes(e.kind)&&!boss(e.kind)&&!l.props.some(t=>t.type==="corpse"&&distance(t,e)===0)){
        l.props.push({x:e.x,y:e.y,type:"corpse",kind:e.kind});
      }
      l.props.push({x:e.x,y:e.y,type:"blood",ttl:18});
      if(!credited)return;
      m.kills++;
      if(m.kills%10===0){
        spawn("jaws");log("Der Blutgeruch lockt ein Tausendmaul an.");
      }
      if(values(s).set===4)heal(2);
      if(e.kind==="god")delete m.law;
    }
    function clash(attacker,target){
      const s=current();
      const amount=bestiary[attacker.kind].damage+(attacker.victories||0)+(s.meta.mode==="endless"?Math.floor(s.depth/2):0);
      target.hp-=amount;
      if(target.hp<=0){
        death(target,false);
        Depths.promote(attacker,log,sound);
      }
      return amount;
    }
    function trapCheck(){
      const l=current().level;
      for(const t of l.traps){
        if(!t.active)continue;
        const e=l.enemies.find(v=>v.hp>0&&distance(v,t)===0);
        if(e){t.active=false;strike(e,t.damage+4);sound.play("trap");}
      }
    }
    function noise(){
      const {meta:m,player:p}=current();
      m.lure={x:p.x,y:p.y,ttl:7};
      sound.play("bell");log("Der Lärm zieht Gegner zu diesem Feld.");advanceTurn();
    }
    function disaster(){
      const s=current(),{meta:m,player:p,level:l}=s;
      const left=plagues.map((_,i)=>i).filter(i=>!m.curses.includes(i));
      const i=left[rand(left.length)];
      m.curses.push(i);sound.play("doom");
      log("Plage "+m.curses.length+" · "+plagues[i]);
      if(i===0)damage(4,"Blut regnet. −4 LP.");
      if(i===1){
        m.lure={x:p.x,y:p.y,ttl:7};
        log("Der Grabschrei lockt Feinde zu deiner Position.");
      }
      if(i===2){l.torches=[];if(l.theme==="ink")p.light=0;}
      if(i===3){p.potions=Math.floor(p.potions/2);p.gold=Math.floor(p.gold/2);}
      if(i===4)for(const t of l.props.filter(v=>["shift","rubble"].includes(v.type)))collapse(t);
      if(i===5)for(let j=0;j<3;j++)spawn("faceless");
      if(i===6)spawn("god");
    }
    function tick(){
      const s=current(),{level:l,meta:m,player:p,turns}=s;
      Phenomena.tick(s,{spawn,death,log,sound});
      if(turns%2===0){
        if(Dungeon.blade(l,p.x,p.y))damage(4,"Die Pendelklinge trifft dich. −4 LP.");
        for(const e of l.enemies)if(e.hp>0&&Dungeon.blade(l,e.x,e.y))strike(e,6);
      }
      if(has("eye")&&turns%8===0)damage(1,"Das Auge trinkt 1 LP.");
      if(m.clock&&turns%35===0){
        if(m.curses.length===7) damage(10,"Die Welt bricht auseinander. −10 LP.");
        else disaster();
      }
      if(m.egg && !--m.egg){
        const kind=hostile[rand(hostile.length)];
        spawn(kind);log("Aus dem Mutterleib kriecht ein "+bestiary[kind].name+".");
      }
      if(p.gold>=80*(m.theft+1)){
        m.theft++;spawn("thief");log("Ein Sammler hat dein Gold gewittert.");
      }
      if(m.lure&&!--m.lure.ttl)m.lure=null;
      for(const t of [...l.props]){
        if(t.ttl&&!--t.ttl){remove(t);continue;}
        if((t.type==="shift"&&turns%8===0)||(t.type==="rubble"&&isFloor(l,t.x,t.y)&&turns%15===0))collapse(t);
        if(["fire","gas"].includes(t.type)){
          if(distance(t,p)===0&&!(has("mask")&&t.type==="gas"))damage(3,features[t.type]+" · −3 LP.");
          for(const e of [...l.enemies])if(e.hp>0&&distance(t,e)===0&&
            !(t.type==="fire"&&e.strain==="fiend")&&!(t.type==="gas"&&(e.strain==="pest"||e.affix==="rot")))strike(e,5);
        }
      }
      for(const g of guards(s)){
        if(g.kind==="twin"&&!rand(15)){
          dismiss(g);spawn("twin",g);log("Dein Spiegelbild verrät dich!");
        }
      }
      trapCheck();
      const god=l.enemies.some(e=>e.hp>0&&e.kind==="god");
      if(god){
        const law=Math.floor(turns/4)%2?"Heilverbot":"Bluttribut";
        if(law!==m.law)log("Göttliches Gesetz · "+law);
        m.law=law;
        if(law==="Bluttribut")damage(1,"Der Falsche Gott fordert 1 LP.");
      }else delete m.law;
    }
    function finishTurn(){
      const s=current(),{meta:m,level:l}=s;
      trapCheck();
      if(s.status==="playing")Forge.finishTurn(s,strike);
      if(s.status!=="playing"||m.mode!=="arena"||l.enemies.some(e=>e.hp>0))return;
      if(m.wave===7){s.status="won";sound.play("victory");}
      else {m.wave++;heal(10);give("potion");wave();}
    }
    function special(e,paths){
      const s=current(),{level:l,player:p,turns}=s;
      const path=paths.get(key(e.x,e.y));
      if(e.iced){
        if(path<=4&&!--e.iced){
          delete e.iced;
          Visions.effect(e,"thaw");
          log("Das Eis bricht. "+bestiary[e.kind].name+" erwacht.");
          sound.play("eye");
        }
        return true;
      }
      if(Myths.isMyth(e.kind))return Myths.special(s,e,{blocked,log,sound,damage});
      if(!boss(e.kind)&&turns%4===0&&Dungeon.web(l,e.x,e.y))return true;
      if(e.kind==="faceless"&&facing(l,p,e)&&(l.theme!=="ink"||p.light||path===1))return true;
      if(e.kind==="cathedral"){
        if(turns%3===0&&Combat.roomArea(l,e).has(key(p.x,p.y))){
          damage(4,"Die Fleischkathedrale zieht sich zusammen.");Visions.effect(p,"blood");
        }
        return true;
      }
      if(e.kind==="eater"&&path<=4){
        l.torches=l.torches.filter(t=>distance(e,t)>3);
        if(l.theme==="ink"&&p.light&&turns%3===0){p.light=0;log("Der Kerzenfresser verschluckt dein Licht.");}
      }
      if(e.kind==="thief"&&(e.stolen||e.stolenGold)){
        const options=directions.map(([x,y])=>({x:e.x+x,y:e.y+y}))
          .filter(t=>isFloor(l,t.x,t.y)&&!blocked(t.x,t.y)&&distance(p,t)>0&&![...l.enemies,...guards(s)].some(v=>v.hp>0&&distance(v,t)===0))
          .sort((a,b)=>distance(b,p)-distance(a,p));
        if(options[0])Object.assign(e,options[0]);
        return true;
      }
      if(e.kind==="jaws"){
        const meal=l.enemies.find(v=>v.hp>0&&!boss(v.kind)&&distance(v,e)===1);
        if(meal){e.hp+=meal.hp;meal.hp=0;Depths.promote(e,log,sound,true);log("Das Tausendmaul wächst.");return true;}
      }
      if(e.kind==="digger"&&turns%4===0){
        const corpse=l.props.find(t=>t.type==="corpse"&&distance(t,e)<5);
        if(corpse){remove(corpse);spawn(corpse.kind??"skeleton",corpse);sound.play("raise");log("Der Totengräber ruft einen Toten.");return true;}
      }
      return false;
    }
    function onHit(e){
      const s=current(),{meta:m,player:p}=s;
      if(e.kind==="confessor"){
        p.xp=Math.max(0,p.xp-5);
        p.health=Math.min(p.health,healLimit());log("Beichte · bis zu 5 EP verloren.");
      }
      if(e.kind==="thief"){
        const id=m.bag.find(id=>!has(id));
        if(id){consume(id);e.stolen=id;log("Gestohlen · "+items[id][0]);}
        else {e.stolenGold=Math.min(15,p.gold);p.gold-=e.stolenGold;}
      }
    }
    return {nearby,blocked,give,consume,heal,spawn,wave,drill,environment,portal,useSite,
      companion,dismiss,use,feed,death,clash,noise,tick,finishTurn,special,onHit,skill,has,rand,divine};
  }
  window.Expedition={create,front,facing};
})();
