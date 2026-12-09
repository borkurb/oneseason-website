/* OneSeason owner editor (v3). Only the owner sees the controls. Edits are saved to db content/v2 and published to oneseason.is by Claude on request.
   Data: edits[textKey] = {html, style}; edits[imgKey] = {img}; edits.__look = global photo look. */
(()=>{
const TSEL="h1,h2,h3,h4,p,li,figcaption,.when,.meta span,.link";
const SKIP="form,.editbar,.edpanel,.runes,script,style";
const ALLOWED=/^(BR|EM|STRONG|B|I|SPAN)$/;
const PALETTE=[["White","#ffffff"],["Light","#eceeed"],["Silver","#a2a9a6"],["Gold","#c3a26a"],["Green","#7f9a74"],["Ice blue","#9fc3d6"],["Black","#0d0f0e"]];
const hexA=(h,a)=>{h=(h||"#000000").replace("#","");const n=parseInt(h.length===3?h.split("").map(c=>c+c).join(""):h,16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
const okText=el=>!el.closest(SKIP)&&el.textContent.trim()&&[...el.querySelectorAll("*")].every(c=>ALLOWED.test(c.tagName));
const textNodes=()=>{const out=[];document.querySelectorAll(".view").forEach(v=>{let i=0;v.querySelectorAll(TSEL).forEach(el=>{if(!okText(el))return;el.dataset.ok=v.id+"|"+el.tagName+"|"+(i++);out.push(el);});});return out;};
const imgNodes=()=>{const out=[];document.querySelectorAll(".view").forEach(v=>{let i=0;v.querySelectorAll("img").forEach(el=>{if(el.closest(SKIP))return;el.dataset.oi=v.id+"|IMG|"+(i++);out.push(el);});});return out;};
const clean=html=>{const t=document.createElement("div");t.innerHTML=html;t.querySelectorAll("*").forEach(n=>{if(!ALLOWED.test(n.tagName)){n.replaceWith(document.createTextNode(n.textContent));return;}[...n.attributes].forEach(a=>{if(!(n.tagName==="SPAN"&&a.name==="style"))n.removeAttribute(a.name);});});return t.innerHTML.replace(/&nbsp;/g," ").trim();};
const norm=s=>{s=Object.assign({},s||{});if(s.shadow==="soft")s.shadow=.4;if(s.shadow==="strong")s.shadow=1;if(s.shadow==="none")delete s.shadow;if(s.bold){s.weight=s.weight||600;delete s.bold;}
 if(s.box==="dark"){s.boxColor="#0d0f0e";s.boxAlpha=.62;}if(s.box==="light"){s.boxColor="#eceeed";s.boxAlpha=.14;}delete s.box;return s;};
const textCss=s=>{s=norm(s);const c={textAlign:s.align||"",letterSpacing:s.track?s.track+"em":"",lineHeight:s.lead||"",fontWeight:s.weight||"",fontStyle:s.italic?"italic":"",color:s.color||"",opacity:s.opacity!=null&&s.opacity<1?String(s.opacity):"",textTransform:s.caps?"uppercase":""};
 const sh=[];if(s.shadow)sh.push(`0 2px ${Math.round(6+16*s.shadow)}px rgba(0,0,0,${(.35+.55*s.shadow).toFixed(2)})`);if(s.glow)sh.push(`0 0 ${Math.round(6+26*s.glow)}px ${hexA(s.glowColor||"#c3a26a",(.45+.5*s.glow).toFixed(2))}`);c.textShadow=sh.join(", ");
 if(s.boxAlpha){const p=s.boxPad!=null?s.boxPad:.4;c.background=hexA(s.boxColor||"#0d0f0e",s.boxAlpha);c.padding=p+"em "+(p*1.5)+"em";c.borderRadius=(s.radius||0)+"px";c.width=s.boxW?s.boxW+"px":"fit-content";c.maxWidth=s.boxW?"100%":"";c.boxSizing="border-box";c.marginLeft=s.align==="center"||s.align==="right"?"auto":"";c.marginRight=s.align==="center"?"auto":"";c.backdropFilter=s.blur?`blur(${s.blur}px)`:"";}
 else{c.maxWidth=s.boxW?"100%":"";c.width=s.boxW?s.boxW+"px":"";c.boxSizing=s.boxW?"border-box":"";c.background=c.padding=c.borderRadius=c.marginLeft=c.marginRight=c.backdropFilter="";}return c;};
const setMove=(el,m)=>{m=m||{};if(m.dx||m.dy){el.style.setProperty("--os-dx",(m.dx||0)+"px");el.style.setProperty("--os-dy",(m.dy||0)+"px");el.setAttribute("data-mv","");}else{el.style.removeProperty("--os-dx");el.style.removeProperty("--os-dy");el.removeAttribute("data-mv");}};
const setFs=(el,f)=>{el.style.fontSize="";if(f&&f!==1){el.dataset.fs=f;const b=parseFloat(getComputedStyle(el).fontSize)||16;el.style.fontSize=(Math.round(b*f*10)/10)+"px";}else delete el.dataset.fs;};
addEventListener("resize",()=>document.querySelectorAll("[data-fs]").forEach(el=>setFs(el,+el.dataset.fs)));
const applyText=(el,s)=>{Object.assign(el.style,textCss(s));setMove(el,s);setFs(el,norm(s).size);};
const LOOK0={bright:100,contrast:100,sat:100,gray:0,warm:0};
const filterOf=(look,own)=>{const m=Object.assign({},LOOK0,look||{},own||{});const f=[];if(m.bright!==100)f.push(`brightness(${m.bright}%)`);if(m.contrast!==100)f.push(`contrast(${m.contrast}%)`);if(m.sat!==100)f.push(`saturate(${m.sat}%)`);if(m.gray)f.push(`grayscale(${m.gray}%)`);if(m.warm)f.push(`sepia(${m.warm}%)`);return f.join(" ");};
const imgCss=(o,look)=>{o=o||{};const z=o.zoom&&o.zoom!==1,px=o.posX!=null?o.posX:50,py=o.posY!=null?o.posY:50,w=o.width&&o.width<100;
 return{filter:filterOf(look,o.filter),opacity:o.opacity!=null&&o.opacity<1?String(o.opacity):"",objectPosition:o.posX!=null||o.posY!=null?`${px}% ${py}%`:"",transform:z?`scale(${o.zoom})`:"",transformOrigin:z?`${px}% ${py}%`:"",width:w?o.width+"%":"",marginLeft:w?"auto":"",marginRight:w?"auto":"",borderRadius:o.radius?o.radius+"px":""};};
const cropFig=(el,o)=>{const f=el.parentElement;if(!f||f.tagName!=="FIGURE")return;o=o||{};const t=(o.cropT||0)/100,b=(o.cropB||0)/100;
 if(f.dataset.cropped){f.style.aspectRatio="";f.style.minHeight="";el.style.height="";el.style.objectFit="";delete f.dataset.cropped;}
 if(!t&&!b)return;const r=f.getBoundingClientRect();if(!r.width||!r.height)return;const k=1-t-b;
 f.style.aspectRatio=r.width+" / "+(r.height*k);f.style.minHeight="0";f.style.overflow="hidden";
 el.style.height=(100/k)+"%";el.style.objectFit="cover";el.style.transform=("translateY("+(-t*100)+"%) "+(el.style.transform||"")).trim();f.dataset.cropped="1";};
const applyImg=(el,o,look)=>{Object.assign(el.style,imgCss(o,look));setMove(el,o);cropFig(el,o);if(o&&o.zoom&&o.zoom!==1&&el.parentElement)el.parentElement.style.overflow="hidden";};
let saved={},doc=null;
const applyAll=ed=>{ed=ed||saved;textNodes().forEach(el=>{const e=ed[el.dataset.ok];if(!e)return;if(typeof e.html==="string")el.innerHTML=e.html;applyText(el,e.style);});imgNodes().forEach(el=>{const e=ed[el.dataset.oi];applyImg(el,e&&e.img,ed.__look);});window.drawRunes&&requestAnimationFrame(window.drawRunes);};
window.__osEditor={textNodes,imgNodes,textCss,imgCss,applyAll};
const mvcss=document.createElement("style");mvcss.textContent="@media(min-width:900px){[data-mv]{translate:var(--os-dx,0) var(--os-dy,0)}}";document.head.appendChild(mvcss);
const css=document.createElement("style");css.textContent=`
.editbar{position:fixed;left:16px;bottom:16px;z-index:60;display:flex;gap:8px;flex-wrap:wrap;font:500 14px "Montserrat",system-ui,sans-serif;max-width:calc(100vw - 340px)}
.editbar button{background:#151917;color:#c3a26a;border:1px solid #c3a26a;padding:10px 16px;cursor:pointer;min-height:44px;font:inherit}
.editbar button:disabled{opacity:.4;cursor:default}
.editbar button.primary{background:#c3a26a;color:#0d0f0e}
.editbar span{align-self:center;background:#151917;color:#eceeed;padding:10px 12px;font-size:13px}
.edpanel{position:fixed;top:12px;right:12px;bottom:12px;width:300px;z-index:61;overflow:auto;background:#151917;border:1px solid #c3a26a;color:#eceeed;font:500 12px "Montserrat",system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.6);padding:12px 14px 20px}
.edpanel h5{margin:14px 0 6px;font:600 11px "Montserrat",system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:#c3a26a}
.edpanel .row{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:4px 0}
.edpanel button{background:#0d0f0e;color:#eceeed;border:1px solid #2a302e;min-width:32px;height:30px;padding:0 8px;cursor:pointer;font:inherit}
.edpanel button:hover,.edpanel button.on{border-color:#c3a26a;color:#c3a26a}
.edpanel .sw{width:22px;min-width:22px;height:22px;padding:0;border-radius:50%;border:2px solid #2a302e}
.edpanel .sw.on{border-color:#c3a26a}
.edpanel label.sl{display:grid;grid-template-columns:78px 24px 1fr 24px 40px;gap:6px;align-items:center;margin:3px 0;color:#a2a9a6}
.edpanel input[type=range]{width:100%;accent-color:#c3a26a}
.edpanel button.stp{min-width:24px;width:24px;height:24px;padding:0;font-size:15px;line-height:1}
.edpanel .px{display:flex;align-items:center;gap:6px;margin:6px 0}
.edpanel .px b{font-weight:600;color:#c3a26a;min-width:70px;font-variant-numeric:tabular-nums}
.edpanel .v{text-align:right;color:#eceeed;font-variant-numeric:tabular-nums}
.edpanel .hint{color:#a2a9a6;font-size:11px;line-height:1.4;margin:4px 0}
.edpanel .close{float:right}
body.ed-on [data-ok]{outline:1px dashed rgba(195,162,106,.45);outline-offset:4px;cursor:text}
body.ed-on img[data-oi]{cursor:pointer}
body.ed-on img[data-oi]:hover{outline:2px dashed rgba(195,162,106,.7);outline-offset:-4px}
body.ed-on .ed-sel{outline:2px solid #c3a26a!important}
.osguide{position:fixed;z-index:59;pointer-events:none;background:#e0458b}
.osguide.v{width:1px;top:0;bottom:0}.osguide.h{height:1px;left:0;right:0}
.osguide.c{background:rgba(195,162,106,.55)}
.osgrab{position:absolute;z-index:62;width:26px;height:26px;background:#c3a26a;color:#0d0f0e;font:700 15px system-ui;display:flex;align-items:center;justify-content:center;cursor:move;user-select:none;border-radius:2px;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.osresize{position:absolute;z-index:62;width:18px;height:18px;background:#0d0f0e;border:2px solid #c3a26a;cursor:nwse-resize;border-radius:2px;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.edpanel input[type=color]{width:30px;height:26px;padding:0;border:1px solid #2a302e;background:none;cursor:pointer}
.edpanel .pos{color:#eceeed;font-variant-numeric:tabular-nums}
@media(max-width:700px){.edpanel{top:auto;left:8px;right:8px;width:auto;height:46vh}.editbar{max-width:calc(100vw - 32px)}}
`;document.head.appendChild(css);
(async()=>{try{
 const db=window.claude?await window.claude.use?.("db"):null;if(!db){saved=window.__OS_EDITS||{};applyAll();return;}doc=db.doc("content/v2");
 const snap=await doc.get();saved=(snap&&snap.exists&&snap.data()&&snap.data().edits)||{};applyAll();
 const user=await window.claude?.use?.("user");const can=user?await user.canEdit():false;if(!can)return;
 const bar=document.createElement("div");bar.className="editbar";document.body.appendChild(bar);
 const panel=document.createElement("div");panel.className="edpanel";panel.hidden=true;document.body.appendChild(panel);
 let draft=null,before=null,sel=null,kind=null,range=null;
 const msg=t=>{let s=bar.querySelector("span");if(!s){s=document.createElement("span");bar.appendChild(s);}s.textContent=t;};
 const idle=()=>{bar.innerHTML="";const b=document.createElement("button");b.textContent="Edit page";b.onclick=start;bar.appendChild(b);const n=Object.keys(saved).length;if(n){const s=document.createElement("span");s.textContent=n+" change"+(n>1?"s":"")+" saved. Ask Claude to publish.";bar.appendChild(s);}};
 const ent=k=>draft[k]||(draft[k]={});
 let hist=[],lastPush=0;
 const push=quiet=>{if(!draft)return;const now=Date.now();if(quiet&&now-lastPush<900){lastPush=now;return;}lastPush=now;const snap=JSON.stringify(draft);if(hist[hist.length-1]!==snap){hist.push(snap);if(hist.length>150)hist.shift();}updUndo();};
 const updUndo=()=>{const u=bar.querySelector(".undo");if(u)u.disabled=!hist.length;};
 const undo=()=>{if(!hist.length)return;let snap=hist.pop();if(snap===JSON.stringify(draft)&&hist.length)snap=hist.pop();draft=JSON.parse(snap);
  textNodes().forEach(el=>{const k=el.dataset.ok,e=draft[k];el.innerHTML=e&&typeof e.html==="string"?e.html:(k in before?before[k]:el.innerHTML);applyText(el,e&&e.style);});
  imgNodes().forEach(el=>{const e=draft[el.dataset.oi];applyImg(el,e&&e.img,draft.__look);});
  if(sel){kind==="text"?drawText():drawImg();placeGrab();}updUndo();lastPush=0;};
 const grab=document.createElement("div");grab.className="osgrab";grab.textContent="✥";grab.title="Drag to move. Arrow keys nudge (hold Shift for 10 px).";grab.hidden=true;document.body.appendChild(grab);
 const rsz=document.createElement("div");rsz.className="osresize";rsz.title="Drag to make the box bigger or smaller. The text scales with it.";rsz.hidden=true;document.body.appendChild(rsz);
 rsz.addEventListener("pointerdown",e=>{if(!sel)return;e.preventDefault();push();rsz.setPointerCapture(e.pointerId);const sx=e.clientX,W0=sel.getBoundingClientRect().width;
  if(kind==="text"){const st=ent(sel.dataset.ok).style||(ent(sel.dataset.ok).style={});const f0=st.size||1;
   const move=ev=>{const w=Math.max(60,W0+ev.clientX-sx);st.boxW=Math.round(w);st.size=Math.round(f0*w/W0*100)/100;reapply();placeGrab();drawGuides(false);};
   const up=()=>{rsz.removeEventListener("pointermove",move);rsz.removeEventListener("pointerup",up);clearGuides();drawText();placeGrab();};rsz.addEventListener("pointermove",move);rsz.addEventListener("pointerup",up);}
  else{const o=ent(sel.dataset.oi).img||(ent(sel.dataset.oi).img={});const p0=o.width||100;
   const move=ev=>{const w=Math.max(40,W0+ev.clientX-sx);o.width=Math.max(20,Math.min(100,Math.round(p0*w/W0)));reapply();placeGrab();};
   const up=()=>{rsz.removeEventListener("pointermove",move);rsz.removeEventListener("pointerup",up);drawImg();placeGrab();};rsz.addEventListener("pointermove",move);rsz.addEventListener("pointerup",up);}});
 let guides=[],showCentre=true;
 const clearGuides=()=>{guides.forEach(g=>g.remove());guides=[];};
 const line=(dir,pos,cls)=>{const g=document.createElement("div");g.className="osguide "+dir+(cls?" "+cls:"");if(dir==="v")g.style.left=Math.round(pos)+"px";else g.style.top=Math.round(pos)+"px";document.body.appendChild(g);guides.push(g);};
 const mv=()=>kind==="text"?ent(sel.dataset.ok).style||(ent(sel.dataset.ok).style={}):(ent(sel.dataset.oi).img||(ent(sel.dataset.oi).img={}));
 const reapply=()=>{if(kind==="text")applyText(sel,ent(sel.dataset.ok).style);else applyImg(sel,ent(sel.dataset.oi).img,draft.__look);};
 const others=()=>[...document.querySelectorAll(".view.on [data-ok],.view.on img[data-oi]")].filter(n=>n!==sel&&!sel.contains(n)&&!n.contains(sel)).map(n=>n.getBoundingClientRect()).filter(r=>r.width&&r.height&&r.bottom>0&&r.top<innerHeight);
 const drawGuides=snap=>{clearGuides();if(!sel)return{x:0,y:0};const r=sel.getBoundingClientRect();const W=document.documentElement.clientWidth;const T=snap?6:2;
  const xs=[[r.left,"l"],[r.left+r.width/2,"c"],[r.right,"r"]],ys=[[r.top,"t"],[r.top+r.height/2,"m"],[r.bottom,"b"]];let bx=null,by=null;
  const tx=[[W/2,"page"]],ty=[];others().forEach(o=>{tx.push([o.left],[o.left+o.width/2],[o.right]);ty.push([o.top],[o.top+o.height/2],[o.bottom]);});
  xs.forEach(([x])=>tx.forEach(([t,c])=>{const d=t-x;if(Math.abs(d)<=T&&(bx==null||Math.abs(d)<Math.abs(bx.d)))bx={d,t,c};}));
  ys.forEach(([y])=>ty.forEach(([t])=>{const d=t-y;if(Math.abs(d)<=T&&(by==null||Math.abs(d)<Math.abs(by.d)))by={d,t};}));
  if(showCentre)line("v",W/2,"c");if(bx)line("v",bx.t);if(by)line("h",by.t);return{x:snap&&bx?bx.d:0,y:snap&&by?by.d:0};};
 const placeGrab=()=>{if(!sel||!document.body.classList.contains("ed-on")){grab.hidden=true;rsz.hidden=true;return;}const r=sel.getBoundingClientRect();grab.style.left=(scrollX+r.left-30)+"px";grab.style.top=(scrollY+r.top-2)+"px";grab.hidden=false;rsz.style.left=(scrollX+r.right-9)+"px";rsz.style.top=(scrollY+r.bottom-9)+"px";rsz.hidden=false;const p=panel.querySelector(".pos");if(p){const m=mv();p.textContent="Moved: "+(m.dx||0)+" px across, "+(m.dy||0)+" px down";}};
 const nudge=(dx,dy)=>{push(true);const m=mv();m.dx=Math.round((m.dx||0)+dx);m.dy=Math.round((m.dy||0)+dy);reapply();placeGrab();drawGuides(false);clearTimeout(nudge.t);nudge.t=setTimeout(clearGuides,1200);};
 grab.addEventListener("pointerdown",e=>{if(!sel)return;e.preventDefault();push();grab.setPointerCapture(e.pointerId);const m=mv();const sx=e.clientX,sy=e.clientY,ox=m.dx||0,oy=m.dy||0;
  const move=ev=>{m.dx=Math.round(ox+ev.clientX-sx);m.dy=Math.round(oy+ev.clientY-sy);reapply();const s2=drawGuides(true);if(s2.x||s2.y){m.dx+=Math.round(s2.x);m.dy+=Math.round(s2.y);reapply();}placeGrab();};
  const up=()=>{grab.removeEventListener("pointermove",move);grab.removeEventListener("pointerup",up);clearGuides();placeGrab();};grab.addEventListener("pointermove",move);grab.addEventListener("pointerup",up);});
 window.addEventListener("scroll",()=>{if(sel)placeGrab();},{passive:true});window.addEventListener("resize",()=>{if(sel)placeGrab();});
 const h=t=>{const e=document.createElement("h5");e.textContent=t;panel.appendChild(e);};
 const row=()=>{const r=document.createElement("div");r.className="row";panel.appendChild(r);return r;};
 const hint=t=>{const p=document.createElement("p");p.className="hint";p.textContent=t;panel.appendChild(p);};
 const btn=(r,label,title,on,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.title=title;if(on)b.classList.add("on");b.onmousedown=e=>e.preventDefault();b.onclick=e=>{if(label!=="✕ Close")push();fn(e);};r.appendChild(b);return b;};
 const slider=(label,min,max,step,val,unit,fn)=>{const l=document.createElement("label");l.className="sl";const t=document.createElement("span");t.textContent=label;const i=document.createElement("input");i.type="range";i.min=min;i.max=max;i.step=step;i.value=val;const v=document.createElement("span");v.className="v";const dec=step<1?(step<.1?2:1):0;const show=()=>v.textContent=(+i.value).toFixed(dec)+(unit||"");show();i.oninput=()=>{show();fn(+i.value);};i.addEventListener("pointerdown",()=>push());i.addEventListener("keydown",()=>push(true));
  const st=(d,e)=>{push(true);const n=Math.min(max,Math.max(min,+(+i.value+d*step*(e&&e.shiftKey?5:1)).toFixed(4)));i.value=n;show();fn(n);};
  const m=document.createElement("button");m.type="button";m.className="stp";m.textContent="−";m.title="Smaller step (Shift = 5 steps)";m.onmousedown=e=>e.preventDefault();m.onclick=e=>st(-1,e);
  const p=document.createElement("button");p.type="button";p.className="stp";p.textContent="+";p.title="Bigger step (Shift = 5 steps)";p.onmousedown=e=>e.preventDefault();p.onclick=e=>st(1,e);
  l.append(t,m,i,p,v);panel.appendChild(l);return i;};
 const swatches=(r,cur,fn,none)=>{if(none)btn(r,"–","No colour",!cur,()=>fn(""));PALETTE.forEach(([n,c])=>{const b=btn(r,"",n,cur===c,()=>fn(c));b.classList.add("sw");b.style.background=c;});const ci=document.createElement("input");ci.type="color";ci.title="Any colour";ci.value=/^#[0-9a-f]{6}$/i.test(cur||"")?cur:"#c3a26a";ci.onchange=()=>{push();fn(ci.value);};r.appendChild(ci);};
 const wrapSel=st=>{if(!range||!sel||kind!=="text")return;const s=window.getSelection();s.removeAllRanges();s.addRange(range);if(s.isCollapsed||!sel.contains(range.commonAncestorContainer))return;
  st=Object.assign({},st);const px=st._px;delete st._px;
  let anc=range.commonAncestorContainer;if(anc.nodeType===3)anc=anc.parentElement;
  if(anc&&anc!==sel&&anc.tagName==="SPAN"&&sel.contains(anc)&&range.toString()===anc.textContent){Object.assign(anc.style,st);if(px){const pp=parseFloat(getComputedStyle(anc.parentElement).fontSize)||16;anc.style.fontSize=(Math.round(px/pp*1000)/1000)+"em";}
   const nr=document.createRange();nr.selectNodeContents(anc);s.removeAllRanges();s.addRange(nr);range=nr.cloneRange();ent(sel.dataset.ok).html=clean(sel.innerHTML);placeGrab();return;}
  const frag=range.extractContents();const span=document.createElement("span");Object.assign(span.style,st);span.appendChild(frag);range.insertNode(span);if(px){const pp=parseFloat(getComputedStyle(span.parentElement).fontSize)||16;span.style.fontSize=(Math.round(px/pp*1000)/1000)+"em";}
  span.querySelectorAll("span").forEach(inner=>{Object.keys(st).concat(px?["fontSize"]:[]).forEach(k=>inner.style[k]="");if(!inner.getAttribute("style"))inner.replaceWith(...inner.childNodes);});
  const nr=document.createRange();nr.selectNodeContents(span);s.removeAllRanges();s.addRange(nr);range=nr.cloneRange();ent(sel.dataset.ok).html=clean(sel.innerHTML);placeGrab();};
 const unwrapSel=()=>{if(!range||!sel)return;sel.querySelectorAll("span,b,strong,em,i").forEach(n=>{if(range.intersectsNode(n))n.replaceWith(...n.childNodes);});sel.normalize();ent(sel.dataset.ok).html=clean(sel.innerHTML);};
 const posBlock=()=>{h("Position");hint("Drag the gold ✥ handle, or nudge with the arrow keys (Shift = 10 px). In text, use Alt + arrows (plain arrows move the cursor). Pink lines show when edges or centres line up; the gold line is the centre of the page. Moves apply on computer screens; phones keep the normal layout.");
  const p=document.createElement("div");p.className="pos";panel.appendChild(p);const r=row();
  btn(r,"↑","Up 1 px",false,()=>nudge(0,-1));btn(r,"↓","Down 1 px",false,()=>nudge(0,1));btn(r,"←","Left 1 px",false,()=>nudge(-1,0));btn(r,"→","Right 1 px",false,()=>nudge(1,0));
  const r3=row();btn(r3,"↑10","Up 10 px",false,()=>nudge(0,-10));btn(r3,"↓10","Down 10 px",false,()=>nudge(0,10));btn(r3,"←10","Left 10 px",false,()=>nudge(-10,0));btn(r3,"→10","Right 10 px",false,()=>nudge(10,0));
  btn(r3,"Reset position","Put it back where it was",false,()=>{const m=mv();delete m.dx;delete m.dy;reapply();placeGrab();});
  const r2=row();btn(r2,showCentre?"Hide centre line":"Show centre line","Toggle the centre guide",false,()=>{showCentre=!showCentre;drawGuides(false);(kind==="text"?drawText:drawImg)();});};
 const drawText=()=>{const e=ent(sel.dataset.ok);e.style=norm(e.style);const s=e.style;const re=()=>applyText(sel,s);const keep=panel.scrollTop;panel.innerHTML="";
  {const r0=row();btn(r0,"✕ Close","Close",false,deselect);const u=document.createElement("button");u.type="button";u.textContent="↶ Undo";u.title="Go one step back";u.onmousedown=e=>e.preventDefault();u.onclick=undo;r0.appendChild(u);}posBlock();
  h("Selected words");hint("Drag the mouse over some words inside this text so they turn highlighted, then choose. Only those words change; the rest of the text stays as it is.");
  let r=row();btn(r,"Light","Light weight",false,()=>wrapSel({fontWeight:"300"}));btn(r,"Bold","Bold",false,()=>wrapSel({fontWeight:"700"}));btn(r,"Black","Extra bold",false,()=>wrapSel({fontWeight:"800"}));btn(r,"Italic","Italic",false,()=>wrapSel({fontStyle:"italic"}));
  r=row();btn(r,"Gold glow","Golden glow behind the words",false,()=>wrapSel({textShadow:"0 0 14px rgba(195,162,106,.85), 0 0 28px rgba(195,162,106,.45)"}));btn(r,"White glow","White glow",false,()=>wrapSel({textShadow:"0 0 12px rgba(255,255,255,.85), 0 0 26px rgba(255,255,255,.4)"}));btn(r,"Clear","Remove word styling",false,unwrapSel);
  r=row();PALETTE.forEach(([n,c])=>{const b=btn(r,"",n+" words",false,()=>wrapSel({color:c}));b.classList.add("sw");b.style.background=c;});{const ci=document.createElement("input");ci.type="color";ci.title="Any colour for the selected words";ci.value="#c3a26a";ci.onchange=()=>{push();wrapSel({color:ci.value});};r.appendChild(ci);}
  {const box=document.createElement("div");box.className="px";const lab=document.createElement("span");lab.textContent="Word size";const val=document.createElement("b");val.textContent="–";
   const selPx=()=>{if(!range)return null;let n=range.commonAncestorContainer;if(n.nodeType===3)n=n.parentElement;if(n===sel){let t=range.startContainer;if(t.nodeType!==3){const w=document.createTreeWalker(t,NodeFilter.SHOW_TEXT);t=w.nextNode()||t;}n=t.nodeType===3?t.parentElement:t;}return parseFloat(getComputedStyle(n).fontSize);};
   const go=d=>{push(true);const cur=selPx();if(!cur)return;const n=Math.max(8,Math.round(cur)+d);wrapSel({_px:n});const c2=selPx();val.textContent=Math.round(c2||n)+" px";};
   const mk=(t,d,ti)=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.title=ti;b.onmousedown=e=>e.preventDefault();b.onclick=()=>go(d);return b;};
   box.append(lab,mk("−",-1,"Selected words 1 px smaller"),val,mk("+",1,"Selected words 1 px bigger"));panel.appendChild(box);
   document.addEventListener("selectionchange",()=>{const c=selPx();if(c&&box.isConnected)val.textContent=Math.round(c)+" px";});}
  r=row();btn(r,"Underline","Underline",false,()=>wrapSel({textDecoration:"underline",textUnderlineOffset:".15em"}));btn(r,"CAPS","Capital letters",false,()=>wrapSel({textTransform:"uppercase"}));btn(r,"Wide","Wider letter spacing",false,()=>wrapSel({letterSpacing:".12em"}));btn(r,"Shadow","Shadow behind the words",false,()=>wrapSel({textShadow:"0 2px 10px rgba(0,0,0,.8)"}));btn(r,"Highlight","Gold highlight behind the words",false,()=>wrapSel({background:"rgba(195,162,106,.28)",padding:"0 .15em"}));
  h("Whole text");r=row();[["left","Left"],["center","Centre"],["right","Right"]].forEach(([a,l])=>btn(r,l,"Align "+l,s.align===a,()=>{s.align=a;re();drawText();}));
  r=row();btn(r,"Aa","Normal case",!s.caps,()=>{s.caps=false;re();drawText();});btn(r,"AA","Capitals",!!s.caps,()=>{s.caps=true;re();drawText();});btn(r,"Italic","Italic",!!s.italic,()=>{s.italic=!s.italic;re();drawText();});
  {const base=()=>{const f=sel.style.fontSize;sel.style.fontSize="";const b=parseFloat(getComputedStyle(sel).fontSize)||16;sel.style.fontSize=f;return b;};const B=base();
   const box=document.createElement("div");box.className="px";const lab=document.createElement("span");lab.textContent="Text size";const val=document.createElement("b");
   const cur=()=>Math.round(B*(s.size||1));const show=()=>val.textContent=cur()+" px";
   const go=d=>{push(true);const n=Math.max(8,cur()+d);s.size=Math.round(n/B*1000)/1000;re();show();placeGrab();};
   const mk=(t,d,ti)=>{const b=document.createElement("button");b.type="button";b.textContent=t;b.title=ti;b.onmousedown=e=>e.preventDefault();b.onclick=()=>go(d);return b;};
   box.append(lab,mk("−",-1,"1 px smaller"),val,mk("+",1,"1 px bigger"));panel.appendChild(box);show();}
  slider("Size",.5,3,.01,s.size||1,"×",v=>{s.size=v;re();});slider("Weight",200,800,100,s.weight||400,"",v=>{s.weight=v;re();});
  slider("Letter space",-.05,.4,.01,s.track||0,"",v=>{s.track=v;re();});slider("Line height",.9,2.4,.05,s.lead||1.3,"",v=>{s.lead=v;re();});
  slider("Transparency",.2,1,.05,s.opacity!=null?s.opacity:1,"",v=>{s.opacity=v;re();});
  h("Colour");swatches(row(),s.color,c=>{s.color=c;re();drawText();},true);
  h("Shadow & glow");slider("Shadow",0,1,.05,s.shadow||0,"",v=>{s.shadow=v;re();});slider("Glow",0,1,.05,s.glow||0,"",v=>{s.glow=v;re();});hint("Glow colour:");swatches(row(),s.glowColor||"#c3a26a",c=>{s.glowColor=c||"#c3a26a";re();drawText();});
  h("Text box");hint("Drag the small square at the bottom-right corner to resize the box; the text scales with it. Box colour:");swatches(row(),s.boxColor||"#0d0f0e",c=>{s.boxColor=c||"#0d0f0e";if(!s.boxAlpha)s.boxAlpha=.5;re();drawText();});
  slider("Box opacity",0,1,.05,s.boxAlpha||0,"",v=>{s.boxAlpha=v;re();});slider("Box padding",0,2,.05,s.boxPad!=null?s.boxPad:.4,"",v=>{s.boxPad=v;re();});slider("Corners",0,40,1,s.radius||0,"px",v=>{s.radius=v;re();});slider("Frosted blur",0,20,1,s.blur||0,"px",v=>{s.blur=v;re();});
  {const r=row();btn(r,"See-through","No box",!s.boxAlpha,()=>{s.boxAlpha=0;re();drawText();});btn(r,"Soft","Light box",s.boxAlpha>0&&s.boxAlpha<=.4,()=>{s.boxAlpha=.35;re();drawText();});btn(r,"Strong","Solid box",s.boxAlpha>.75,()=>{s.boxAlpha=.9;re();drawText();});btn(r,"Reset size","Back to the normal width and text size",false,()=>{delete s.boxW;delete s.size;re();drawText();placeGrab();});}
  h("Reset");btn(row(),"Undo this text","Undo all changes to this text",false,()=>{const k=sel.dataset.ok;delete draft[k];if(k in before)sel.innerHTML=before[k];applyText(sel,{});drawText();});
  panel.hidden=false;panel.scrollTop=keep;};
 const drawImg=()=>{const e=ent(sel.dataset.oi);const o=e.img||(e.img={});o.filter=o.filter||{};const look=draft.__look||(draft.__look={});const re=()=>imgNodes().forEach(el=>{const x=draft[el.dataset.oi];applyImg(el,x&&x.img,draft.__look);});const keep=panel.scrollTop;panel.innerHTML="";
  {const r0=row();btn(r0,"✕ Close","Close",false,deselect);const u=document.createElement("button");u.type="button";u.textContent="↶ Undo";u.title="Go one step back";u.onmousedown=e=>e.preventDefault();u.onclick=undo;r0.appendChild(u);}posBlock();
  h("This photo");slider("Zoom",1,2.5,.05,o.zoom||1,"×",v=>{o.zoom=v;re();});slider("Move ↔",0,100,1,o.posX!=null?o.posX:50,"%",v=>{o.posX=v;re();});slider("Move ↕",0,100,1,o.posY!=null?o.posY:50,"%",v=>{o.posY=v;re();});slider("Crop top",0,50,1,o.cropT||0,"%",v=>{o.cropT=v;re();});slider("Crop bottom",0,50,1,o.cropB||0,"%",v=>{o.cropB=v;re();});
  slider("Width",30,100,1,o.width||100,"%",v=>{o.width=v;re();});slider("Corners",0,40,1,o.radius||0,"px",v=>{o.radius=v;re();});slider("Transparency",.2,1,.05,o.opacity!=null?o.opacity:1,"",v=>{o.opacity=v;re();});
  const f=o.filter,g=(k,d)=>f[k]!=null?f[k]:(look[k]!=null?look[k]:d);
  slider("Brightness",50,150,1,g("bright",100),"%",v=>{f.bright=v;re();});slider("Contrast",50,150,1,g("contrast",100),"%",v=>{f.contrast=v;re();});slider("Colour",0,200,1,g("sat",100),"%",v=>{f.sat=v;re();});slider("Black & white",0,100,1,g("gray",0),"%",v=>{f.gray=v;re();});slider("Warmth",0,60,1,g("warm",0),"%",v=>{f.warm=v;re();});
  btn(row(),"Undo this photo","Reset this photo",false,()=>{delete draft[sel.dataset.oi];re();drawImg();});
  h("All photos (one look)");hint("Gives every photo the same feel. A photo's own settings above win over this.");
  slider("Brightness",50,150,1,look.bright!=null?look.bright:100,"%",v=>{look.bright=v;re();});slider("Contrast",50,150,1,look.contrast!=null?look.contrast:100,"%",v=>{look.contrast=v;re();});slider("Colour",0,200,1,look.sat!=null?look.sat:100,"%",v=>{look.sat=v;re();});slider("Black & white",0,100,1,look.gray||0,"%",v=>{look.gray=v;re();});slider("Warmth",0,60,1,look.warm||0,"%",v=>{look.warm=v;re();});
  btn(row(),"Reset all photos","Remove the shared look",false,()=>{draft.__look={};re();drawImg();});
  panel.hidden=false;panel.scrollTop=keep;};
 const deselect=()=>{sel&&sel.classList.remove("ed-sel");sel=null;kind=null;panel.hidden=true;grab.hidden=true;rsz.hidden=true;clearGuides();};
 const choose=(el,k)=>{if(sel===el)return;sel&&sel.classList.remove("ed-sel");sel=el;kind=k;panel.scrollTop=0;el.classList.add("ed-sel");k==="text"?drawText():drawImg();placeGrab();drawGuides(false);clearTimeout(nudge.t);nudge.t=setTimeout(clearGuides,1500);};
 const pick=e=>{if(e.target.closest(".edpanel,.editbar,.osgrab,.osresize"))return;const tx=e.target.closest("[data-ok]");const im=e.target.closest("img[data-oi]")||(!e.target.closest("[data-ok],a,button,input,textarea,select")&&document.elementsFromPoint(e.clientX,e.clientY).find(n=>n.matches&&n.matches("img[data-oi]")));
  if(tx){if(e.target.closest("a"))e.preventDefault();choose(tx,"text");return;}
  if(im){e.preventDefault();e.stopPropagation();choose(im,"img");return;}
  if(e.target.closest("a,button"))e.preventDefault();deselect();};
 const keepRange=()=>{const s=window.getSelection();if(s.rangeCount&&sel&&kind==="text"&&sel.contains(s.anchorNode)&&!s.isCollapsed)range=s.getRangeAt(0).cloneRange();};
 const bi=e=>{if(e.target.closest&&e.target.closest("[data-ok]"))push(true);};
 const typed=e=>{const el=e.target.closest&&e.target.closest("[data-ok]");if(!el)return;ent(el.dataset.ok).html=clean(el.innerHTML);placeGrab();};
 const keys=e=>{if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&(e.key==="z"||e.key==="Z")){e.preventDefault();undo();return;}if(e.key==="Enter"&&e.target.closest&&e.target.closest("[data-ok]")){e.preventDefault();push();document.execCommand("insertLineBreak");const el=e.target.closest("[data-ok]");ent(el.dataset.ok).html=clean(el.innerHTML);placeGrab();return;}const A={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
  if(A&&sel&&!e.target.closest(".edpanel")&&(kind==="img"||e.altKey)){e.preventDefault();const f=e.shiftKey?10:1;nudge(A[0]*f,A[1]*f);return;}};
 const start=()=>{draft=JSON.parse(JSON.stringify(saved));before={};textNodes().forEach(el=>{before[el.dataset.ok]=el.innerHTML;el.contentEditable="true";});imgNodes();document.body.classList.add("ed-on");
  document.addEventListener("click",pick,true);document.addEventListener("input",typed,true);document.addEventListener("beforeinput",bi,true);document.addEventListener("selectionchange",keepRange);document.addEventListener("keydown",keys,true);hist=[];
  bar.innerHTML="";const sv=document.createElement("button");sv.className="primary";sv.textContent="Save";sv.onclick=save;const cx=document.createElement("button");cx.textContent="Cancel";cx.onclick=cancel;const ub=document.createElement("button");ub.className="undo";ub.textContent="↶ Undo";ub.title="Go one step back (Cmd/Ctrl + Z)";ub.onmousedown=e=>e.preventDefault();ub.onclick=undo;ub.disabled=true;bar.append(sv,ub,cx);msg("Click any text to type in it, or click a photo. Enter starts a new line.");};
 const stop=()=>{textNodes().forEach(el=>el.removeAttribute("contenteditable"));document.body.classList.remove("ed-on");document.removeEventListener("click",pick,true);document.removeEventListener("input",typed,true);document.removeEventListener("beforeinput",bi,true);document.removeEventListener("selectionchange",keepRange);document.removeEventListener("keydown",keys,true);deselect();idle();window.drawRunes&&requestAnimationFrame(window.drawRunes);};
 const cancel=()=>{textNodes().forEach(el=>{const k=el.dataset.ok;if(k in before)el.innerHTML=before[k];applyText(el,{});});imgNodes().forEach(el=>applyImg(el,{},{}));applyAll(saved);stop();};
 const empty=v=>v==null||v===""||v===false||(typeof v==="object"&&!Object.keys(v).some(k=>!empty(v[k])));
 const save=async()=>{Object.keys(draft).forEach(k=>{const e=draft[k];if(k==="__look"){if(empty(e))delete draft[k];return;}if(e.style&&empty(e.style))delete e.style;if(e.img){if(e.img.filter&&empty(e.img.filter))delete e.img.filter;if(empty(e.img))delete e.img;}if(!e.style&&!e.img&&typeof e.html!=="string")delete draft[k];});
  try{await doc.set({edits:draft,savedAt:new Date().toISOString()});saved=draft;stop();msg("Saved. Tell Claude “publish” to put it on oneseason.is.");}catch(e){msg("Could not save. Check your connection and try again.");}};
 window.addEventListener("hashchange",deselect);
 idle();
}catch(e){console.error(e);}})();
})();
