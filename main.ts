import{readFileSync as R,writeFileSync as W,mkdirSync as M}from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
const E=c=>({e:c}),X=v=>v&&v.e;
const N=v=>typeof v=='number'?v:v==null?0:X(v)?v:typeof v=='boolean'?+v:(s=>{let p=s.endsWith('%');p&&(s=s.slice(0,-1));let n=Number(s);return s&&/^[\d.eE+-]+$/.test(s)&&/\d/.test(s)&&!isNaN(n)?n/(p?100:1):E('#VALUE!')})(v.trim());
const T=v=>typeof v=='string'?v:v==null?'':X(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):String(Number(v.toPrecision(15)));
const B=v=>typeof v=='boolean'?v:X(v)?v:v==null?false:typeof v=='number'?v!=0:(u=>u=='TRUE'?true:u=='FALSE'?false:E('#VALUE!'))(v.toUpperCase());
const J=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const Z=(a,b)=>a==null?(typeof b=='number'?0:typeof b=='string'?'':false):a;
const C=(a,b)=>{a=Z(a,b);b=Z(b,a);let x=J(a),y=J(b);if(x!=y)return x<y?-1:1;if(x==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){let x=l[k];if(x==null||X(x)||J(x)!=J(v))continue;let o=C(x,v);if(t==0){if(o==0)return k}else if(t>0?o<=0:o>=0)f=k;else break}return f};
const D=(y,m,d)=>Date.UTC(y,m-1,d)/864e5;
const EP=-25569,F2=v=>isFinite(v)?v:E('#NUM!');
const TK=/(?:([\d.]+)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z]\w*)|([<>=]+|[-+*/^&%(),]))/y;
const NEG=f=>()=>{let v=N(f());return X(v)?v:v==0?0:-v};
const PCT=f=>()=>{let v=N(f());return X(v)?v:v/100};
const Y=(o,a,b)=>{
  if(o=='&'){let s=T(a);if(X(s))return s;let t=T(b);return X(t)?t:s+t}
  if('=<><=>='.includes(o)){if(X(a))return a;if(X(b))return b;let c=C(a,b);return o=='='?c==0:o=='<>'?c!=0:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0}
  let x=N(a);if(X(x))return x;let y=N(b);if(X(y))return y;
  return o=='+'?F2(x+y):o=='-'?F2(x-y):o=='*'?F2(x*y):o=='/'?y==0?E('#DIV/0!'):F2(x/y):x==0&&y==0?E('#NUM!'):x==0&&y<0?E('#DIV/0!'):isNaN(x**y)?E('#NUM!'):F2(x**y);
};
function WB(txt){
  let cells=new Map(),ord=[],NM;
  function P(s){
    NM=[];
    let t=[],m,i=0;TK.lastIndex=0;
    while(TK.lastIndex<s.length&&(m=TK.exec(s)))t.push([...m]);
    const op=v=>t[i]?.[5]==v;
    const bin=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5])){let l=a,u=t[i++][5],r=n();a=()=>Y(u,l(),r())}return a};
    const prim=()=>{
      let x=t[i++];
      if(x[1])return()=>+x[1];
      if(x[2])return()=>x[2].slice(1,-1).replaceAll('""','"');
      if(x[3]){
        let z=x[3].replaceAll('$','').split(':').map(y=>[y.charCodeAt(0)-64,+y.slice(1)]),p=z[0],q=z[1]||p,r=[p[0],p[1],q[0],q[1]];
        NM.push(r);
        let f=()=>p[0]==q[0]&&p[1]==q[1]?V(p[0],p[1]):E('#VALUE!');
        f.q=r;
        return f;
      }
      if(x[4]){
        let w=x[4].toUpperCase();
        if(!op('('))return w=='TRUE'?()=>true:w=='FALSE'?()=>false:()=>E('#NAME?');
        let a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;
        return()=>{let f=F[w];return f?f(a):E('#NAME?')};
      }
      let e=cmp();i++;return e;
    };
    const un=()=>op('-')?(i++,NEG(un())):op('+')?(i++,un()):prim();
    const pc=()=>{let a=un();for(;op('%');i++)a=PCT(a);return a};
    const cmp=bin(bin(bin(bin(bin(pc,'^'),'*/'),'+-'),'&'),'=<><=>=');
    return cmp();
  }
  for(let l of txt.split('\n')){
    if(!l)continue;
    let[ref,s]=l.split('\t');
    let c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={ref,c,r};
    if(s[0]=='='){x.a=P(s.slice(1));x.n=NM;ord.push(x)}else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
    cells.set(r*32+c,x);
  }
  let Fs=[...cells.values()].filter(x=>x.a);
  let Cy=new Set();
  for(let f of Fs){
    let seen=new Set([f]),st=[];
    const ps=q=>{for(let g of Fs)if(g.c>=q[0]&&g.c<=q[2]&&g.r>=q[1]&&g.r<=q[3])st.push(g)};
    for(let q of f.n)ps(q);
    while(st.length){let x=st.pop();if(x===f){Cy.add(f);break}if(!seen.has(x)){seen.add(x);for(let q of x.n)ps(q)}}
  }
  const V=(c,r)=>{let x=cells.get(r*32+c);if(!x)return null;if(!x.a)return x.v;if(Cy.has(x))return E('#CIRC!');if(x.w===undefined)x.w=x.a();return x.w};
  const RA=q=>{let o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(V(c,r));return o};
  const A=(a,f)=>{for(let n of a){for(let v of n.q?RA(n.q):[n()]){let r=f(v,n.q);if(r!==undefined)return r}}};
  const G=a=>{let o=[];let e=A(a,(v,q)=>{if(X(v))return v;let n=q?v:N(v);if(X(n))return n;if(typeof n=='number')o.push(n)});return e||o};
  const WN=(a,i)=>{let v=N(a[i]());return X(v)?v:Math.trunc(v)};
  const S2=(a,l)=>{let t=T(a[0]());if(X(t))return t;let n=a.length>1?WN(a,1):1;if(X(n))return n;if(n<0)return E('#VALUE!');return l?t.slice(0,n):n==0?'':t.slice(-n)};
  const P2=(a,k)=>{let n=N(a[0]());if(X(n))return n;n=Math.floor(n);if(n<61||n>2958465)return E('#NUM!');let q=new Date((n+EP)*864e5);return k==0?q.getUTCFullYear():k==1?q.getUTCMonth()+1:q.getUTCDate()};
  const LU=(a,f)=>{let v=a[0]();if(X(v))return v;if(v==null)return E('#N/A');let q=a[1].q;if(!q)return E('#VALUE!');return f(v,q)};
  const F={
    SUM:a=>{let x=G(a);return X(x)?x:F2(x.reduce((s,v)=>s+v,0))},
    AVERAGE:a=>{let x=G(a);return X(x)?x:x.length?F2(x.reduce((s,v)=>s+v,0)/x.length):E('#DIV/0!')},
    MIN:a=>{let x=G(a);return X(x)?x:x.length?Math.min(...x):0},
    MAX:a=>{let x=G(a);return X(x)?x:x.length?Math.max(...x):0},
    COUNT:a=>{let n=0;A(a,(v,q)=>{if(typeof v=='number')n++;else if(!q&&(typeof v=='boolean'||typeof v=='string'&&!X(N(v))))n++});return n},
    IF:a=>{let c=B(a[0]());return X(c)?c:c?a[1]():a[2]?a[2]():false},
    VLOOKUP:a=>LU(a,(v,q)=>{let c=WN(a,2);if(X(c))return c;let p=a.length>3?B(a[3]()):true;if(X(p))return p;if(c<1)return E('#VALUE!');if(c>q[2]-q[0]+1)return E('#REF!');let k=L(v,RA([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?E('#N/A'):V(q[0]+c-1,q[1]+k)}),
    INDEX:a=>{let q=a[0].q;if(!q)return E('#VALUE!');let r=WN(a,1);if(X(r))return r;let c=1;if(a.length>2)c=WN(a,2);else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(X(c))return c;if(r<1||c<1)return E('#VALUE!');if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E('#REF!');return V(q[0]+c-1,q[1]+r-1)},
    MATCH:a=>LU(a,(v,q)=>{let t=1;if(a.length>2){t=WN(a,2);if(X(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return E('#N/A');let k=L(v,RA(q),t);return k<0?E('#N/A'):k+1}),
    CONCAT:a=>{let s='';let e=A(a,v=>{let t=T(v);if(X(t))return t;s+=t});return e||s},
    LEFT:a=>S2(a,1),RIGHT:a=>S2(a,0),
    LEN:a=>{let t=T(a[0]());return X(t)?t:t.length},
    DATE:a=>{let p=[];for(let i=0;i<3;i++){let x=WN(a,i);if(X(x))return x;p.push(x)}if(p[0]<1900||p[0]>9999)return E('#NUM!');let s=D(p[0],p[1],1)+p[2]-1-EP;return s<61||s>2958465?E('#NUM!'):s},
    YEAR:a=>P2(a,0),MONTH:a=>P2(a,1),DAY:a=>P2(a,2),
  };
  return ord.map(x=>{let v=V(x.c,x.r);return x.ref+'\t'+(X(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):v==null?'0':v+'')+'\n'}).join('');
}
for(let k=1;k<11;k++){
  let id='i'+('00'+k).slice(-3),i=I+'/'+id,o=O+'/'+id;
  M(o,{recursive:true});
  W(o+'/values.txt',WB(R(i+'/workbook.txt','utf8')));
}
