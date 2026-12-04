// 기기 간 자동 동기화: POST /api/sync {code, state} → 서버 기록과 합쳐서 저장하고 합친 결과를 돌려줌
import "./lib/merge.js";
const hjMerge=globalThis.hjMerge;
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{"content-type":"application/json","cache-control":"no-store"}});
export default{
  async fetch(req,env){
    const u=new URL(req.url);
    if(u.pathname==="/api/sync"){
      if(req.method!=="POST")return J({error:"method"},405);
      let body;try{body=await req.json()}catch(e){return J({error:"json"},400)}
      const code=String(body.code||"").toLowerCase();
      if(!/^[a-z0-9-]{12,40}$/.test(code))return J({error:"code"},400);
      const key="s:"+code;
      const old=await env.SYNC.get(key,"json");
      if(body.peek)return J({state:old||null});
      const st=body.state;if(!st||typeof st!=="object")return J({error:"state"},400);
      const merged=hjMerge(old||{},st);merged.at=Date.now();
      const txt=JSON.stringify(merged);if(txt.length>3e6)return J({error:"big"},413);
      await env.SYNC.put(key,txt);
      return J({state:merged});
    }
    return env.ASSETS.fetch(req);
  }
};
