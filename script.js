const $=s=>document.querySelector(s), el=(tag,parent,cls='',txt='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=txt;parent.append(n);return n}
const icons={
Calculator:'M5 2H19V22H5Z M8 6H16 M9 11h.3 M15 11h.3 M9 15h.3 M15 15h.3 M9 19h.3 M15 19h.3',
Solver:'M18 7Q14 2 12 9L10 17Q9 22 5 19 M6 11H16 M16 15l5 5m0-5-5 5',
Statistics:'M4 20V12M11 20V4M18 20V8M2 21H22',
Matrices:'M7 3H3V21H7M17 3H21V21H17M9 9h.2M15 9h.2M9 15h.2M15 15h.2',
Probability:'M2 19C9 19 8 5 12 5S15 19 22 19H2',Convert:'M3 7H21L17 3M21 17H3L7 21',History:'M3 5V10H8 M3 10A9 9 0 1 1 4 17 M12 7V12L16 14',
Theme:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5',
Settings:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
Copy:'M9 8h11v13H9zM15 5V3H4v13h2',Keyboard:'M2 5H22V19H2ZM6 9h.2m4 0h.2m4 0h.2m4 0h.2M6 12h.2m4 0h.2m4 0h.2m4 0h.2M8 15h8',
Delete:'M9 5H22V19H9L2 12ZM12 9l6 6m0-6-6 6',
Graph:'M3 3v18h18M4 15C10 15 7 4 12 9S16 18 22 4',
Table:'M3 4H21V20H3ZM3 10H21M3 15H21M10 4V20',
Analysis:'M3 17L21 7M3 5Q10 26 21 3',
Export:'M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6',
Expand:'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6',
Plus:'M5 12H19M12 5V19',Minus:'M5 12H19',Home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
Hide:'M2 12Q12-3 22 12Q12 27 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
Show:'M3 3l18 18M3 10l-1 2q5 8 13 6M9 6q7-2 13 6l-2 3',Close:'M6 6L18 18M6 18L18 6',
Wave:'M2 12Q7-4 12 12T22 12',Tools:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'}
function btn(p,name,fn,icon='',cl=''){let b=el('button',typeof p==='string'?$(p):p,cl);if(icon)b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[icon]+'"/></svg>';if(name)b.append(name);b.title=name||icon;b.setAttribute('aria-label',b.title);b.onclick=fn;return b}
let S={deg:true,gd:false,mem:0,ans:0,history:[],digits:12,light:false,funcs:[{s:'2sin(x)'},{s:'0.12x² − 2'}]}
try{Object.assign(S,JSON.parse(localStorage.nova42||'{}'))}catch{}
function save(){try{localStorage.nova42=JSON.stringify(S)}catch{}}
const fmt=(v,n=S.digits)=>Number.isFinite(v)?String(+v.toPrecision(n)):'—'
let timer
function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(timer);timer=setTimeout(()=>$('#toast').style.display='none',2100)}
const input=$('#expr'),dlg=$('dialog'),body=$('#body')
function modal(t){$('h2').textContent=t;body.replaceChildren();if(!dlg.open)dlg.showModal()}
btn('#close','',()=>dlg.close(),'Close')
function theme(){document.body.classList.toggle('light',S.light);save()}
theme()
function mobile(plot){if(document.body.classList.contains("full"))document.body.classList.remove("full");document.body.classList.toggle('plot',plot);$('footer').children[0].classList.toggle('on',!plot);$('footer').children[1].classList.toggle('on',plot)}
const tools={Solver:solver,Statistics:stats,Matrices:matrices,Probability:probability,Convert:convert}
btn('nav','Calculator',()=>{mobile(false);input.focus()},'Calculator','on')
for(let [n,f] of Object.entries(tools))btn('nav',n,f,n)
btn('footer','Calculator',()=>mobile(false),'Calculator','on');btn('footer','Graph',()=>mobile(true),'Graph')
btn('footer','Solver',solver,'Solver');btn('footer','Tools',()=>{modal('Math tools');for(let [n,f] of Object.entries(tools))btn(body,n,f,n,'record')},'Tools')
btn('#utils','',historyPanel,'History');btn('#utils','',()=>{S.light=!S.light;theme();list()},'Theme');btn('#utils','',settings,'Settings')
btn('#extras','a/b',()=>{
 try{
 let v=done?S.ans:value(input.value),best=Infinity,p=0,q=1
 for(let i=1;i<=10000;i++){let n=Math.round(v*i),err=Math.abs(v-n/i);if(err<best){best=err;p=n;q=i}if(err<1e-14)break}
 if(!Number.isSafeInteger(p)||v&& !p)throw Error('Outside fraction range')
 $('#hint').textContent=(best<1e-14?'= ':'≈ ')+p+' / '+q
 }catch(e){$('#hint').textContent=e.message}
}).title='Show fraction'
btn('#extras','',()=>{modal('Keyboard & functions');el('p',body,'','Enter evaluates • Esc clears • Backspace deletes. Type * or / for multiplication or division. Use 2nd for inverse trig, combinations and more.');el('p',body,'','Try 2π, sqrt(81), 5!, 150×20%, nCr(10,3), mod(11,4), exp(2), abs(-3), floor(π), log2(8), sinh(1). Log uses base 10. Percent divides by 100.');el('p',body,'','Graph expressions use x. Drag to pan, scroll or pinch to zoom, and hover or tap to trace. The graph and keypad have separate angle modes. Analysis uses numerical estimates over finite intervals.')},'Keyboard')
btn('#extras','',async()=>{try{await navigator.clipboard.writeText(input.value||'0');toast('Copied')}catch{input.select();toast('Selected for copying')}},'Copy')
let done=false,second=false
function angles(){$('#angle').replaceChildren();for(let d of [true,false])btn('#angle',d?'DEG':'RAD',()=>{S.deg=d;angles();update();save()},'',S.deg===d?'on':'')}
angles()
function value(s){return finite(compile(s,S.deg,S.ans,S.mem,false)())}
function update(){done=false;input.style.fontSize=Math.max(17,Math.min(56,(input.clientWidth-12)/(.57*Math.max(1,input.value.length))))+'px';let t='';try{let a=fmt(value(input.value));if(a!==input.value)t='= '+a}catch{}$('#hint').textContent=t}
input.oninput=update
function calc(){if(!input.value)return;try{let a=value(input.value);let s=input.value;S.history.unshift({s,a,d:S.deg});S.history.length=Math.min(100,S.history.length);S.ans=a;$('#prior').textContent=s+' =';input.value=fmt(a);update();done=true;save();render()}catch(e){$('#hint').textContent=e.message}}
function put(t){
 if(t==='=')return calc()
 if(t==='AC'){input.value='';$('#prior').textContent='';update();return}
 let a=input.selectionStart,b=input.selectionEnd
 if(done&&t!=='Delete'){if(/^[+−×÷*/^!%\-]/.test(t)){input.value='Ans';a=b=3}else{input.value='';a=b=0}$('#prior').textContent=''}
 if(t==='Delete'){if(a===b)a=Math.max(0,a-1);t=''}
 if(a!==b&&t.endsWith('('))t+=input.value.slice(a,b)+')'
 input.setRangeText(t,a,b,'end');update();input.scrollLeft=input.scrollWidth
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dlg.open&&document.body.classList.contains('full')){document.body.classList.remove('full');return}if(dlg.open||e.ctrlKey||e.metaKey||e.altKey||e.target!==input&&e.target.matches('input,select,textarea'))return
 if(e.key==='Enter'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
 let t={Enter:'=',Escape:'AC',Backspace:'Delete'}[e.key]||e.key
 if(['=','AC'].includes(t)||((e.target!==input||done)&&(t==='Delete'||/^[a-zA-Z0-9+*/().^!%,\-]$/.test(t)))){e.preventDefault();put(t)}})
