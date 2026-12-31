// Recursive descent parser. Compile expressions once for plotting.
function fact(n){if(!Number.isInteger(n)||n<0||n>170)throw Error("Factorial needs an integer from 0 to 170");let r=1;while(n>1)r*=n--;return r}
function compile(source,deg=false,ans=0,mem=0,variable=true){
 const k=deg?Math.PI/180:1, {abs,sqrt,cbrt,exp,sinh,cosh,tanh,floor,ceil,round,min,max,sign}=Math
 const half=a=>a/(deg?90:Math.PI/2)
 const funcs={sin:a=>half(a)%2===0?0:Math.sin(k*a),cos:a=>abs(half(a)%2)===1?0:Math.cos(k*a),tan:a=>abs(half(a)%2)===1?NaN:half(a)%2===0?0:Math.tan(k*a),asin:a=>Math.asin(a)/k,acos:a=>Math.acos(a)/k,atan:a=>Math.atan(a)/k,sqrt,cbrt,abs,exp,sinh,cosh,tanh,floor,ceil,round,min,max,sign,inv:a=>1/a,ln:Math.log,log:Math.log10,log2:Math.log2,ncr:(n,r)=>fact(n)/fact(r)/fact(n-r),npr:(n,r)=>fact(n)/fact(n-r),mod:(a,b)=>a%b}
 const tokens=source.toLowerCase().replaceAll('−','-').replaceAll('×','*').replaceAll('÷','/').replaceAll('²','^2').replaceAll('³','^3').replace(/\s/g,'').match(/(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?|pi|ans|exp|e|x|[a-z]+|./g)||[]
 if(tokens.length>350)throw Error("Expression too long")
 let i=0;const peek=()=>tokens[i]||'',take=t=>peek()===t&&++i,need=t=>{if(!take(t))throw Error('Expected '+t)}
 function atom(){
 let s=tokens[i++],f
 if(!s)throw Error("Complete the expression")
 if(s==='('){f=sum();need(')')}
 else if(s==='x'&&variable)f=x=>x
 else if(['pi','π','e','ans','m'].includes(s)){let v={pi:Math.PI,'π':Math.PI,e:Math.E,ans,m:mem}[s];f=()=>v}
 else if(!isNaN(+s)){let v=+s;f=()=>v}
 else if(s==='√'){let a=atom();f=x=>sqrt(a(x))}
 else if(Object.hasOwn(funcs,s)){need('(');let a=sum(),fn=funcs[s];if(['ncr','npr','min','max','mod'].includes(s)){need(',');let b=sum();f=x=>fn(a(x),b(x))}else f=x=>fn(a(x));need(')')}
 else throw Error(s==='x'?'Use x in a graph or solver':'Unexpected '+s)
 while(['!','%'].includes(peek())){let a=f;f=take('!')?x=>fact(a(x)):(i++,x=>a(x)/100)}
 return f
 }
 function power(){if(take('-')){let a=power();return x=>-a(x)}if(take('+'))return power();let a=atom();if(take('^')){let b=power();return x=>a(x)**b(x)}return a}
 function product(){let f=power();while(['*','/'].includes(peek())||/^[a-zπ√(]/.test(peek())){let a=f,d=take('/');if(!d)take('*');let b=power();f=d?x=>a(x)/b(x):x=>a(x)*b(x)}return f}
 function sum(){let f=product();while(['+','-'].includes(peek())){let a=f,op=tokens[i++],b=product();f=op==='+'?x=>a(x)+b(x):x=>a(x)-b(x)}return f}
 let fn=sum();if(peek())throw Error("Unexpected "+peek());return fn
}
function finite(v){if(!Number.isFinite(v))throw Error('Undefined or outside the real number range');return v}
function safe(f,x){try{return f(x)}catch{return NaN}}
function roots(f,a,b){
 let out=[],h=(b-a)/2400,p=a,y=safe(f,p),prev=NaN
 if(!(b>a)||!isFinite(h))throw Error("Enter an increasing interval")
 function add(x){
 const residual=Math.abs(safe(f,x)),near=Math.max(Math.abs(safe(f,x-h)),Math.abs(safe(f,x+h)))
 if((residual===0||residual<near*1e-8&&isFinite(near))&&(!out.length||Math.abs(x-out.at(-1))>1e-7))out.push(Math.abs(x)<1e-12?0:x)}
 add(p);let flat=false
 for(let i=1;i<=2400;i++){
 let x=a+i*h,z=safe(f,x)
 if(y===0&&z===0)flat=true; if(y*z<0){let l=p,r=x;for(let j=0;j<55;j++){let m=(l+r)/2;if(safe(f,m)*y>0)l=m;else r=m}add((l+r)/2)}
 else if(Math.abs(y)<Math.abs(prev)&&Math.abs(y)<Math.abs(z)&&y*prev>=0){let l=p-h,r=x;for(let j=0;j<64;j++){let u=(2*l+r)/3,v=(l+2*r)/3;if(Math.abs(safe(f,u))<Math.abs(safe(f,v)))r=v;else l=u}add((l+r)/2)}
 if(z===0&&y!==0)add(x);prev=y;y=z;p=x
 }add(b);if(flat)throw Error("Function is zero over multiple adjacent samples. Try a smaller interval.");return out
}
function integral(f,a,b){let n=4096,h=(b-a)/n,v=f(a)+f(b);for(let i=1;i<n;i++)v+=(i%2?4:2)*f(a+h*i);return finite(v*h/3)}
function derivative(f,x){let h=1e-5*Math.max(1,Math.abs(x));let a=(f(x+h)-f(x))/h,b=(f(x)-f(x-h))/h;if(Math.abs(a-b)>.001*(1+Math.abs(a+b)))throw Error('Check differentiability here');return finite((a+b)/2)}
function eliminate(A,n){
 let d=1,B=A.map(row=>row.slice()),r=0
 for(let i=0;i<n;i++){
 let p=r;for(let j=r+1;j<n;j++)if(Math.abs(B[j][i])>Math.abs(B[p][i]))p=j
 if(!B[p][i]){d=0;continue}
 if(p!==r){[B[p],B[r]]=[B[r],B[p]];d*=-1}
 let t=B[r][i];d*=t;B[r]=B[r].map(v=>v/t)
 for(let j=0;j<n;j++)if(j!==r){let q=B[j][i];B[j]=B[j].map((v,k)=>v-q*B[r][k])}r++
 }return {d,B}
}

// Standard normal CDF, absolute error approximately 8e-8 or less.
function normalCDF(z){
 if(z===0)return .5
 let a=Math.abs(z),t=1/(1+.2316419*a)
 let tail=Math.exp(-a*a/2)/Math.sqrt(2*Math.PI)*t*(.319381530+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))))
 return z>0?1-tail:tail
}
function binomial(n,p,k,cumulative){
 if(!Number.isInteger(n)||!Number.isInteger(k)||n<0||n>10000||k<0||k>n||p<0||p>1)throw Error('Use integers 0 ≤ k ≤ n ≤ 10,000 and 0 ≤ p ≤ 1')
 if(!p)return +(cumulative||k===0)
 if(p===1)return +(k===n)
 let logC=0,result=0
 for(let j=0;j<=k;j++){
 if(cumulative||j===k)result+=Math.exp(logC+j*Math.log(p)+(n-j)*Math.log1p(-p))
 logC+=Math.log((n-j)/(j+1))
 }
 return Math.min(1,result)
}
