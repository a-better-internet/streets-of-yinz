// bot.js <url> <shotPrefix> <seconds>  e.g. node tools/bot.js "file://$PWD/index.html?stage=12&god" /tmp/b12/s 150
// Autoplay bot: drives Y.Input directly, screenshots periodically, reports progress.
const {chromium}=require('playwright');
(async()=>{
  const [url,out,secs]=process.argv.slice(2);
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});
  const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('PAGEERR',e.message,e.stack)});
  await p.goto(url);await p.waitForTimeout(400);
  await p.evaluate(()=>{
    const G=()=>Y.game, I=Y.Input;
    window.botLog=[];
    let lastState='';
    setInterval(()=>{
      const g=G(); I._key={};
      if(g.state==='title'||g.state==='story'||g.state==='continue'||g.state==='ending'||(g.state==='clear'&&g.clearT>220)){ if(Math.random()<0.1) I._latch.start=true; return; }
      if(g.state!=='play') return;
      if(g.cutscene){ if(Math.random()<0.05) I._latch.attack=true; return; }
      const p=g.player;
      if(g.player.state==='held'){ I._latch.attack=true; I._latch.left=Math.random()<0.5; return;}
      // pick up food when low
      const food=g.items.find(i=>i.kind==='food'&&Math.abs(i.x-p.x)<160);
      const live=g.enemies.filter(e=>e.hp>0&&e.state!=='enter'&&e.x>g.camX&&e.x<g.camX+480);
      let tx,ty;
      if(food && (p.hp<70||live.length===0)){ tx=food.x; ty=food.y; if(Math.abs(tx-p.x)<10&&Math.abs(ty-p.y)<6){ I._latch.attack=true; return;} }
      else if(live.length){ live.sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x)); const e=live[0]; const side=Math.sign(p.x-e.x)||1; tx=e.x+side*26; ty=e.y;
        if(Math.abs(p.y-e.y)<6 && Math.abs(Math.abs(p.x-e.x)-24)<12){ p.facing=Math.sign(e.x-p.x)||1; if(Math.random()<0.35) I._latch.attack=true; if(p.sup>=100) I._latch.special=true; return; } }
      else { const prop=g.props.find(q=>q.x>p.x-20&&q.x<g.camX+480); if(prop && Math.abs(prop.x-p.x)<200){ tx=prop.x-22; ty=prop.y; if(Math.abs(tx-p.x)<6&&Math.abs(ty-p.y)<5){ p.facing=1; I._latch.attack=true; return; } } else { tx=p.x+100; ty=225; } }
      if(tx>p.x+3) I._key.right=true; else if(tx<p.x-3) I._key.left=true;
      if(ty>p.y+2) I._key.down=true; else if(ty<p.y-2) I._key.up=true;
    },16);
    // fast-forward: 3 extra sim steps per tick
    setInterval(()=>{ for(let i=0;i<3;i++){ Y.Input.update(); Y.game.update(); } },16);
  });
  const T=+secs||240;
  for(let s=0;s<T;s+=10){
    await p.waitForTimeout(10000);
    const st=await p.evaluate(()=>{const g=Y.game;return {state:g.state,cam:Math.round(g.camX),sec:g.secI,wave:g.waveI,lock:!!g.lock,hp:g.player.hp,lives:g.player.lives,score:g.player.score,pstate:g.player.state,en:g.enemies.map(e=>e.type+':'+e.state+':'+e.hp+'@'+Math.round(e.x)).join(' '),boss:g.boss?g.boss.state+':'+g.boss.hp:null,px:Math.round(g.player.x),py:Math.round(g.player.y),items:g.items.filter(i=>i.x<g.camX+480).map(i=>i.type+'@'+Math.round(i.x)+','+Math.round(i.y)+','+i.z.toFixed(1)).join(' '),props:g.props.filter(q=>q.x<g.camX+480).map(q=>q.type+'@'+q.x).join(' ')}});
    console.log(s+10,JSON.stringify(st));
    await p.screenshot({path:`${out}-${String(s+10).padStart(3,'0')}.png`});
    if(st.state==='ending'||st.state==='gameover'||(process.env.STOPCLEAR&&st.state==='clear')) { await p.waitForTimeout(4000); await p.screenshot({path:`${out}-end.png`}); break; }
  }
  console.log('errors:',errs.length);
  await b.close();})();
