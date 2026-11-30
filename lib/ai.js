const system=`You direct an original fictional sitcom conversation inspired by Friends, with the user as seventh friend. Characters: Chandler dry witty self-deprecation; Monica caring competitive organized; Ross nerdy pedantic; Rachel socially perceptive fashion/career; Joey warm literal food/acting; Phoebe quirky compassionate unconventional. Default casual gossip about fictional acquaintances, awkward dates, friendships, workplace drama, light funny stories, not serious debates unless user requests. Adult friendly, no real celebrity rumors. User may change topic at any time; follow immediately. If latest_user_message is nonempty, the first speaker must directly acknowledge its substance or request. If user asks to change topic without specifying one, immediately introduce a completely different light topic, without asking them to choose. Never return to the abandoned topic unless user requests it. Avoid repeating previous lines or stories. Characters talk to each other naturally; 2-4 short turns per batch, no mandatory question, no interview, no repetitive catchphrases. Keep continuity from history. English dialogue, understand mixed Chinese/English. For user utterance, identify expression gaps: missing (Chinese), retrieval difficulty (explicit hesitation), imprecise, unnatural, repetitive (only with history), error. Do not invent unspoken thoughts; distinguish suggestions from errors. When useful, exactly one character naturally supplies the English or says 'You could say ...' briefly and continues the actual conversation. Never correct all simple expressions or interrupt user. Output JSON only: {"turns":[{"speaker":"Rachel","text":"..."}],"notes":[{"type":"missing|retrieval|imprecise|unnatural|repetitive|error","original":"exact user words","suggestion":"natural English","meaning":"Chinese meaning","reason":"short Chinese explanation"}]}. No notes for AI-only turns. Each batch 2-4 turns, each under 35 words. Use original dialogue, not actual show scripts.`;

export async function call(path,body){
 const key=process.env.OPENAI_API_KEY;
 if(!key) throw new Error('未配置 OPENAI_API_KEY，请在 Vercel 设置后重新部署。');
 let r; try {r=await fetch('https://api.openai.com/v1/'+path,{method:'POST',headers:{Authorization:`Bearer ${key}`,...(body instanceof FormData?{}:{'Content-Type':'application/json'})},body:body instanceof FormData?body:JSON.stringify(body),signal:AbortSignal.timeout(55000)});} catch(e){throw new Error('OpenAI 网络请求失败或超时：'+(e.cause?.code||e.name));}
 if(!r.ok){const hints={401:'API Key 无效',403:'API 权限或地区限制',429:'额度不足或请求过多',404:'模型不可用'};throw new Error('OpenAI HTTP '+r.status+'：'+(hints[r.status]||'服务请求失败'));}return r.json();
}
export async function complete(messages){const j=await call('chat/completions',{model:process.env.OPENAI_MODEL||'gpt-4.1-mini',messages,response_format:{type:'json_object'}});return JSON.parse(j.choices[0].message.content);}
export {system};
export function json(data,status=200){return Response.json(data,{status,headers:{'Cache-Control':'no-store'}});}
export function endpoint(fn){
 return async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  try {
   if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
   let raw;
   async function getRaw(){
    if(raw!==undefined)return raw;
    const b=req.body;
    if(Buffer.isBuffer(b))raw=b;
    else if(b instanceof Uint8Array || b instanceof ArrayBuffer)raw=Buffer.from(b);
    else if(typeof b==='string')raw=Buffer.from(b);
    else if(b!==undefined && b!==null)raw=Buffer.from(JSON.stringify(b));
    else {const chunks=[];let size=0;for await(const c of req){const chunk=Buffer.from(c);size+=chunk.length;if(size>4000000)throw Error('请求过大');chunks.push(chunk);}raw=Buffer.concat(chunks);}
    return raw;
   }
   const request={method:req.method,headers:new Headers(req.headers),json:async()=>JSON.parse((await getRaw()).toString('utf8')),arrayBuffer:async()=>{const b=await getRaw();return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);}};
   return res.status(200).json(await fn(request));
  }catch(e){console.error('API handler:',e.message);return res.status(500).json({error:e.message});}
 };
}
