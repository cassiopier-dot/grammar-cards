// 두 기기의 기록을 합치는 규칙 (앱과 서버가 똑같이 씀)
// 카드: 마지막으로 푼 시각(t)이 더 늦은 쪽 / 내 카드: 합치고 지운 것 빼기 / 날짜별 기록: 합치기 / 설정: 나중에 바꾼 쪽
function hjMerge(a,b){
  a=a||{};b=b||{};
  const LAD=[1,10,1440,4320,10080,20160,43200],MIN=60000;
  const tOf=x=>x?(x.t||(x.due-LAD[Math.min(6,x.s||0)]*MIN)):0;
  const r=Math.max(a.resetAt||0,b.resetAt||0),o={resetAt:r};
  o.cards={};
  for(const src of [a.cards||{},b.cards||{}])for(const k in src){const x=src[k];if(tOf(x)<=r)continue;if(!o.cards[k]||tOf(x)>tOf(o.cards[k]))o.cards[k]=x}
  const del=new Set([].concat(a.myDel||[],b.myDel||[]));o.myDel=[...del].slice(-300);
  const my={};for(const m of [].concat(a.my||[],b.my||[]))if(m&&m.id&&!del.has(m.id))my[m.id]=m;o.my=Object.values(my);
  const days=(x,y,cap,f)=>{const z={};for(const s of [x||{},y||{}])for(const d in s)z[d]=f(z[d],s[d]);const dn=k=>{const p=k.split("-").map(Number);return p[0]*10000+p[1]*100+p[2]};const ks=Object.keys(z).sort((p,q)=>dn(p)-dn(q));while(ks.length>cap)delete z[ks.shift()];return z};
  o.log=days(a.log,b.log,60,(p,q)=>[...new Set([].concat(p||[],q||[]))]);
  o.cnt=days(a.cnt,b.cnt,60,(p,q)=>{const z=Object.assign({},p||{});for(const dv in q)z[dv]=Math.max(z[dv]||0,q[dv]);return z});
  const ex={};for(const e of [].concat(a.exams||[],b.exams||[]))if(e&&e.at>r)ex[e.at]=e;o.exams=Object.values(ex).sort((p,q)=>p.at-q.at).slice(-30);
  o.known={};for(const s of [a.known||{},b.known||{}])for(const d in s)o.known[d]=[...new Set([].concat(o.known[d]||[],s[d]))];
  const pa=(a.prefAt||0)>=(b.prefAt||0)?a:b;
  o.prefAt=pa.prefAt||0;o.pref=Object.assign({},(pa===a?b:a).pref||{},pa.pref||{});
  return o;
}
globalThis.hjMerge=hjMerge;
