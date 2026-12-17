/* Lingua: shared on-device translation engine. No network translation fallback. */
(() => {
  const languages = {en:'English 英语',zh:'简体中文','zh-Hant':'繁體中文',ja:'日本語 日语',ko:'한국어 韩语',fr:'Français 法语',de:'Deutsch 德语',es:'Español 西语',it:'Italiano 意语',pt:'Português 葡语',ru:'Русский 俄语',ar:'العربية 阿语',bg:'Bulgarian',bn:'Bengali',cs:'Czech',da:'Danish',el:'Greek',fi:'Finnish',he:'Hebrew',hi:'Hindi',hr:'Croatian',hu:'Hungarian',id:'Indonesian',kn:'Kannada',lt:'Lithuanian',mr:'Marathi',nl:'Dutch',no:'Norwegian',pl:'Polish',ro:'Romanian',sk:'Slovak',sl:'Slovenian',sv:'Swedish',ta:'Tamil',te:'Telugu',th:'Thai',tr:'Turkish',uk:'Ukrainian',vi:'Vietnamese'};
  const defaults={source:'auto',target:'zh',selection:true,history:true,hoverShortcut:'ctrl',hoverDisplay:'inline',quality:'fast',ollamaModel:'qwen3:4b',inputEnabled:true,inputSource:'auto',inputTarget:'en',wordHover:false,wordHoverDelay:1000};
  const MAX=4000;
  function normalize(code='') {const s=String(code).toLowerCase(); if(s==='zh-hant'||/^zh-(tw|hk|mo)$/.test(s))return 'zh-Hant'; const aliases={cht:'zh-Hant',jp:'ja',kor:'ko',fra:'fr',spa:'es',ara:'ar',bul:'bg',dan:'da',heb:'he',lit:'lt',nor:'no',nb:'no',rom:'ro',slo:'sl',swe:'sv',ukr:'uk',vie:'vi'};if(Object.hasOwn(aliases,s))return aliases[s];const base=s.split('-')[0]; return Object.hasOwn(languages,base)?base:null;}
  function detectedCode(result){
    const list=Array.isArray(result?.languages)?[...result.languages].sort((a,b)=>b.percentage-a.percentage):[];
    const top=list[0];return top&&(result.isReliable||top.percentage>=80)?normalize(top.language):null;
  }
  async function detect(text) {
    // Some content-script contexts do not expose i18n. Use the extension worker instead.
    try {if(typeof globalThis.chrome?.i18n?.detectLanguage==='function'){
      const code=detectedCode(await chrome.i18n.detectLanguage(text));if(code)return code;
    }}catch{}
    try {const r=await chrome.runtime.sendMessage({type:'lingua:detect',text:text.slice(0,MAX)});const code=r?.ok&&detectedCode(r.result);if(code)return code;}catch{}
    // Unambiguous writing systems only; do not assume Latin text is English or Han text is Chinese.
    const letters=text.match(/\p{L}/gu)||[];
    const scripts=[['ja',/[\p{Script=Hiragana}\p{Script=Katakana}]/u],['ko',/\p{Script=Hangul}/u],['el',/\p{Script=Greek}/u],['he',/\p{Script=Hebrew}/u],['th',/\p{Script=Thai}/u]];
    for(const [code,re] of scripts){const n=letters.filter(c=>re.test(c)).length;if(n&&n/letters.length>=.3)return code;}
    throw new Error('无法可靠识别原文语言，请在插件中手动选择源语言后重试。');
  }
  function fill(select,auto=false){select.replaceChildren(); if(auto)select.add(new Option('自动识别','auto')); for(const [code,label] of Object.entries(languages))select.add(new Option(label,code));}
  function mergeSettings(saved){const p={...defaults,...saved};p.hoverShortcut=p.hoverShortcut==='off'?'off':'ctrl';p.hoverDisplay=p.hoverDisplay==='popup'?'popup':'inline';p.quality=['fast','precise','google','baidu','microsoft'].includes(p.quality)?p.quality:'fast';p.ollamaModel=typeof p.ollamaModel==='string'&&/^[\w./:-]{1,100}$/.test(p.ollamaModel)?p.ollamaModel:'qwen3:4b';p.inputEnabled=p.inputEnabled!==false;p.inputSource=p.inputSource==='auto'||Object.hasOwn(languages,p.inputSource)?p.inputSource:'auto';p.inputTarget=Object.hasOwn(languages,p.inputTarget)?p.inputTarget:'en';p.wordHover=p.wordHover===true;p.wordHoverDelay=[700,1000,1500,2000].includes(p.wordHoverDelay)?p.wordHoverDelay:1000;return p;}
  async function settings(){return mergeSettings((await chrome.storage.local.get('settings')).settings);}
  async function translate(text,source,target,progress=()=>{},context={}){
    text=text.trim(); if(!text)throw new Error('请输入或选中文字。'); if(text.length>MAX)throw new Error(`每次最多 ${MAX} 个字符，请分段翻译。`);
    if(!Object.hasOwn(languages,target))throw new Error('请选择目标语言。');
    const prefs=await settings();
    if(context.expectedEngine&&prefs.quality!==context.expectedEngine)throw Error('翻译引擎已切换，请重新开启字幕。');
    if(['google','baidu','microsoft'].includes(prefs.quality)){
      const from=source==='auto'?'auto':normalize(source);
      if(!from)throw Error('源语言不受支持，请手动选择。');
      if(from===target)return {original:text,translation:text,source:from,target,same:true};
      progress('正在请求云翻译…');
      const response=await chrome.runtime.sendMessage({type:'lingua:cloud',engine:prefs.quality,text,source:from,target});
      if(!response?.ok)throw Error(response?.error||'云翻译不可用，请检查设置。');
      const detected=normalize(response.source)||from;
      return {original:text,translation:response.translation,source:detected,target,same:detected===target,engine:prefs.quality};
    }
    const from=source==='auto'?await detect(text):normalize(source);
    if(!from)throw new Error('源语言不受支持，请手动选择。');
    if(from===target)return {original:text,translation:text,source:from,target,same:true};
    if(prefs.quality==='precise'){
      if(text.length>1800)throw Error('精准模式每次最多 1800 字符，请分段翻译或切换极速模式。');
      progress('精准模式 · 本地模型正在翻译…');
      const response=await chrome.runtime.sendMessage({type:'lingua:precise',text,source:from,target,context:typeof context.text==='string'?context.text.slice(0,700):''});
      if(!response?.ok)throw new Error(response?.error||'本地模型不可用，请在设置中检查 Ollama 或切回极速模式。');
      return {original:text,translation:response.translation,source:from,target,same:false,engine:'ollama'};
    }
    const heading=context.heading?headingTranslation(text,from,target):null;
    if(heading)return {original:text,translation:heading,source:from,target,same:false,engine:'glossary'};
    if(!globalThis.Translator)throw new Error('当前页面没有本地翻译接口。请用插件弹窗重试，确认 Chrome 版本为 138 或以上。');
    const options={sourceLanguage:from,targetLanguage:target};
    const availability=await Translator.availability(options);
    if(availability==='unavailable')throw new Error('此语言组合或当前浏览器环境不可用。请检查浏览器设置、网络和磁盘空间，或更换语言。');
    let translator; const controller=new AbortController(); const timer=setTimeout(()=>controller.abort(),180000);
    try{
      progress(availability==='available'?'正在翻译…':'正在准备语言包，首次需要联网下载…');
      translator=await Translator.create({...options,signal:controller.signal,monitor(m){m.addEventListener('downloadprogress',e=>progress(`语言包下载 ${Math.round(e.loaded*100)}%`));}});
      progress('正在翻译…');
      const translation=await translator.translate(text,{signal:controller.signal});
      return {original:text,translation,source:from,target,same:false};
    }catch(e){if(e.name==='NotAllowedError')throw new Error('请重新点击翻译；首次下载需要用户主动操作。');if(e.name==='AbortError')throw new Error('翻译或模型下载超时，请检查网络后重试。');throw e;}
    finally{clearTimeout(timer);translator?.destroy();}
  }
  function headingTranslation(text,source,target){if(source!=='en'||target!=='zh')return null;const map={abstract:'摘要',introduction:'引言',methods:'方法',results:'结果',discussion:'讨论',conclusion:'结论',conclusions:'结论',references:'参考文献',keywords:'关键词',acknowledgments:'致谢',acknowledgements:'致谢','materials and methods':'材料与方法','conflict of interest':'利益冲突'};const key=text.trim().toLowerCase();return Object.hasOwn(map,key)?map[key]:null;}
  function isWord(text){return /^[A-Za-z][A-Za-z'’\-]{0,59}$/.test(text.trim());}
  async function saveWord(result,context='',url=''){if(!isWord(result.original)||result.source!=='en'||result.same)throw Error('请选择一个英文单词。');const r=await chrome.runtime.sendMessage({type:'lingua:word-save',entry:{word:result.original.trim(),translation:result.translation,target:result.target,context:context.slice(0,1200),url:url.slice(0,1800)}});if(!r?.ok)throw Error(r?.error||'收藏失败。');return r;}
  function speak(text,lang='en-US'){if(!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)throw Error('当前环境不支持语音播放。');const voices=speechSynthesis.getVoices().filter(v=>v.localService);const voice=voices.find(v=>v.lang.toLowerCase()===lang.toLowerCase());if(!voice)throw Error('未找到对应的本地语音，请在 Windows 语言设置中安装语音包后重试。');const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.voice=voice;u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u);}
  async function save(result){if(result.same)return;try{await chrome.runtime.sendMessage({type:'lingua:save',result});}catch(e){console.warn('Lingua: history not saved',e);}}
  async function copy(text){await navigator.clipboard.writeText(text);}
  globalThis.Lingua={languages:{...languages},defaults,MAX,normalize,detect,fill,mergeSettings,settings,translate,save,copy,headingTranslation,isWord,saveWord,speak};
})();