function memory(){$('#memory').replaceChildren();for(let n of ['MC','MR','M+','M−','MS'])btn('#memory',n,()=>{try{if(n==='MR')return put('('+S.mem+')');S.mem=n==='MC'?0:finite((n==='MS'?0:S.mem)+(n==='M−'?-1:1)*value(input.value||'0'));save();memory();render();toast('Memory   '+fmt(S.mem))}catch(e){toast(e.message)}},'',n==='MR'&&S.mem?'on':'')}
memory()
function keys(){
 $('#keys').replaceChildren()
 let arr=((second?'2nd sin⁻¹ cos⁻¹ tan⁻¹ x² ∛ nCr nPr |x| 10ˣ π e eˣ , mod':'2nd sin cos tan x² √ log ln xʸ x! π e |x| ∛ ,')+' AC Delete ( ) ÷ 7 8 9 x³ × 4 5 6 1/x − 1 2 3 Ans + 0 . ± % =').split(' ')
 arr.forEach((n,i)=>{let t=({'sin⁻¹':'asin(','cos⁻¹':'acos(','tan⁻¹':'atan(','√':'sqrt(','∛':'cbrt(','x²':'^2','x³':'^3','xʸ':'^','x!':'!','|x|':'abs(','1/x':'inv(','10ˣ':'10^(','eˣ':'exp('})[n]||(/^(sin|cos|tan|log|ln|nCr|nPr|mod)$/.test(n)?n+'(':n)
 let b=btn('#keys',n==='Delete'?'':n,()=>{if(n==='2nd'){second=!second;keys();return}if(n==='±'){input.value=/[+×÷−(]$/.test(input.value)?input.value+'−':input.value?'−('+input.value+')':'−';update();return}put(t);if(second){second=false;keys()}},n==='Delete'?n:'',i===39?'equal':i===15||i===16?'clear':i>=15&&i%5===4?'operator':/^[0-9.]$/.test(n)?'digit':i===0&&second?'on':'')
 if(n==='nCr')b.title='Combinations • nCr(n,r)'
 })}
keys()
function historyPanel(){modal('History');if(!S.history.length)el('p',body,'','Your completed calculations will appear here.');else{btn(body,'Clear history',()=>{S.history=[];save();historyPanel()});for(let {s,a,d} of S.history){let b=btn(body,s+' · '+(d?'DEG':'RAD'),()=>{input.value=s;S.deg=d;angles();update();dlg.close();mobile(false)},'','record');el('b',b,'',fmt(a))}}}
const canvas=$('canvas'),ctx=canvas.getContext('2d'),stage=$('#stage'),data=$('#data'),tip=$('#tip')
let W,H,cx=0,cy=0,z=1,scale,view=0,lines=[]
const X=x=>W/2+(x-cx)*scale,Y=y=>H/2-(y-cy)*scale,xx=p=>(p-W/2)/scale+cx,yy=p=>(H/2-p)/scale+cy
const color=i=>[S.light?'#7643ed':'#a580ff',S.light?'#009577':'#42dbb1','#ff826b','#40afff','#edb03f','#ee73cc'][i%6]
function draw(){
 if(!W||!H)return
 let css=getComputedStyle(document.body),c=k=>css.getPropertyValue('--'+k)
 scale=Math.min(W/14,H/7.7)*z
 ctx.fillStyle=c('bg');ctx.fillRect(0,0,W,H)
 let unit=10**Math.floor(Math.log10(42/scale)),step=unit*[1,2,5,10].find(v=>unit*v*scale>=41.999)
 const line=(a,b,d,e,col,width=1)=>{ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(d,e);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()}
 ctx.font='12px Arial';ctx.fillStyle=c('muted')
 for(let j of [4,1]){
 let u=step/j,col=c(j===4?'minor':'grid')
 for(let i=0,start=Math.ceil(xx(0)/u);i<=W/scale/u+1;i++){let v=(i+start)*u,p=Math.round(X(v))+.5;line(p,0,p,H,col);if(j===1&&v&&p>14&&p<W-14){ctx.textAlign='center';ctx.fillText(fmt(v,6),p,Math.max(15,Math.min(H-5,Y(0)+18)))}}
 for(let i=0,start=Math.ceil(yy(H)/u);i<=H/scale/u+1;i++){let v=(i+start)*u,p=Math.round(Y(v))+.5;line(0,p,W,p,col);if(j===1&&p>8&&p<H-8){ctx.textAlign='right';ctx.fillText(fmt(v,6),Math.max(34,Math.min(W-6,X(0)-9)),p+(v?4:18))}}
 }
 line(X(0),0,X(0),H,c('axis'));line(0,Y(0),W,Y(0),c('axis'))
 for(let {f,i} of lines){
 ctx.beginPath();let last
 for(let p=0;p<=W;p+=.75){let y=Y(safe(f,xx(p)));if(!isFinite(y)||Math.abs(y)>H*4){last=null;continue}
 if(last==null||Math.abs(last-y)>H*.8)ctx.moveTo(p,y);else ctx.lineTo(p,y);last=y}
 ctx.strokeStyle=color(i);ctx.lineWidth=2.9;ctx.lineJoin='round';ctx.shadowColor=color(i)+'55';ctx.shadowBlur=6;ctx.stroke();ctx.shadowBlur=0
 }
}
function render(){
 lines=[];S.funcs.forEach(({s,off},i)=>{let row=$('#list').children[i];row?.classList.remove('bad');if(!s.trim())return
 try{let f=compile(s.replace(/^\s*y\s*=/i,''),S.gd,S.ans,S.mem);if(!off)lines.push({i,f})}catch{row?.classList.add('bad')}})
 tip.style.display='none';draw();data.style.display=view?'block':'none';if(view)detail()
}
function list(){
 $('#list').replaceChildren()
 S.funcs.forEach((o,i)=>{let row=el('div',$('#list'),'fn'+(o.off?' hidden':'')),b=btn(row,'',()=>{o.off=!o.off;list()},'Wave');b.style.color=color(i);b.style.background=color(i)+'1c';b.title='Toggle curve'
 let label=el('label',row,'','fghpqr'[i]+'(x) =');label.style.color=color(i)
 let a=el('input',row);label.htmlFor=a.id='curve'+i;a.value=o.s;a.placeholder='Enter function of x';a.spellcheck=false;a.maxLength=160;a.oninput=()=>{o.s=a.value;save();render()}
 btn(row,'',()=>{o.off=!o.off;list()},o.off?'Show':'Hide')
 btn(row,'',()=>{S.funcs.splice(i,1);list()},'Close').title='Remove function'
 });save();render()
}
btn('#add','Add function',()=>{if(S.funcs.length>=6)return toast('Up to six functions');S.funcs.push({s:''});list();$('#list').lastChild.querySelector('input').focus()},'Plus')
;['Graph','Table','Analysis'].forEach((n,i)=>btn('#views',n,()=>{view=i;[...$('#views').children].forEach((b,j)=>b.classList.toggle('on',i===j));render()},n,i?'':'on'))
let mode=btn('#actions',S.gd?'DEG':'RAD',()=>{S.gd=!S.gd;mode.textContent=S.gd?'DEG':'RAD';save();render()});mode.title='Graph angle mode'
function download(url,name){let a=document.createElement('a');a.download=name;a.href=url;a.click()}
btn('#actions','',()=>{if(view===1&&$('table'))download('data:text/csv;charset=utf-8,'+encodeURIComponent([...$('table').rows].map(r=>[...r.cells].map(c=>c.innerText).join(',')).join('\n')),'Nova.csv');else{draw();download(canvas.toDataURL(),'Nova.png')}},'Export').title='Save graph PNG or table CSV'
btn('#actions','',()=>document.body.classList.toggle('full'),'Expand').id='expand'
function zoom(r,x=W/2,y=H/2){let a=xx(x),b=yy(y),nz=Math.max(.001,Math.min(1e4,z*r));cx=a+(cx-a)*z/nz;cy=b+(cy-b)*z/nz;z=nz;draw();tip.style.display='none'}
btn('#zoom','',()=>zoom(1.4),'Plus');btn('#zoom','',()=>zoom(1/1.4),'Minus');btn('#zoom','',()=>{cx=cy=0;z=1;draw();tip.style.display='none'},'Home')
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)}
function trace(x,y){
 draw();tip.style.display='none';let best=Infinity
 for(let {i,f} of lines){let v=safe(f,xx(x)),p=Y(v);if(p<0||p>H||!isFinite(p)||Math.abs(y-p)>=best)continue;best=Math.abs(y-p)
 tip.textContent='('+fmt(xx(x),5)+', '+fmt(v,5)+')';Object.assign(tip.style,{display:'block',left:Math.max(0,Math.min(x+10,W-165))+'px',top:Math.max(0,p-47)+'px',color:color(i)})
 ctx.beginPath();ctx.arc(x,p,5,0,7);ctx.fillStyle=color(i);ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke()}
}
let pts=new Map(),dist=()=>{let [a,b]=pts.values();return Math.hypot(a.x-b.x,a.y-b.y)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,e);trace(e.offsetX,e.offsetY)}
canvas.onpointermove=e=>{let old=pts.get(e.pointerId);if(!old)return trace(e.offsetX,e.offsetY)
 tip.style.display='none'
 if(pts.size===2){let d=dist();pts.set(e.pointerId,e);if(d)zoom(dist()/d);return}
 cx-=(e.x-old.x)/scale;cy+=(e.y-old.y)/scale;pts.set(e.pointerId,e);draw()}
