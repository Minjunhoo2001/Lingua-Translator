const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function setup(engine,permission=true,key='mock-key'){
 const requests=[];let db={settings:{quality:engine},cloudCredentials:{[engine]:{key,appid:'123',region:'eastus'}}};
 const ctx=vm.createContext({chrome:{storage:{local:{get:async()=>db}},permissions:{contains:async()=>permission}},fetch:async(url,opts)=>{requests.push({url:String(url),opts});return {ok:true,json:async()=>engine==='google'?{data:{translations:[{translatedText:'A &amp; B'}]}}:engine==='baidu'?{trans_result:[{dst:'译文'}]}:[{translations:[{text:'译文'}]}]};},TextEncoder,DataView,Uint8Array,URLSearchParams,AbortController,Date,Promise,setTimeout,clearTimeout,crypto});
 vm.runInContext('const languageNames={en:"English",zh:"Chinese"};'+fs.readFileSync(path.join(__dirname,'../cloud.js'),'utf8'),ctx);
 return {ctx,requests,run:e=>ctx.cloudTranslate({engine:e||engine,text:'Hello world!',source:'en',target:'zh'})};
}
test('MD5 UTF8 vectors',()=>{const {ctx}=setup('baidu');for(const s of ['', 'abc','中文','a'.repeat(1000)])assert.equal(ctx.md5(s),crypto.createHash('md5').update(s).digest('hex'));});
test('Google official request',async()=>{const h=setup('google');assert.equal(await h.run(),'A & B');assert.match(h.requests[0].url,/translation.googleapis.com/);assert.equal(JSON.parse(h.requests[0].opts.body).target,'zh-CN');});
test('Baidu signature and request',async()=>{const h=setup('baidu');assert.equal(await h.run(),'译文');const p=new URLSearchParams(h.requests[0].opts.body);assert.equal(p.get('sign'),crypto.createHash('md5').update('123'+p.get('q')+p.get('salt')+'mock-key').digest('hex'));assert.equal(p.has('key'),false);});
test('Microsoft official request',async()=>{const h=setup('microsoft');assert.equal(await h.run(),'译文');assert.match(h.requests[0].url,/to=zh-Hans/);assert.equal(h.requests[0].opts.headers['Ocp-Apim-Subscription-Region'],'eastus');});
test('no cloud request without consent, credentials or matching provider',async()=>{for(const h of [setup('google',false),setup('google',true,'')]){await assert.rejects(h.run());assert.equal(h.requests.length,0);}const h=setup('google');await assert.rejects(h.run('baidu'));assert.equal(h.requests.length,0);});
