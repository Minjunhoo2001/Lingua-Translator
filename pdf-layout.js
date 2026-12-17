/* Approximate reading blocks from PDF.js text items, preserving stream order. */
((root)=>{
  function blocks(items,max=1500){
    const lines=[];let line=null;
    function flush(){if(line&&line.text.trim())lines.push(line);line=null;}
    for(const it of items){if(typeof it.str!=='string'||!Array.isArray(it.transform))continue;
      const t=it.transform, x=t[4],y=t[5],h=Math.max(1,Math.abs(it.height||Math.hypot(t[2],t[3])||10)),w=Math.max(0,it.width||0);
      if(!it.str.trim()){if(line&&it.str)line.text+=' ';if(it.hasEOL)flush();continue;}
      if(line&&(Math.abs(y-line.y)>Math.max(h,line.h)*.45||x<line.x-3||x-line.right>Math.max(32,3*h)))flush();
      if(!line){line={text:it.str,x,y,h,right:x+w,rotated:Math.abs(t[1])>Math.abs(t[0])*.2};}
      else{const gap=x-line.right;line.text+=(gap>h*.12&&!/\s$/.test(line.text)&&!/^\s/.test(it.str)?' ':'')+it.str;line.right=Math.max(line.right,x+w);line.h=Math.max(line.h,h);}
      if(it.hasEOL)flush();
    }flush();
    const out=[];let b=null,prev=null;
    function end(){if(b&&b.text.trim())out.push(b);b=null;prev=null;}
    for(const l of lines){let text=l.text.trim();if(!text)continue;
      if(b){const gap=prev.y-l.y,indent=l.x-prev.x,overlap=Math.min(prev.right,l.right)-Math.max(prev.x,l.x),h=Math.max(prev.h,l.h);
        if(gap<-.1||gap>h*2.1||gap<h*.25||overlap<=0||Math.abs(indent)>Math.max(22,h*2.5)||Math.max(prev.h,l.h)/Math.min(prev.h,l.h)>1.25||l.rotated||prev.rotated||b.text.length+text.length+1>max)end();}
      if(!b)b={text,lines:[l]};else{b.text+=' '+text;b.lines.push(l);}prev=l;
    }end();return out;
  }
  function chunks(text,max=1500){const result=[];let s=text.trim();while(s.length>max){let cut=Math.max(s.lastIndexOf('。',max-1),s.lastIndexOf('. ',max-1),s.lastIndexOf(' ',max-1));if(cut<max*.45)cut=max;else cut++;if(/[\uD800-\uDBFF]/.test(s[cut-1]))cut--;result.push(s.slice(0,cut).trim());s=s.slice(cut).trim();}if(s)result.push(s);return result;}
  function bands(rects,height){
    const lineSpans=rects.flatMap(r=>r.lines).map(r=>[Math.max(0,Math.floor(r.y)),Math.min(height,Math.ceil(r.y+r.h))]).sort((a,b)=>a[0]-b[0]);
    const merged=[];for(const s of lineSpans){const p=merged.at(-1);if(p&&s[0]<=p[1])p[1]=Math.max(p[1],s[1]);else merged.push(s.slice());}
    const cuts=new Map();for(const r of rects){if(!r.lines.length)continue;let y=Math.min(height,Math.ceil(Math.max(...r.lines.map(l=>l.y+l.h))));for(const [a,b] of merged)if(a<y&&y<b)y=b;const ids=cuts.get(y)||[];ids.push(r.index);cuts.set(y,ids);}
    if(!cuts.has(height))cuts.set(height,[]);return [...cuts].sort((a,b)=>a[0]-b[0]).map(([end,indices])=>({end,indices}));
  }
  root.PDFLayout={blocks,chunks,bands};if(typeof module!=='undefined')module.exports=root.PDFLayout;
})(globalThis);