canvas.onlostpointercapture=canvas.onpointercancel=e=>pts.delete(e.pointerId)
canvas.onpointerleave=e=>{if(e.pointerType==='mouse'){tip.style.display='none';draw()}}
new ResizeObserver(()=>{W=stage.clientWidth;H=stage.clientHeight;let d=Math.max(2,devicePixelRatio);canvas.width=W*d;canvas.height=H*d;ctx.scale(d,d);draw()}).observe(stage)
list()
function field(parent,name,v,area=false){let label=el('label',parent,'',name),a=el(Array.isArray(v)?'select':area?'textarea':'input',label);if(Array.isArray(v))v.forEach(t=>el('option',a,'',t));else a.value=v;a.spellcheck=false;return a}
let formControllers=new WeakMap()
function formSignalFor(p){formControllers.get(p)?.abort();let c=new AbortController();formControllers.set(p,c);return c.signal}
function run(p,name,fn,init=true){let b=btn(p,name,go,'','primary'),o=el('output',p);function go(){try{o.textContent=fn()}catch(e){o.textContent=e.message}}p.addEventListener('input',()=>{o.textContent=''},{signal:formSignalFor(p)});if(init)go();return go}
function num(a){if(!a.value.trim())throw Error('Enter a number');return finite(compile(a.value,S.gd,S.ans,S.mem,false)())}
function pair(p){return el('div',p,'pair')}
const names=r=>'fghpqr'[r.i]+'(x)'
function rootText(f,a,b){let r=roots(f,a,b);if(!r.length)return 'No isolated roots detected';return 'x ≈ '+r.slice(0,40).map(v=>fmt(v,9)).join(', ')+(r.length>40?' …':'')}
function detail(){
 data.replaceChildren();data.onchange=null
 if(!lines.length){el('p',data,'','Enter or show a valid function below.');return}
 let r=pair(data)
 if(view===1){
 let start=field(r,'Start at x','-5'),step=field(r,'Step','1'),count=field(r,'Rows','21'),table=el('table',data)
 function refresh(){table.replaceChildren();try{let a=num(start),h=num(step),n=num(count);if(!Number.isInteger(n)||n<1||n>500||!h)throw Error('Use 1–500 rows and a nonzero step')
 let head=el('tr',table);for(let t of ['x',...lines.map(names)])el('th',head,'',t)
 for(let i=0;i<n;i++){let x=a+i*h,row=el('tr',table);for(let v of [x,...lines.map(l=>safe(l.f,x))])el('td',row,'',fmt(v,9))}}catch(e){el('caption',table,'',e.message)}}
 r.oninput=refresh;refresh();return}
 let sel=field(r,'Curve',lines.map(names)),op=field(r,'Operation',['Roots','Intersection','Derivative','Definite integral','Evaluate']),other=field(r,'With',lines.map(names));other.selectedIndex=lines.length>1?1:0
 let bounds=pair(data),a=field(bounds,'Start','-5'),b=field(bounds,'End','5'),at=field(data,'At x','1')
 let go=run(data,'Calculate',()=>{let f=lines[sel.selectedIndex].f,g=lines[other.selectedIndex].f
 switch(op.selectedIndex){case 0:return rootText(f,num(a),num(b));case 1:if(f===g)throw Error('Select two different functions');return rootText(x=>f(x)-g(x),num(a),num(b));case 2:return 'Slope ≈ '+fmt(derivative(f,num(at)),9);case 3:return 'Signed area ≈ '+fmt(integral(f,num(a),num(b)),10);default:return 'y = '+fmt(finite(f(num(at))))}})
 data.onchange=()=>{other.parentNode.hidden=op.selectedIndex!==1;other.parentNode.style.display=op.selectedIndex===1?'block':'none';let single=[2,4].includes(op.selectedIndex);bounds.style.display=single?'none':'flex';at.parentNode.style.display=single?'block':'none';go()};data.onchange()
 el('p',data,'','Numerical estimates assume smooth functions. Narrow the interval for closely spaced roots. Avoid discontinuities.')
}
function settings(){modal('Settings');let a=field(body,'Significant digits',['6','8','10','12','14','15']);a.value=S.digits;a.onchange=()=>{S.digits=+a.value;save();if(done)input.value=fmt(S.ans);render()};let b=field(body,'Appearance',['Dark','Light']);b.selectedIndex=+S.light;b.onchange=()=>{S.light=!!b.selectedIndex;theme();list()};el('p',body,'','History, memory, preferences and functions are stored in this browser when local storage is available.');btn(body,'Restore example graphs',()=>{S.funcs=[{s:'2sin(x)'},{s:'0.12x² − 2'}];S.gd=false;mode.textContent='RAD';cx=cy=0;z=1;list();dlg.close();mobile(true)},'Graph')}
function solver(){modal('Equation solver')
 let choice=field(body,'Method',['Numerical • '+(S.gd?'degrees':'radians'),'Quadratic formula','Linear system'])
 let panel=el('div',body)
 choice.onchange=()=>{panel.replaceChildren()
 if(choice.selectedIndex===2)return matrixForm(panel,true)
 if(choice.selectedIndex===1){let row=pair(panel),a=field(row,'a · x²',1),b=field(row,'b · x',-5),c=field(row,'c',6)
 run(panel,'Solve',()=>{let A=num(a),B=num(b),C=num(c),d=B*B-4*A*C;if(!A)throw Error('a must be nonzero')
 let t=-B/(2*A),u=Math.sqrt(Math.abs(d))/(2*Math.abs(A));return 'Discriminant = '+fmt(d)+'\n'+(d<0?'x = '+fmt(t)+' ± '+fmt(u)+'i':'x₁ = '+fmt(t+u)+'\nx₂ = '+fmt(t-u))});return}
 let eq=field(panel,'Equation in x','x² − 5x + 6 = 0'),row=pair(panel),a=field(row,'From',-10),b=field(row,'To',10)
 function expr(){let [l,r='0',...rest]=eq.value.split('=');if(rest.length)throw Error('Use one equals sign');return '('+l+')−('+r+')'}
 run(panel,'Solve',()=>rootText(compile(expr(),S.gd,S.ans,S.mem),num(a),num(b)))
 btn(panel,'Plot difference',()=>{try{let s=expr();compile(s,S.gd);if(S.funcs.length>=6)throw Error('Remove a function first');S.funcs.push({s});list();dlg.close();mobile(true);$('#views').firstChild.click();$('#list').scrollTop=9999}catch(e){$('output:last-child')&&body.querySelector('output').replaceChildren(e.message)}},'Graph')
 el('p',panel,'','Searches for isolated real roots. Small intervals work best. For complex quadratic roots choose Quadratic formula.')}
 choice.onchange()}
