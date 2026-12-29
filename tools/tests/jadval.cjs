// Pinyin jadvali: bo'g'inlar, ohang belgisi, izohlar va ohang chizig'i
const assert=require('assert'),path=require('path');const window={},fs=require('fs');new Function('window','innerWidth',fs.readFileSync(path.join(__dirname,'../../hsk-xotira/js/jadval.js'),'utf8'))(window,1000);const J=window.HSKJadval;
assert.equal(J.ALL.length,Object.keys(J.S).length);assert.equal(new Set(J.ALL.map(c=>c.s)).size,J.ALL.length);assert(J.ALL.length>=395);
for(const [i,f,s] of [['j','v','ju'],['x','van','xuan'],['n','v','nv'],['zh','-i','zhi'],['','uen','' ],['','un','wen'],['','iu','you'],['l','ve','lve'],['q','iong','qiong'],['b','ong',null],['j','u',null],['zh','i',null],['f','i',null]])if(s!=='')assert.equal(J.spell(i,f),s,i+f);
for(const [s,t,r] of [['liu',4,'liù'],['gui',4,'guì'],['hao',3,'hǎo'],['dou',1,'dōu'],['lve',4,'lüè'],['nv',3,'nǚ'],['xue',2,'xué'],['zhuang',1,'zhuāng'],['ma',5,'ma']])assert.equal(J.mark(s,t),r);
let n=0;for(const c of J.ALL){assert(J.TI[c.i]&&J.TI[c.i].length===4,c.i);assert(J.TF[c.f]&&J.TF[c.f].length===4,c.f);const T=Object.keys(J.S[c.s]);assert(T.length);for(const t of T){const x=J.item(c.s,t);assert(/^[1-5]$/.test(t)&&/^[\u3400-\u9fff]$/.test(x.c),c.s+t);assert(x.say.includes(x.c));if(x.m)assert.equal(x.m.length,3);n++}}
const mk=f=>{const sr=16000,N=sr*0.8,d=new Float32Array(N+sr*0.4);let ph=0;for(let i=0;i<N;i++){const x=i/N;ph+=2*Math.PI*f(x)/sr;d[i+3200]=Math.min(1,x*20,(1-x)*20)*(0.4*Math.sin(ph)+0.3*Math.sin(2*ph))}return d};
const g=(f,t)=>J.fit(J.pitch(mk(f),16000),t);let a=g(x=>200,1);assert(Math.max(...a)-Math.min(...a)<0.3);a=g(x=>150+80*x,2);assert(a[15]-a[0]>1.5);a=g(x=>x<.5?130-50*x:105+90*(x-.5),3);assert(a[0]>a[6]&&a[15]>a[6]);a=g(x=>280-140*x,4);assert(a[0]-a[15]>2);assert.equal(J.pitch(new Float32Array(16000),16000),null);
// Test bo'limlari
for(const x of J.SC){const c=Object.keys(J.cells([x.k]));assert(c.length>=30,x.k+c.length);const K=J.deal([x.k],30);assert.equal(K.length,30);assert.equal(new Set(K.map(k=>k[0])).size,30);assert(K.every(k=>c.includes(k[0])&&J.item(k[0],k[1])&&k[1]<5))}
assert(!Object.keys(J.cells(['j'])).some(s=>!/^[jqx]/.test(s)));
console.log('PASS jadval: '+J.ALL.length+' bo‘g‘in, '+n+' ohang, izohlar, ohang chizig‘i, test bo‘limlari');
