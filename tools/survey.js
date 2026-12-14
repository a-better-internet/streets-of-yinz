// node tools/survey.js <stageIdx 0-based> <x1,x2,...> <prefix> : clean background shots (no HUD/banner/enemies), player parked offscreen
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:480,height:270}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'));await p.waitForTimeout(400);
const [s,xs,pre]=[+process.argv[2],process.argv[3].split(',').map(Number),process.argv[4]];
for(const [i,x] of xs.entries()){
  await p.evaluate(([s,x])=>{const g=Y.game; g.warpTo(s,-1,true); g.camX=x; g.lock={x:x}; g.player.x=x+240; g.player.y=225; g.bannerT=0; g.drawHUD=()=>{}; g.enemies.length=0; g.props.length=0; g.items.length=0; g.player.x=-999; if(!g._u0) g._u0=g.update; g.update=function(){ this.frame=(this.frame||0)+1; }; },[s,x]);
  await p.waitForTimeout(60); await p.screenshot({path:pre+i+'.png'});
}
await b.close();})();