function vals(s){if(!s.trim())throw Error('Enter numeric data');return s.trim().split(/[\s,;]+/).map(v=>finite(+v))}
function stats(){modal('Statistics');let x=field(body,'X values','1, 2, 3, 4, 5',true),y=field(body,'Y values for linear regression (optional)','',true)
 run(body,'Analyze',()=>{let a=vals(x.value),n=a.length,sum=a.reduce((s,v)=>s+v,0),m=sum/n,ss=a.reduce((s,v)=>s+(v-m)**2,0),sorted=a.slice().sort((a,b)=>a-b)
 let text=[['Count',n],['Sum',sum],['Mean',m],['Median',(sorted[n>>1]+sorted[(n-1)>>1])/2],['Minimum',sorted[0]],['Maximum',sorted.at(-1)],['Population σ',Math.sqrt(ss/n)],['Sample s',Math.sqrt(ss/(n-1))]].map(([t,v])=>t+'    '+fmt(v)).join('\n')
 if(y.value.trim()){let b=vals(y.value);if(n!==b.length||!ss)throw Error('Match list lengths and vary X');let avg=b.reduce((s,v)=>s+v,0)/n,cov=a.reduce((s,v,i)=>s+(v-m)*(b[i]-avg),0),k=cov/ss,h=avg-k*m;text+='\n\ny ≈ '+fmt(k)+'x '+(h<0?'− ':'+ ')+fmt(Math.abs(h))+'\nr = '+fmt(cov/Math.sqrt(ss*b.reduce((s,v)=>s+(v-avg)**2,0)))}
 return text})}
