/* Lingua: opt-in subtitles from YouTube's visible CC. No hidden caption endpoints. */
(() => {
  const CLOUD=['google','baidu','microsoft'];
  const POLL=120, STABLE=300, MAX_WAIT=650, GAP=1100, FAST_GAP=350, HOLD=4500, LIMIT=300;
  let session=null,host=null,line=null,busy=false,lastStart=-Infinity,prefs=null,version=0;
  let toolbar=null,control=null,notice=null,sourceSelect=null,targetSelect=null,starting=false,localNote="";
  const videoKey=()=>location.pathname==='/watch'?new URL(location.href).searchParams.get('v'):null;
  const player=()=>document.querySelector('#movie_player');
  function caption(p){
    const windows=[...p.querySelectorAll('.ytp-caption-window-container .caption-window, #ytp-caption-window-container .caption-window')].filter(w=>w.getClientRects().length&&getComputedStyle(w).visibility!=='hidden'&&getComputedStyle(w).display!=='none');
    const segments=windows.length?windows.flatMap(w=>[...w.querySelectorAll('.ytp-caption-segment')]):[...p.querySelectorAll('.ytp-caption-segment')].filter(w=>w.getClientRects().length&&getComputedStyle(w).visibility!=='hidden'&&getComputedStyle(w).display!=='none');
    const text=segments.map(w=>w.textContent.trim()).filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
    const rects=(windows.length?windows:segments).map(w=>w.getBoundingClientRect()).filter(r=>r.width&&r.height);
    return {text,rects};
  }
  function clear(){host?.remove();host=line=null;}
  function show(p,text,rects=[],status=false,original=""){
    if(!host||host.parentElement!==p){clear();host=document.createElement('div');host.setAttribute('data-lingua-youtube','');host.setAttribute('data-lingua-overlay','');host.style.cssText='all:initial!important;position:absolute!important;left:5%!important;width:90%!important;z-index:55!important;pointer-events:none!important;text-align:center!important;display:block!important;';const sh=host.attachShadow({mode:'open'});const style=document.createElement('style');style.textContent=':host{color-scheme:dark}span{display:inline-block;box-sizing:border-box;max-width:100%;padding:.12em .45em;background:rgba(0,0,0,.8);color:#ffe8a3;font:600 var(--lingua-cc-size,20px)/1.35 system-ui,sans-serif;border-radius:3px;white-space:pre-wrap;overflow-wrap:anywhere;text-shadow:0 1px 2px #000;}span.status{font-size:13px;color:#eee;font-weight:400}span.delayed{font-size:calc(var(--lingua-cc-size,20px)*.85);font-weight:500}';line=document.createElement('span');sh.append(style,line);p.append(host);}
    line.className=status?'status':original?'delayed':'';const display=original?'延迟字幕 · '+original+'\n'+text:text;if(line.textContent!==display)line.textContent=display;
    const r=p.getBoundingClientRect();host.style.setProperty('--lingua-cc-size',Math.max(15,Math.min(42,r.height*.042))+'px');
    const h=host.getBoundingClientRect().height;const controls=p.querySelector('.ytp-chrome-bottom');const cr=controls?.getBoundingClientRect();const controlVisible=controls&&getComputedStyle(controls).opacity!=='0'&&!p.classList.contains('ytp-autohide');const floor=controlVisible&&cr?.height?Math.max(0,cr.top-r.top-6):r.height-8;
    let y=Math.max(4,floor-h);if(rects.length){const bottom=Math.max(...rects.map(x=>x.bottom))-r.top,top=Math.min(...rects.map(x=>x.top))-r.top; y=bottom+5+h<=floor?bottom+5:Math.max(4,top-h-5);}
    host.style.setProperty('top',Math.max(4,Math.min(y,r.height-h-4))+'px','important');
  }
  function stop(){version++;session=null;clear();updateToolbar();}
  function status(){return {ok:true,active:!!session,requests:session?.requests||0,note:session?.note||''};}
  function setNote(s,t){s.note=t;updateToolbar();}
  function updateToolbar(){if(!control)return;control.textContent=starting?'正在开启…':session?'Lingua · 双语字幕：开':'Lingua · 双语字幕：关';control.setAttribute('aria-pressed',String(!!session));control.disabled=starting;control.classList.toggle('on',!!session);notice.textContent=localNote||session?.note||'点击开启 · 语言可选';sourceSelect.disabled=targetSelect.disabled=starting||!!session;}
  function ensureToolbar(){
    const p=videoKey()&&player();if(!p){toolbar?.remove();toolbar=control=notice=sourceSelect=targetSelect=null;return;}
    if(toolbar?.parentElement===p){updateToolbar();return;}
    toolbar?.remove();toolbar=document.createElement('div');toolbar.setAttribute('data-lingua-youtube-controls','');toolbar.setAttribute('data-lingua-overlay','');toolbar.style.cssText='all:initial!important;position:absolute!important;top:12px!important;left:12px!important;z-index:65!important;display:block!important;max-width:calc(100% - 24px)!important;';
    const sh=toolbar.attachShadow({mode:'open'}),css=document.createElement('style');css.textContent=':host{color-scheme:dark} .bar{display:flex;flex-wrap:wrap;align-items:center;gap:5px;color:#f0f5f2;font:12px/1.4 system-ui,sans-serif}button,select{font:inherit;border:1px solid #779a88;border-radius:6px;background:#18251f;color:#e4f3e9;padding:6px;cursor:pointer}button{font-weight:650}button.on{background:#a6d8be;color:#14271e}button:disabled,select:disabled{opacity:.65;cursor:default}.note{display:block;width:fit-content;max-width:min(440px,95%);margin-top:4px;padding:3px 6px;border-radius:4px;background:#151b19e8;color:#e6efe9;font:12px/1.4 system-ui,sans-serif;overflow-wrap:anywhere}';
    const bar=document.createElement('div');bar.className='bar';control=document.createElement('button');control.type='button';sourceSelect=document.createElement('select');sourceSelect.setAttribute('aria-label','字幕源语言');targetSelect=document.createElement('select');targetSelect.setAttribute('aria-label','字幕目标语言');Lingua.fill(sourceSelect,true);Lingua.fill(targetSelect);sourceSelect.value=prefs?.source&&prefs.source!=='auto'?prefs.source:'en';targetSelect.value=prefs?.target||'zh';if(session){sourceSelect.value=session.source;targetSelect.value=session.target;}notice=document.createElement('div');notice.className='note';notice.setAttribute('role','status');
    for(const type of ['click','pointerdown','mousedown','dblclick','keydown','keyup'])sh.addEventListener(type,e=>e.stopPropagation());
    control.onclick=async()=>{if(starting)return;localNote='';if(session){stop();return;}starting=true;updateToolbar();try{const key=videoKey();const p0=await Lingua.settings();const engine=p0.quality;if(CLOUD.includes(engine)&&!window.confirm('当前视频的可见字幕将发送到 '+engine+' 翻译服务，可能消耗额度或产生费用（本次最多 300 次请求）。是否开启？'))return;if(videoKey()!==key)throw Error('视频已切换，请重试。');await start({source:sourceSelect.value,target:targetSelect.value,cloudConsent:engine},p0);const cc=player()?.querySelector('.ytp-subtitles-button');if(cc?.getAttribute('aria-pressed')==='false'&&!cc.disabled)cc.click();}catch(e){localNote=e.message||String(e);}finally{starting=false;updateToolbar();}};
    bar.append(control,sourceSelect,targetSelect);sh.append(css,bar,notice);p.append(toolbar);updateToolbar();
  }
  async function start(m,p){const key=videoKey();if(!key||!player())throw Error('请打开普通 YouTube 视频播放页并刷新。');if(!(m.source==='auto'||Object.hasOwn(Lingua.languages,m.source))||!Object.hasOwn(Lingua.languages,m.target))throw Error('请选择有效的字幕语言。');p=p||await Lingua.settings();if(videoKey()!==key)throw Error('视频已切换，请重试。');if(CLOUD.includes(p.quality)&&m.cloudConsent!==p.quality)throw Error('云字幕需要确认当前翻译引擎。');stop();localNote='';prefs=p;session={key,source:m.source,target:m.target,engine:p.quality,requests:0,cache:new Map(),text:'',changed:performance.now(),started:performance.now(),seen:false,failed:null,pendingSince:null,latest:null,epoch:0,emptySince:null,suspended:false,retryAt:0,errorCount:0,inFlight:null,lastError:'',note:'已开启，等待 CC 原字幕…'};if(sourceSelect){sourceSelect.value=m.source;targetSelect.value=m.target;}updateToolbar();return status();}
  // Bounded debounce: rolling auto-captions must not starve translation.
  function resetPlayback(s){s.epoch++;s.text='';s.changed=performance.now();s.pendingSince=null;s.latest=null;s.emptySince=null;s.failed=null;s.lastError='';s.errorCount=0;s.retryAt=0;clear();}
  function render(p,s,c,now){
    if(c.text&&s.cache.has(c.text)){
      const tr=s.cache.get(c.text);if(tr)show(p,tr,c.rects);else clear();return;
    }
    if(s.latest&&now-s.latest.at<=HOLD&&s.latest.translation){
      // If the original CC moved on, explicitly pair the delayed translation
      // with its own source, never pretend it belongs to the current CC.
      show(p,s.latest.translation,c.rects,false,s.latest.text===c.text?'':s.latest.text);return;
    }
    clear();
  }
  function tick(){
    ensureToolbar();const s=session;if(!s)return;
    if(videoKey()!==s.key){stop();return;}
    if(prefs&&prefs.quality!==s.engine){stop();return;}
    const p=player();if(!p){resetPlayback(s);return;}
    const video=p.querySelector('video');
    if(video&&s.video!==video){s.video=video;video.addEventListener('seeking',()=>{if(session===s&&s.video===video)resetPlayback(s);});}
    if(p.classList.contains('ad-showing')||document.visibilityState==='hidden'||video?.seeking){if(!s.suspended)resetPlayback(s);s.suspended=true;return;}
    s.suspended=false;
    const c=caption(p),now=performance.now();
    if(c.text!==s.text){s.text=c.text;s.changed=now;if(c.text&&!s.cache.has(c.text)){s.pendingSince??=now;}else{s.pendingSince=null;}}
    if(!c.text){
      s.pendingSince=null;s.emptySince??=now;
      const cc=p.querySelector('.ytp-subtitles-button');
      if(cc?.getAttribute('aria-pressed')==='false'){if(!s.ccOff)resetPlayback(s);s.ccOff=true;setNote(s,'请先开启视频 CC 原字幕；选择原文语言而非已翻译字幕。');show(p,s.note,[],true);}
      else if(!s.seen&&now-s.started>1800){setNote(s,'请先开启视频 CC 原字幕；选择原文语言而非已翻译字幕。');show(p,s.note,[],true);}
      else if(now-s.emptySince<1500)render(p,s,c,now);else clear();return;
    }
    s.ccOff=false;s.emptySince=null;s.seen=true;
    if(c.text.length>Math.min(Lingua.MAX, s.engine==='precise'?1800:1000)){setNote(s,'当前字幕过长，已跳过。');render(p,s,c,now);return;}
    if(s.cache.has(c.text)){s.pendingSince=null;const tr=s.cache.get(c.text);s.latest={text:c.text,translation:tr,at:now};render(p,s,c,now);if(!s.inFlight)setNote(s,'双语字幕已开启');return;}
    render(p,s,c,now);
    if(s.requests>=LIMIT&&CLOUD.includes(s.engine)){setNote(s,'已达到本次 300 次云请求上限；停止后重新开启可继续。');return;}
    if(now<s.retryAt){setNote(s,s.lastError);return;}
    if(s.failed===c.text){setNote(s,s.lastError);return;}
    if(busy){if(s.inFlight&&s.latest)setNote(s,'正在翻译下一句 · 已显示最近译文');return;}
    s.pendingSince??=now;
    const gap=s.engine==='fast'?FAST_GAP:GAP;
    if((now-s.changed<STABLE&&now-s.pendingSince<MAX_WAIT)||now-lastStart<gap)return;
    const text=c.text,id=version,epoch=s.epoch;busy=true;lastStart=now;s.requests++;s.pendingSince=null;s.inFlight=text;setNote(s,'正在翻译字幕…');
    const current=()=>session===s&&id===version&&epoch===s.epoch&&videoKey()===s.key;
    Lingua.translate(text,s.source,s.target,t=>{if(current())setNote(s,t);},{expectedEngine:s.engine}).then(r=>{
      if(!current())return;
      if(s.cache.size>=250)s.cache.delete(s.cache.keys().next().value);
      const tr=r.same||r.translation.trim()===text?'':r.translation;
      s.cache.set(text,tr);s.latest={text,translation:tr,at:performance.now()};s.errorCount=0;s.failed=null;s.lastError='';
      setNote(s,'双语字幕已开启');
      const p1=player();if(p1&&!p1.classList.contains('ad-showing')&&document.visibilityState!=='hidden'&&!p1.querySelector('video')?.seeking){const c1=caption(p1);if(c1.text||(s.emptySince!==null&&performance.now()-s.emptySince<1500))render(p1,s,c1,performance.now());}
    }).catch(e=>{if(current()){s.failed=text;s.errorCount++;s.retryAt=performance.now()+Math.min(15000,2000*2**Math.min(3,s.errorCount-1));s.lastError='字幕翻译失败：'+(e.message||String(e))+'（将降低请求频率；可关闭后重试）';setNote(s,s.lastError);}}).finally(()=>{busy=false;s.inFlight=null;});
  }
  Lingua.settings().then(p=>{prefs=p;ensureToolbar();}).catch(()=>{});
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.settings){prefs=Lingua.mergeSettings(changes.settings.newValue);if(session&&prefs.quality!==session.engine)stop();}});
  chrome.runtime.onMessage.addListener((m,sender,reply)=>{
    if(sender.id!==chrome.runtime.id)return;
    if(m.type==='lingua:youtube-status'){reply(status());return;}
    if(m.type==='lingua:youtube-stop'){stop();reply(status());return;}
    if(m.type!=='lingua:youtube-start')return;
    start(m).then(reply).catch(e=>reply({ok:false,error:e.message}));return true;
  });
  setInterval(tick,POLL);
  document.addEventListener('yt-navigate-start',stop);
  window.addEventListener('pagehide',stop);
})();
