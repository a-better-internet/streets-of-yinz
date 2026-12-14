// bossprobe.js: ST=11,12 node tools/bossprobe.js  (0-based stage indices) cycles each boss through its moves and reports states seen and errors
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:960,height:540}});
const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.log('ERR',e.message,e.stack)});
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(500);
for (const s of (process.env.ST||"6,7,8").split(",").map(Number)) {
  const r=await p.evaluate(async(s)=>{
    const g=Y.game, I=Y.Input; g.warpTo(s, Y.STAGE_LIST()[s].sections.length-1, true);
    const states={}, en={}; let shots=0;
    for(let f=0;f<9000;f++){
      I._key={};
      if(g.state==='play'&&!g.cutscene){ const p=g.player, B=g.boss;
        if(B && B.hp>0){ const dx=B.x-p.x; if(Math.abs(dx)>30) I._key[dx>0?'right':'left']=true; if(Math.abs(B.y-p.y)>4) I._key[B.y>p.y?'down':'up']=true; if(Math.abs(dx)<36&&f%9==0) I._latch.attack=true; if(B.hp<B.maxHp*0.3 && f<6000) B.hp=Math.max(B.hp,B.maxHp*0.3); }
      } else if(g.cutscene && f%20==0) I._latch.attack=true;
      I.update(); g.update();
      if(g.boss){ states[g.boss.state]=(states[g.boss.state]||0)+1; }
      for(const e of g.enemies) if(e!==g.boss) en[e.type]=1;
      if(g.state!=='play'&&g.state!=='cutscene'&&f>200&&!g.cutscene) { states['GAME:'+g.state]=1; }
    }
    return {states:Object.keys(states).join(' '),summons:Object.keys(en).join(' '),bossHp:g.boss&&g.boss.hp, proj:(g.projs||[]).length};
  },s);
  console.log('stage',s+1,JSON.stringify(r));
}
console.log('errors',errs.length);await b.close();})();