function matrices(){modal('Matrices');matrixForm(body,false)}
function matrixForm(parent,system){
 let sel=field(parent,'Operation',['Determinant','Inverse','Transpose','A × B','A + B','Solve Ax = b']);if(system)sel.selectedIndex=5
 let a=field(parent,'A · one row per line','2 1\n1 -1',true),b=field(parent,'B or column b','5\n1',true)
 function parse(s){let A=s.trim().split(/[;\n]+/).map(vals);if(A.length>10||A.some(r=>r.length!==A[0].length||r.length>10))throw Error('Use a rectangular array up to 10 × 10');return A}
 let go=run(parent,'Calculate',()=>{let A=parse(a.value),n=A.length,m=A[0].length,t=sel.selectedIndex,B=t>=3?parse(b.value):[],show=M=>M.map(r=>'[  '+r.map(v=>fmt(finite(v),9)).join('    ')+'  ]').join('\n')
 if(t===2)return show(A[0].map((_,i)=>A.map(r=>r[i])))
 if(t===3&&m===B.length)return show(A.map(r=>B[0].map((_,j)=>r.reduce((s,v,i)=>s+v*B[i][j],0))))
 if(t===4&&n===B.length&&m===B[0].length)return show(A.map((r,i)=>r.map((v,j)=>v+B[i][j])))
 if(n!==m||[3,4].includes(t)||t===5&&(B.length!==n||B[0].length!==1))throw Error('Check matrix dimensions')
 let R=eliminate(A.map((r,i)=>r.concat(t===5?B[i]:r.map((_,j)=>+(i===j)))),n)
 if(!t)return 'det(A) = '+fmt(finite(R.d));if(!R.d)throw Error('Singular matrix • no unique inverse or solution');return show(R.B.map(r=>r.slice(n)))},false)
 sel.onchange=()=>{b.parentNode.style.display=sel.selectedIndex>=3?'block':'none';go()};sel.onchange()}
