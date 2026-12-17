/* Lingua: explicit input translation. Never submits a form or records draft text. */
(() => {
  let prefs={...Lingua.defaults},ready=false,job=null,notice=null,timer=null,composing=false,triggerHost=null,triggerButton=null,triggerEditor=null;
  Lingua.settings().then(p=>{prefs=p;ready=true;refreshTrigger();}).catch(()=>{});
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.settings){prefs=Lingua.mergeSettings(changes.settings.newValue);ready=true;refreshTrigger();if(job){job.cancelled=true;tell('设置已变化，原文保留。');}}});
  function focused(){let e=document.activeElement;while(e?.shadowRoot?.activeElement)e=e.shadowRoot.activeElement;return e;}
  function editor(){const e=focused();if(!e||e.closest('[data-lingua-overlay],[data-lingua-page-ui],[data-lingua-input-notice],[data-lingua-input-trigger]'))return null;
    if(e.matches('textarea,input')){
      if(e.disabled||e.readOnly||(e.tagName==='INPUT'&&!['text','search'].includes(e.type)))return null;
      // Reject common credentials, identity, payment and verification fields.
      const hints=[e.name,e.id,e.autocomplete,e.getAttribute('aria-label'),e.placeholder,e.inputMode].filter(Boolean).join(' ');
      if(/pass(?:word|code)?|secret|token|api.?key|otp|one.time|verif|security.?code|credit.?card|card.?number|cc-|cvv|cvc|pin\b|username|email|phone|tel\b|numeric|decimal|密码|验证码|银行卡|密钥|账号/i.test(hints))return null;
      if(e.selectionStart===null)return null;
      return {e,kind:'native'};
    }
    if(e.isContentEditable){let root=e;while(root.parentElement?.isContentEditable)root=root.parentElement;
      if(root.getAttribute('aria-readonly')==='true'||root.getAttribute('aria-disabled')==='true'||root.closest('[aria-hidden="true"]'))return null;
      return {e:root,kind:'rich'};
    }return null;
  }
  function hideTrigger(){if(triggerHost){triggerHost.hidden=true;triggerHost.style.display='none';}triggerEditor=null;}
  function refreshTrigger(){
    if(!ready||!prefs.inputEnabled||!document.hasFocus()){hideTrigger();return;}
    const ed=editor();if(!ed){hideTrigger();return;}
    const text=ed.kind==='native'?ed.e.value:ed.e.innerText;
    const r=ed.e.getBoundingClientRect();
    if(!text?.trim()||r.width<1||r.height<1||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth){hideTrigger();return;}
    if(!triggerHost){
      triggerHost=document.createElement('div');triggerHost.setAttribute('data-lingua-input-trigger','');
      triggerHost.style.cssText='all:initial;position:fixed;z-index:2147483646;';
      const shadow=triggerHost.attachShadow({mode:'closed'});triggerButton=document.createElement('button');triggerButton.type='button';
      triggerButton.style.cssText='font:12px/1.3 system-ui,sans-serif;color:#c5ecd5;background:#18211f;border:1px solid #638778;border-radius:6px;padding:5px 9px;cursor:pointer;white-space:nowrap;box-shadow:0 2px 8px #0003;';
      triggerButton.title='翻译选中文字或当前输入框；不会自动发送';
      triggerButton.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();});
      triggerButton.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation();});
      triggerButton.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const current=editor();if(!current||current.e!==triggerEditor?.e){tell('请先点击需要翻译的输入框。');return;}if(composing){tell('请先完成中文输入。');return;}run(current);});
      shadow.append(triggerButton);document.documentElement.append(triggerHost);
    }
    triggerEditor=ed;triggerButton.textContent='译 · '+prefs.inputTarget.toUpperCase();triggerHost.hidden=false;
    // Override page CSS, and explicitly set display because all:initial may override hidden.
    triggerHost.style.display='block';const w=triggerHost.getBoundingClientRect().width;
    triggerHost.style.left=Math.max(4,Math.min(innerWidth-w-4,r.right-w))+'px';
    triggerHost.style.top=Math.max(4,Math.min(innerHeight-30,r.top>=34?r.top-30:r.bottom+4))+'px';
  }
  function scheduleTrigger(){queueMicrotask(refreshTrigger);}
  for(const type of ['focusin','focusout','input','selectionchange'])document.addEventListener(type,scheduleTrigger,true);
  window.addEventListener('focus',scheduleTrigger);window.addEventListener('blur',hideTrigger);
  window.addEventListener('resize',refreshTrigger);window.addEventListener('scroll',refreshTrigger,true);
  function snapshot(ed){const {e,kind}=ed;
    if(kind==='native'){const start=e.selectionStart,end=e.selectionEnd;return {value:e.value,start,end,from:start===end?0:start,to:start===end?e.value.length:end,text:start===end?e.value:e.value.slice(start,end)};}
    const sel=e.ownerDocument.getSelection();if(!sel?.rangeCount)return null;
    const range=sel.getRangeAt(0);if(!e.contains(range.startContainer)||!e.contains(range.endContainer))return null;
    const saved=range.cloneRange();
    // Do not replace formatted messages or embedded widgets wholesale. For rich text,
    // an explicit selection within one text node is safe; plain editors can use all text.
    const hasMarkup=!!e.querySelector(':not(br):not(div):not(p)');
    const simple= !hasMarkup && !e.querySelector('[contenteditable="false"], [role="button"], a, img, input, textarea, [data-mention]');
    if(!range.collapsed){if(range.startContainer!==range.endContainer||range.startContainer.nodeType!==Node.TEXT_NODE)throw Error('富文本请在同一段文字内选中需要翻译的内容。');}
    else {if(!simple)throw Error('此编辑器含格式或附件，请选中需要翻译的文字。');}
    const whole=saved.collapsed;const target=saved.cloneRange();if(whole)target.selectNodeContents(e);
    return {value:e.innerHTML,saved,range:target,text:whole?e.innerText:saved.toString()};
  }
  function stillSame(ed,s){if(!ed.e.isConnected||editor()?.e!==ed.e)return false;const e=ed.e;
    if(ed.kind==='native')return e.value===s.value&&e.selectionStart===s.start&&e.selectionEnd===s.end;
    const sel=e.ownerDocument.getSelection();if(e.innerHTML!==s.value||!sel?.rangeCount)return false;const r=sel.getRangeAt(0),a=s.saved;
    return r.startContainer===a.startContainer&&r.startOffset===a.startOffset&&r.endContainer===a.endContainer&&r.endOffset===a.endOffset;
  }
  function tell(text,error=false,hold=false){clearTimeout(timer);notice?.remove();notice=document.createElement('div');notice.setAttribute('data-lingua-input-notice','');notice.style.cssText='all:initial;position:fixed;bottom:18px;right:18px;z-index:2147483647;pointer-events:none;';const shadow=notice.attachShadow({mode:'closed'});const box=document.createElement('div');box.setAttribute('role','status');box.style.cssText=`font:13px/1.5 system-ui,sans-serif;max-width:min(340px,calc(100vw - 36px));padding:11px 15px;border-radius:9px;background:#18211f;color:${error?'#ffb8af':'#b9e9cd'};border:1px solid #4b6359;box-shadow:0 6px 24px #0004;overflow-wrap:anywhere;`;box.textContent='Lingua · '+text;shadow.append(box);document.documentElement.append(notice);if(!hold)timer=setTimeout(()=>{notice?.remove();notice=null;},4200);}
  function replace(ed,s,text){const e=ed.e;if(ed.kind==='native'){
      const value=s.value.slice(0,s.from)+text+s.value.slice(s.to);
      if(e.maxLength>=0&&value.length>e.maxLength)throw Error('译文超出输入框长度限制，原文已保留。');
      if(e.tagName==='INPUT'&&/[\r\n]/.test(text))throw Error('译文包含多行，请在多行输入框使用。');
      e.setSelectionRange(s.from,s.to);document.execCommand('insertText',false,text);
      if(e.value===value)return;
      if(e.value!==s.value)throw Error('网站修改了输入内容，请检查结果。');
      // Native setter + input event as a fallback for framework-controlled inputs.
      const proto=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto,'value').set.call(e,value);e.setSelectionRange(s.from+text.length,s.from+text.length);e.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertReplacementText',data:text}));
    }else{
      const sel=e.ownerDocument.getSelection();sel.removeAllRanges();sel.addRange(s.range);
      if(!document.execCommand('insertText',false,text)){sel.removeAllRanges();sel.addRange(s.saved);throw Error('此编辑器不支持安全替换，请使用插件弹窗翻译。');}
    }
  }
  async function run(ed){if(job){tell('正在翻译，请稍候，Esc 可取消。',false,true);return;}
    let s;try{s=snapshot(ed);}catch(e){tell(e.message,true);return;}if(!s?.text?.trim()){tell('请先输入需要翻译的文字。');return;}
    const j={cancelled:false};job=j;const source=prefs.inputSource,target=prefs.inputTarget;
    try{tell('正在翻译输入框… Esc 可取消。',false,true);const r=await Lingua.translate(s.text,source,target,msg=>{if(!j.cancelled)tell(msg,false,true);});
      if(j.cancelled)return;if(!stillSame(ed,s)){tell('输入内容或光标已变化，未替换原文。');return;}
      if(r.same){tell('原文已是目标语言，无需替换。');return;}
      if(typeof r.translation!=='string'||!r.translation.trim())throw Error('译文为空，原文已保留。');
      const leading=s.text.match(/^\s*/)[0],trailing=s.text.match(/\s*$/)[0];replace(ed,s,leading+r.translation.trim()+trailing);tell('翻译完成，请确认后自行发送。');
    }catch(e){if(!j.cancelled)tell(e.message||String(e),true);}finally{if(job===j)job=null;}
  }
  window.addEventListener('compositionstart',()=>composing=true,true);window.addEventListener('compositionend',()=>composing=false,true);
  window.addEventListener('blur',(e)=>{if(e.target===window&&job){job.cancelled=true;tell('已取消，原文保留。');}},true);
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&job){job.cancelled=true;tell('已取消，原文保留。');return;}
    if(e.repeat||e.metaKey||!((e.ctrlKey&&e.shiftKey&&!e.altKey&&e.code==='KeyY')||(e.altKey&&!e.ctrlKey&&!e.shiftKey&&e.code==='KeyT')))return;
    if(!ready){tell('插件尚未就绪，请刷新网页后重试。',true);return;}
    if(!prefs.inputEnabled){tell('输入框翻译已关闭，请在插件设置中开启。');return;}
    if(composing||e.isComposing||e.keyCode===229){tell('请先完成中文输入。');return;}
    const ed=editor();if(!ed){tell('请先点击普通文字输入框；敏感字段或不支持的编辑器不会翻译。');return;}e.preventDefault();e.stopImmediatePropagation();run(ed);
  },true);
})();
