import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',U=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const EP=Date.UTC(1899,11,30);
const E=c=>({e:c});
const e=v=>v&&typeof v=='object';
const T=v=>{if(e(v))throw v;return v};
const F=x=>isFinite(x)?x:E('#NUM!');
const TB={TRUE:true,FALSE:false};
let m;
const X=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>typeof v=='number'?v:v===null?0:e(v)?v:typeof v=='boolean'?(v?1:0):((m=X.exec(v))?(m[2]?+m[1]/100:+m[1]):E('#VALUE!'));
const S=v=>typeof v=='string'?v:v===null?'':e(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):String(+v.toPrecision(15));
const B=v=>typeof v=='boolean'?v:e(v)?v:v===null?false:typeof v=='number'?v!==0:(TB[v.toUpperCase()]??E('#VALUE!'));
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const Z2=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const D=(a,b)=>{if(a===null)a=Z2(b);if(b===null)b=Z2(a);const r=R(a)-R(b);if(r)return r;if(typeof a=='string'){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||e(x)||R(x)!==R(v))continue;const o=D(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const K=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const A=s=>[s.charCodeAt(0)-64,+s.slice(1)];
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
const G={'=':o=>o==0,'<>':o=>o!=0,'<':o=>o<0,'>':o=>o>0,'<=':o=>o<=0,'>=':o=>o>=0};
function parse(src){
  const ts=[];let i=0;
  K.lastIndex=0;
  while(K.lastIndex<src.length&&(m=K.exec(src)))ts.push(m);
  const ex=b=>{
    let t=ts[i++],a;
    if(t[5]=='-'||t[5]=='+'){const o=t[5];a=['n',ex(6),o]}
    else if(t[5]=='('){a=ex(0);i++}
    else if(t[1])a=['l',+t[1]];
    else if(t[2])a=['l',t[2].slice(1,-1).replaceAll('""','"')];
    else if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(A);a=['g',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])],p===q]}
    else if(t[4]){const w=t[4].toUpperCase(),g=[];if(ts[i]?.[5]=='('){for(i++;ts[i]?.[5]!=')';ts[i]?.[5]==','&&i++)g.push(ex(0));i++;a=['f',w,g]}else{const z=TB[w];a=z===undefined?['m',w]:['l',z]}}
    else throw 0;
    while(ts[i]?.[5]=='%'){i++;a=['p',a]}
    while(P[ts[i]?.[5]]>=b){const o=ts[i++][5];a=['b',o,a,ex(P[o]+1)]}
    return a;
  };
  return ex(0);
}
function wb(text){
  const M={},Y=[],H=[];
  for(const line of text.split('\n')){
    if(!line)continue;
    const[ref,s]=line.split('\t'),x={},p=A(ref);
    x.v=s[0]=='='?parse(s.slice(1)):s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    if(s[0]=='='){Y.push([ref,p[0],p[1]]);H.push(x)}
    M[p[1]*32+p[0]]=x;
  }
  const J=(n,o)=>{const k=n[0];if(k=='g'){const q=n[1];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++){const x=M[r*32+c];if(x&&Array.isArray(x.v))o.push(x)}}else{const c=k=='f'?n[2]:k=='b'?[n[2],n[3]]:k=='n'||k=='p'?[n[1]]:[];for(const a of c)J(a,o)}};
  let T2=0;
  for(const f of H){
    T2++;const q=[];J(f.v,q);
    for(let w;w=q.pop();){if(w===f){f.c=1;break}if(w.t!==T2){w.t=T2;J(w.v,q)}}
  }
  const g=(c,r)=>{const x=M[r*32+c];if(!x)return null;if(!Array.isArray(x.v))return x.v;if(x.c)return E('#CIRC!');x.v=ye(x.v);if(x.v===null)x.v=0;return x.v};
  const Q=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(g(c,r));return o};
  const Z=a=>{const o=[];for(const n of a){const q=qq(n);for(const v of q?Q(q):[T(N(ev(n)))]){if(e(v))throw v;if(typeof v=='number')o.push(v)}}return o};
  const W=a=>Math.trunc(T(N(ev(a))));
  const ac=(a,l,h)=>a.length<l||a.length>h;
  const qq=n=>n[0]=='g'?n[1]:null;
  const TQ=(a,i)=>{const q=qq(a[i]);if(!q)throw E('#VALUE!');return q};
  const VM=(a,l,h)=>{if(ac(a,l,h))throw E('#VALUE!');const v=T(ev(a[0]));if(v===null)throw E('#N/A');return[v,TQ(a,1)]};
  const sd=(a,l)=>{if(ac(a,1,2))return E('#VALUE!');const t=T(S(ev(a[0])));const n=a.length==2?W(a[1]):1;if(n<0)return E('#VALUE!');return l?t.slice(0,n):t.slice(t.length-n)};
  const pt=(a,k)=>{if(ac(a,1,1))return E('#VALUE!');const n=Math.floor(T(N(ev(a[0]))));if(n<61||n>2958465)return E('#NUM!');const d=new Date(EP+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
  const O={
    SUM:a=>F(Z(a).reduce((s,v)=>s+v,0)),
    AVERAGE:a=>{const x=Z(a);return x.length?F(x.reduce((s,v)=>s+v,0)/x.length):E('#DIV/0!')},
    MIN:a=>{const x=Z(a);return x.length?Math.min(...x):0},
    MAX:a=>{const x=Z(a);return x.length?Math.max(...x):0},
    COUNT:a=>{let n=0;for(const x of a){const q=qq(x);if(q){for(const v of Q(q))if(typeof v=='number')n++;continue}const v=ye(x);if(typeof v=='number')n++;else if(typeof v=='boolean'||(typeof v=='string'&&X.test(v)))n++}return n},
    IF:a=>{if(ac(a,2,3))return E('#VALUE!');const c=T(B(ev(a[0])));return c?ev(a[1]):a.length==3?ev(a[2]):false},
    VLOOKUP:a=>{const[v,q]=VM(a,3,4);const c=W(a[2]);const ap=a.length==4?T(B(ev(a[3]))):true;if(c<1)return E('#VALUE!');if(c>q[2]-q[0]+1)return E('#REF!');const k=L(v,Q([q[0],q[1],q[0],q[3]]),ap?1:0);return k<0?E('#N/A'):g(q[0]+c-1,q[1]+k)},
    INDEX:a=>{if(ac(a,2,3))return E('#VALUE!');const q=TQ(a,0);let r=W(a[1]),c=1;if(a.length==3)c=W(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return E('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E('#REF!');return g(q[0]+c-1,q[1]+r-1)},
    MATCH:a=>{const[v,q]=VM(a,2,3);let t=1;if(a.length==3)t=Math.sign(W(a[2]));if(q[1]!=q[3]&&q[0]!=q[2])return E('#N/A');const k=L(v,Q(q),t);return k<0?E('#N/A'):k+1},
    CONCAT:a=>{let s='';for(const n of a){const q=qq(n);for(const v of q?Q(q):[ev(n)])s+=T(S(v))}return s},
    LEFT:a=>sd(a,1),RIGHT:a=>sd(a,0),
    LEN:a=>{if(ac(a,1,1))return E('#VALUE!');return T(S(ev(a[0]))).length},
    DATE:a=>{if(ac(a,3,3))return E('#VALUE!');const y=W(a[0]),m=W(a[1]),d=W(a[2]);if(y<1900||y>9999)return E('#NUM!');const s=(Date.UTC(y,m-1,d)-EP)/864e5;return!(s>=61&&s<=2958465)?E('#NUM!'):s},
    YEAR:a=>pt(a,0),MONTH:a=>pt(a,1),DAY:a=>pt(a,2),
  };
  const ye=n=>{try{return ev(n)}catch(z){return z}};
  function ev(n){
    const k=n[0];
    if(k=='l')return n[1];
    if(k=='g')return n[2]?g(n[1][0],n[1][1]):E('#VALUE!');
    if(k=='m')return E('#NAME?');
    if(k=='n'){if(n[2]=='+')return ev(n[1]);const x=T(N(ev(n[1])));return x==0?0:-x}
    if(k=='p')return T(N(ev(n[1])))/100;
    if(k=='f'){const f=O[n[1]];return f?f(n[2]):E('#NAME?')}
    const op=n[1],a=ye(n[2]),b=ye(n[3]);
    if(op=='&')return T(S(a))+T(S(b));
    const cp=G[op];
    if(cp){T(a);T(b);return cp(D(a,b))}
    const x=T(N(a)),y=T(N(b));
    if(op=='+'||op=='-'||op=='*')return F(op=='+'?x+y:op=='-'?x-y:x*y);
    if(op=='/')return y==0?E('#DIV/0!'):F(x/y);
    if(x==0&&y==0)return E('#NUM!');
    if(x==0&&y<0)return E('#DIV/0!');
    return F(x**y);
  }
  const fm=v=>typeof v=='object'?v?v.e:'0':typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):String(v);
  return Y.map(o=>o[0]+'\t'+fm(g(o[1],o[2]))+'\n').join('');
}
for(const id of readdirSync(I).sort()){
  const d=U+'/'+id;
  mkdirSync(d,{recursive:true});
  writeFileSync(d+'/values.txt',wb(readFileSync(I+'/'+id+'/workbook.txt','utf8')));
}