function convert(){modal('Unit converter')
 const units={Length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254,yd:.9144},Mass:{kg:1,lb:.45359237,g:.001,oz:.028349523125},Temperature:{'°C':1,'°F':1,K:1},Speed:{'km/h':1,mph:1.609344,'m/s':3.6},Volume:{L:1,mL:.001,'US gal':3.785411784,'US cup':.2365882365},Time:{sec:1,min:60,hr:3600,day:86400},Area:{'m²':1,'ft²':.09290304,acre:4046.8564224,'km²':1e6},Data:{B:1,KB:1e3,MB:1e6,GB:1e9,KiB:1024,MiB:1048576,GiB:1073741824},Angle:{deg:1,rad:180/Math.PI,turn:360}}
 let cat=field(body,'Quantity',[...Object.keys(units),'Number bases']),v=field(body,'Value',1),panel=el('div',body)
 cat.onchange=()=>{panel.replaceChildren();v.parentNode.style.display=cat.value==='Number bases'?'none':'block';if(cat.value==='Number bases')return bases(panel);let u=units[cat.value],r=pair(panel),a=field(r,'From',Object.keys(u)),b=field(r,'To',Object.keys(u));b.selectedIndex=1
 let go=run(panel,'Convert',()=>{let x=num(v),z=x*u[a.value]/u[b.value];if(cat.value==='Temperature'){let c=[x,(x-32)/1.8,x-273.15][a.selectedIndex];z=[c,c*1.8+32,c+273.15][b.selectedIndex]}return fmt(finite(z))+' '+b.value})
 btn(panel,'Swap',()=>{let i=a.selectedIndex;a.selectedIndex=b.selectedIndex;b.selectedIndex=i;go()},'Convert');v.oninput=r.onchange=go};cat.onchange()}

