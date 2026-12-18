const g=require('./game.js');
let bad=0;
for(const lv of g.LEVELS){
  const r=g.run(lv,lv.solP,lv.spellP);
  const m=g.parseMap(lv.map);
  const flag = r.result!=='win'?'  <<<<<< '+r.result:'';
  if(flag||process.argv[2]==lv.n){bad+=!!flag;console.log(lv.n,lv.title,'par',lv.par,flag);console.log(lv.map.join('\n'))}
  else console.log(lv.n,lv.title,'par',lv.par,'size',m.w+'x'+m.h,'gems',m.gems.length);
}
console.log('bad',bad);