function probability(){
 modal('Probability')
 let kind=field(body,'Distribution',['Normal • interval','Normal • inverse CDF','Binomial • P(X = k)','Binomial • P(X ≤ k)']),panel=el('div',body)
 kind.onchange=()=>{
 panel.replaceChildren()
 let i=kind.selectedIndex,r=pair(panel)
 if(i>=2){
 let n=field(r,'Trials n',10),p=field(r,'Probability p',.5),k=field(panel,'Successes k',5)
 run(panel,'Calculate',()=> 'Probability ≈ '+fmt(binomial(num(n),num(p),num(k),i===3),10))
 }else{
 let m=field(r,'Mean μ',0),s=field(r,'Standard deviation σ',1),q=pair(panel),a=field(q,i?'Cumulative probability':'Lower bound',i ? .975 : -1),b=i?null:field(q,'Upper bound',1)
 run(panel,'Calculate',()=>{
 let mu=num(m),sd=num(s),x=num(a)
 if(sd<=0)throw Error('Use a positive standard deviation')
 if(i){if(x<=0||x>=1)throw Error('Use a probability between 0 and 1, exclusive')
 let l=-40,h=40
 for(let j=0;j<90;j++){let mid=(l+h)/2;if(normalCDF(mid)<x)l=mid;else h=mid}
 return 'x ≈ '+fmt(mu+sd*(l+h)/2,7)}
 if(num(b)<x)throw Error('Upper bound must be at least the lower bound')
 return 'Probability ≈ '+fmt(normalCDF((num(b)-mu)/sd)-normalCDF((x-mu)/sd),7)
 })
 el('p',panel,'','Normal probabilities are approximate. Very small tail probabilities may round to zero.')
 }
 };kind.onchange()
}
function bases(panel){
 let base=field(panel,'Input base',['Decimal','Binary','Octal','Hexadecimal']),v=field(panel,'Integer','255')
 let go=run(panel,'Convert',()=>{
 let s=v.value.trim(),i=base.selectedIndex,neg=s.startsWith('-');if(neg)s=s.slice(1)
 if(!s||s.length>256||![/^\d+$/,/^[01]+$/,/^[0-7]+$/,/^[a-f0-9]+$/i][i].test(s))throw Error('Enter up to 256 valid digits in this base')
 let n=BigInt(['','0b','0o','0x'][i]+s)*(neg?-1n:1n)
 return ['Decimal','Binary','Octal','Hexadecimal'].map((name,j)=>name+'    '+n.toString([10,2,8,16][j]).toUpperCase()).join('\n')
 });base.onchange=panel.oninput=go
}
