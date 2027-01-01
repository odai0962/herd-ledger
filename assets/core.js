'use strict';
/* الأساس المشترك: تخزين، توقيع، مزامنة، هوية المحل */
const ROOT=new URL('..',document.currentScript.src).href;
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"'`]/g,c=>'&#'+c.charCodeAt()+';');
const clone=o=>JSON.parse(JSON.stringify(o));
const uid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>(b%36).toString(36)).join('');
const num=v=>{const n=parseFloat(String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫,]/,'.'));return isFinite(n)?n:0};
const jod=n=>(Math.round((+n||0)*100)/100).toFixed(2);
const str=(v,n=60)=>String(v??'').slice(0,n);
const phone=v=>{let p=String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g,'').replace(/^00/,'');if(/^07\d{8}$/.test(p))p='962'+p.slice(1);return p.slice(0,15)};
const wa=(p,t)=>`https://wa.me/${phone(p)}?text=${encodeURIComponent(t)}`;
const day=(t=Date.now())=>{const d=new Date(t);return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const LOC='ar-JO-u-nu-latn',fdate=(t,o={day:'numeric',month:'long'})=>new Date(typeof t=='string'?t+'T12:00':t).toLocaleDateString(LOC,o),ftime=t=>new Date(t).toLocaleTimeString(LOC,{hour:'numeric',minute:'2-digit'});

/* أيقونات */
const IC={plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',check:'<path d="M20 6 9 17l-5-5"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',trash:'<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',edit:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',qr:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h2v2M21 15v.01M15 21h.01M19 19h2v2M12 3v5a1 1 0 0 1-1 1M3 12h5M12 12h3M12 16v5M19 12h2"/>',palette:'<path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.7 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1a1.6 1.6 0 0 1 1.6-1.7h2c3 0 5.6-2.5 5.6-5.6C22 6 17.5 2 12 2z"/><path d="M13.5 6.5h.01M17.5 10.5h.01M8.5 7.5h.01M6.5 12.5h.01"/>',gear:'<path d="M4 6h8M18 6h2M4 12h2M12 12h8M4 18h8M18 18h2"/><circle cx="15" cy="6" r="2.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15" cy="18" r="2.5"/>',phone:'<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6.5V12l3.5 2"/>',ext:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',copy:'<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',down:'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',lock:'<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',print:'<path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/>',bag:'<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"/>',food:'<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',warn:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01"/>',play:'<path d="m7 4 13 8-13 8V4z" fill="currentColor"/>',pause:'<path d="M7 5h3v14H7zM14 5h3v14h-3z" fill="currentColor"/>',users:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/><circle cx="9" cy="7" r="4"/>',chart:'<path d="M3 3v18h18M18 17V9M13 17V5M8 17v-3"/>',tag:'<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4zM7.5 7.5h.01"/>',cal:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',shot:'<path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6"/>',scale:'<circle cx="12" cy="5" r="3"/><path d="M6.5 8a2 2 0 0 0-1.9 1.5l-2.5 9A2 2 0 0 0 4 21h16a2 2 0 0 0 1.9-2.5l-2.5-9A2 2 0 0 0 17.5 8Z"/>',gym:'<path d="M6.5 6v12M17.5 6v12M3 9v6M21 9v6M6.5 12h11"/>',car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',share:'<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13"/>',back:'<path d="m9 18 6-6-6-6"/>',next:'<path d="m15 18-6-6 6-6"/>',msg:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',gem:'<path d="M6 3h12l4 6-10 13L2 9ZM11 3 8 9l4 13 4-13-3-6M2 9h20"/>',refresh:'<path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"/>',timer:'<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z"/>',home:'<path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'};
const ic=(n,s=20)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]||''}</svg>`;

/* تخزين على الجهاز */
const kv=(()=>{let p;const db=()=>p??=new Promise((ok,no)=>{const r=indexedDB.open('shops',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const tx=async(m,f)=>{const s=(await db()).transaction('kv',m).objectStore('kv');const r=f(s);return new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},rg=p=>IDBKeyRange.bound(p,p+'\uffff');
 return{get:k=>tx('readonly',s=>s.get(k)),set:(k,v)=>tx('readwrite',s=>s.put(v,k)),del:k=>tx('readwrite',s=>s.delete(k)),wipe:p=>tx('readwrite',s=>s.delete(rg(p))),
  all:async p=>{const[k,v]=[await tx('readonly',s=>s.getAllKeys(rg(p))),await tx('readonly',s=>s.getAll(rg(p)))];return k.map((x,i)=>[x.slice(p.length),v[i]])}}})();

/* تشفير */
const TE=new TextEncoder,TD=new TextDecoder,SC=crypto.subtle;
const b64=b=>{b=new Uint8Array(b);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'')};
const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const rnd=n=>crypto.getRandomValues(new Uint8Array(n)),sha=async s=>new Uint8Array(await SC.digest('SHA-256',typeof s=='string'?TE.encode(s):s));
const EC={name:'ECDSA',namedCurve:'P-256'},SG={name:'ECDSA',hash:'SHA-256'};
const idOf=async p=>b64(await sha(p)).replace(/[-_]/g,'x').slice(0,12);
const verKey=p=>{const[x,y]=p.split('.');return SC.importKey('jwk',{kty:'EC',crv:'P-256',x,y,ext:true},EC,false,['verify'])};
const aesKey=raw=>SC.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
const seal=async(key,aad,o)=>{const iv=rnd(12);return{iv:b64(iv),ct:b64(await SC.encrypt({name:'AES-GCM',iv,additionalData:TE.encode(aad)},key,TE.encode(JSON.stringify(o))))}};
const unseal=async(key,aad,m)=>JSON.parse(TD.decode(await SC.decrypt({name:'AES-GCM',iv:un(m.iv),additionalData:TE.encode(aad)},key,un(m.ct))));
const passKey=async(pass,salt)=>SC.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},await SC.importKey('raw',TE.encode(pass.normalize('NFKC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);

/* عميل MQTT صغير، بيستنى تأكيد الوصول */
/* الأول بيخزّن آخر نسخة، والثاني بس بيوصّل التعديل الفوري */
const BROKERS=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'],KEEP=BROKERS[0];
class Mq{
 constructor(url,subs,onmsg,onstate){Object.assign(this,{url,subs,onmsg,onstate,out:new Map,ack:new Map,seen:new Map,pid:1,ok:false,wait:1200});this.go()}
 s(t){const b=TE.encode(t);return[b.length>>8,b.length&255,...b]}
 pkt(t,...parts){let n=parts.reduce((a,p)=>a+p.length,0),l=[];const tot=n;do{const d=n%128;n=n>>7;l.push(n?d|128:d)}while(n);const o=new Uint8Array(1+l.length+tot);o[0]=t;o.set(l,1);let k=1+l.length;for(const p of parts){o.set(p,k);k+=p.length}this.ws.send(o)}
 go(){let w;try{w=this.ws=new WebSocket(this.url,'mqtt')}catch{return}w.binaryType='arraybuffer';let buf=new Uint8Array;
  w.onopen=()=>this.pkt(16,[...this.s('MQTT'),4,2,0,50,...this.s('sh'+uid()+uid())]);
  w.onmessage=e=>{const a=new Uint8Array(e.data),m=new Uint8Array(buf.length+a.length);m.set(buf);m.set(a,buf.length);buf=m;
   for(;;){if(buf.length<2)return;let n=0,k=1,s=0,b;do{if(k>=buf.length)return;b=buf[k++];n+=(b&127)<<s;s+=7}while(b&128);if(buf.length<k+n)return;const h=buf[0],body=buf.slice(k,k+n);buf=buf.slice(k+n);this.on(h>>4,body)}};
  w.onclose=()=>{const was=this.ok;this.ok=this.conn=false;this.ack.clear();clearInterval(this.t);if(this.dead)return;if(was)this.onstate(this);setTimeout(()=>this.go(),this.wait=Math.min(this.wait*2,45000))}}
 on(t,b){
  if(t==2&&b[1]==0){this.conn=true;this.pkt(130,[0,1],...this.subs.map(s=>[...this.s(s),0]));this.t=setInterval(()=>this.ws.readyState==1&&this.pkt(192,[]),30000)}
  else if(t==9){this.ok=true;this.wait=1200;this.seen.clear();this.onstate(this,true);for(const k of this.out.keys())this.pub(k)}
  else if(t==4){const a=this.ack.get(b[0]*256+b[1]);this.ack.delete(b[0]*256+b[1]);if(a&&this.out.get(a[0])===a[1])this.out.delete(a[0]);this.onstate(this)}
  else if(t==3){const n=b[0]*256+b[1];this.onmsg(TD.decode(b.subarray(2,2+n)),TD.decode(b.subarray(2+n)))}}
 pub(k){const v=this.out.get(k),id=this.pid=this.pid%65000+1;this.ack.set(id,[k,v]);this.pkt(0x33,this.s(k),[id>>8,id&255],TE.encode(v))}
 send(k,v){this.out.set(k,v);if(this.ok)this.pub(k)}
 sub(a){this.subs=[...new Set([...this.subs,...a])];if(this.conn)this.pkt(130,[0,2],...a.map(s=>[...this.s(s),0]))}
 stop(){this.dead=true;this.ws?.close()}
}

/* خزنة المفاتيح موقّعة، ومعها سجل الدخول بالإيميل */
const vaultText=m=>`v|${m.v}|${m.ct}`+(m.lg?'|'+m.lg:'');

/* المحل */
class Shop{
 constructor(app,id,seed,norm){Object.assign(this,{app,id,norm:norm||(x=>x),pub:seed,pv:0,recs:new Map,rv:new Map,imgs:new Map,nets:[],ls:new Set,q:Promise.resolve(),state:'off',extra:{}});
  if(id){this.bcst=new BroadcastChannel('shops:'+app+':'+id);this.bcst.onmessage=e=>this.other(e.data)}}
 k(s){return`${this.app}:${this.id}:${s}`}
 on(f){this.ls.add(f);return this}
 emit(k,x){this.ls.forEach(f=>f(k,x))}
 async load(){if(!this.id)return this;for(const[h,d]of await kv.all(this.k('i:')))this.imgs.set(h,d);const p=await kv.get(this.k('p'));if(p)await this.takePub(p,true);
  if(this.aes)for(const[r,m]of await kv.all(this.k('r:')))await this.takeRec(r,m,true);return this}
 async other({k,x}){if(k=='p'){const m=await kv.get(this.k('p'));if(m&&await this.takePub(m,true))this.emit('pub')}
  else if(k=='i'){this.imgs.set(x,await kv.get(this.k('i:'+x)));this.emit('img')}
  else if(k=='r'&&this.aes){const m=await kv.get(this.k('r:'+x));if(m&&await this.takeRec(x,m,true))this.emit('rec',x)}}
 async takePub(m,trust){if(!m||!(m.v>this.pv))return false;if(!trust){if(await idOf(m.pub)!=this.id)return false;if(!await SC.verify(SG,await verKey(m.pub),un(m.sig),TE.encode(`p|${m.v}|${m.data}`)))return false}
  if(!(m.v>this.pv))return false;this.pub=this.norm(JSON.parse(m.data));this.pv=m.v;this.pm=m;this.pk=m.pub;if(!trust)await kv.set(this.k('p'),m);return true}
 async takeRec(r,m,trust){if(!(m.v>(this.rv.get(r)||0)))return false;let d;try{d=await unseal(this.aes,`r/${r}|${m.v}`,m)}catch{return false}
  if(!(m.v>(this.rv.get(r)||0)))return false;this.rv.set(r,m.v);if(d)this.recs.set(r,d);else this.recs.delete(r);if(!trust)await kv.set(this.k('r:'+r),m);return true}
 connect(subs){if(this.nets.length||!this.id)return this;const base=`shops2/${this.app}/${this.id}/`;this.base=base;
  this.nets=BROKERS.map(u=>new Mq(u,subs.map(s=>base+s),(t,m)=>this.recv(u,t.slice(base.length),m),(n,up)=>{if(up&&this.sign&&n.url==KEEP)setTimeout(()=>this.heal(n),2600);this.stat()}));return this}
 stat(){const n=this.nets.find(n=>n.url==KEEP),s=!n?.ok?'off':n.out.size?'save':'live';if(s!=this.state){this.state=s;this.emit('state',s)}}
 async recv(u,t,raw){try{const n=this.nets.find(n=>n.url==u);if(!raw)return;
  if(t.startsWith('i/')){const h=t.slice(2);n?.seen.set(t,1);if(this.imgs.has(h)||b64(await sha(raw)).slice(0,16)!=h||!/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(raw))return;this.imgs.set(h,raw);await kv.set(this.k('i:'+h),raw);this.emit('img');return}
  const m=JSON.parse(raw);n?.seen.set(t,m.v);
  if(t=='p'){if(await this.takePub(m)){this.emit('pub')}}
  else if(t.startsWith('r/')){if(this.aes&&await this.takeRec(t.slice(2),m))this.emit('rec',t.slice(2))}
  else if(t=='v'){if(await idOf(m.pub)==this.id&&await SC.verify(SG,await verKey(m.pub),un(m.sig),TE.encode(vaultText(m))))this.onvault?.(m)}
  else for(const p in this.extra)if(t.startsWith(p))await this.extra[p](t.slice(p.length),m)}catch{}}
 send(t,v){this.nets.forEach(n=>n.send(this.base+t,v));this.stat()}
 /* أي شي ناقص عند الوسيط بينبعت من جديد */
 heal(n){if(!n.ok)return;const need=(t,v,m)=>{if((n.seen.get(t)||0)<v&&!n.out.has(this.base+t))n.send(this.base+t,typeof m=='string'?m:JSON.stringify(m))};
  if(this.pm)need('p',this.pv,this.pm);if(this.vault)need('v',this.vault.v,this.vault);if(this.vault?.lg){const[t,m]=JSON.parse(this.vault.lg);if(!n.out.has(t))n.send(t,JSON.stringify(m))}
  for(const h of new Set((JSON.stringify(this.pub)+JSON.stringify([...this.recs.values()])).match(/i:[\w-]{16}/g)||[]))if(this.imgs.has(h.slice(2)))need('i/'+h.slice(2),1,this.imgs.get(h.slice(2)));
  kv.all(this.k('r:')).then(a=>a.forEach(([r,m])=>need('r/'+r,m.v,m)));this.onheal?.(need);this.stat()}
 sig(s){return SC.sign(SG,this.sign,TE.encode(s)).then(b64)}
 save(){this.pv=Math.max(Date.now(),this.pv+1);const v=this.pv,data=JSON.stringify(this.pub);return this.q=this.q.then(async()=>{const m={v,pub:this.pk,data,sig:await this.sig(`p|${v}|${data}`)};if(v>=this.pv)this.pm=m;await kv.set(this.k('p'),m);this.bcst.postMessage({k:'p'});this.send('p',JSON.stringify(m))})}
 put(r,d){const v=Math.max(Date.now(),(this.rv.get(r)||0)+1);this.rv.set(r,v);if(d)this.recs.set(r,d);else this.recs.delete(r);const snap=d?clone(d):null;
  return this.q=this.q.then(async()=>{const m={v,...await seal(this.aes,`r/${r}|${v}`,snap)};await kv.set(this.k('r:'+r),m);this.bcst.postMessage({k:'r',x:r});this.send('r/'+r,JSON.stringify(m))})}
 del(r){return this.put(r,null)}
 async addImg(file,{w=720,h=540,fit='cover',q=.72,png=false}={}){const d=await shrink(file,{w,h,fit,q,png}),x=b64(await sha(d)).slice(0,16);this.imgs.set(x,d);await kv.set(this.k('i:'+x),d);this.bcst?.postMessage({k:'i',x});this.send('i/'+x,d);return'i:'+x}
 src(r){r=String(r||'');if(r.startsWith('i:'))return this.imgs.get(r.slice(2))||'';if(/^(data:image\/|https:\/\/)/.test(r))return r;return/^assets\/[\w./-]+$/.test(r)?ROOT+r:''}
 link(p=''){return`${ROOT}?s=${this.id}${p}`}
}
async function shrink(file,{w,h,fit,q,png}){const b=await createImageBitmap(file),c=document.createElement('canvas'),x=c.getContext('2d');
 if(fit=='cover'){const s=Math.max(w/b.width,h/b.height),k=Math.min(1,1/s);c.width=Math.round(w*k);c.height=Math.round(h*k);const S=s*k;x.drawImage(b,(c.width-b.width*S)/2,(c.height-b.height*S)/2,b.width*S,b.height*S)}
 else{const s=Math.min(1,w/b.width,h/b.height);c.width=Math.max(1,b.width*s);c.height=Math.max(1,b.height*s);x.drawImage(b,0,0,c.width,c.height)}
 return png?c.toDataURL('image/png'):c.toDataURL('image/jpeg',q)}
const pickFile=(cam)=>new Promise(ok=>{const f=Object.assign(document.createElement('input'),{type:'file',accept:'image/*'});if(cam)f.capture='environment';f.onchange=()=>ok(f.files[0]);f.click()});
const loadImg=s=>new Promise(ok=>{if(!s)return ok(null);const i=new Image;i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=s});

/* الصفحة العامة: محل محدد بالرابط، أو محل هالجهاز، أو المثال */
async function openPublic({app,seed,norm,subs=['p','i/+'],extra={}}){const q=new URLSearchParams(location.search);let id=(q.get('s')||'').replace(/\W/g,'').slice(0,12);
 if(!id&&!q.has('demo')){const me=await kv.get(app+':me').catch(()=>0);if(me){id=me.id;q.set('s',id);history.replaceState(null,'',location.pathname+'?'+q+location.hash)}}
 const s=new Shop(app,id,seed,norm);s.demo=!id;Object.assign(s.extra,extra);if(!id)return s;await s.load();if(q.has('preview')){s.preview=true;document.documentElement.style.scrollbarWidth='none';return s}s.connect(subs);
 if(!s.pv){await new Promise(ok=>{let t=setTimeout(async()=>{try{const r=await fetch(ROOT+'shops/'+id+'.json');if(r.ok&&await s.takePub(await r.json()))return ok()}catch{}t=setTimeout(ok,4000)},5000);s.on(k=>{if(k=='pub'){clearTimeout(t);ok()}})})}
 s.missing=!s.pv;return s}

/* الهوية */
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),hex=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const lum=h=>{const[r,g,b]=rgb(h).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return.2126*r+.7152*g+.0722*b},cr=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const okColor=c=>/^#[\da-f]{6}$/i.test(c||'')?c:'#23272e';
const shades=c=>{c=okColor(c);let ink=c;while(cr(ink,'#ffffff')<4.6)ink=hex(rgb(ink).map(v=>v*.94));let lite=c;while(cr(lite,'#101214')<5)lite=hex(rgb(lite).map(v=>v+(255-v)*.08+1));return{brand:c,on:cr(c,'#ffffff')>=3.4?'#ffffff':'#14171a',ink,lite}};
function applyBrand(b,shop){const s=shades(b.color),r=document.documentElement.style;r.setProperty('--brand',s.brand);r.setProperty('--on',s.on);r.setProperty('--brand-ink',s.ink);r.setProperty('--brand-lite',s.lite);
 let l=$('link[rel=icon]');if(!l){l=document.createElement('link');l.rel='icon';document.head.append(l)}l.href=shop.src(b.logo)||'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${s.brand}"/><text x="32" y="44" font-family="sans-serif" font-size="34" font-weight="700" text-anchor="middle" fill="${s.on}">${esc([...b.name][0]||'')}</text></svg>`)}
const logo=(b,shop,c='')=>{const s=shop.src(b.logo);return`<span class="logo ${s?'im':''} ${c}">${s?`<img src="${esc(s)}" alt="">`:`<b>${esc([...(b.name||'؟').replace(/^(محل|مطعم|مغسلة|مزرعة|نادي|جيم|مجوهرات)\s+/,'')][0]||'؟')}</b>`}</span>`};
const normBrand=(b={},d)=>({name:str(b.name,40)||d.name,tag:str(b.tag,90),color:okColor(b.color||d.color),logo:str(b.logo,120),cover:str(b.cover,120)||d.cover,phone:phone(b.phone),addr:str(b.addr,80),from:/^\d\d:\d\d$/.test(b.from)?b.from:'',to:/^\d\d:\d\d$/.test(b.to)?b.to:''});
const isOpen=b=>{if(!b.from||!b.to)return null;const n=new Date,m=n.getHours()*60+n.getMinutes(),[a,z]=[b.from,b.to].map(t=>+t.slice(0,2)*60+ +t.slice(3));return a<z?m>=a&&m<z:m>=a||m<z};
const h12=t=>{if(!t)return'';let[h,m]=t.split(':').map(Number);return`${h%12||12}${m?':'+String(m).padStart(2,'0'):''} ${h<12?'الصبح':h<17?'الظهر':'المسا'}`};
async function colorOf(src){const i=await loadImg(src);if(!i)return null;const c=document.createElement('canvas'),n=64;c.width=c.height=n;const x=c.getContext('2d');x.drawImage(i,0,0,n,n);const d=x.getImageData(0,0,n,n).data,B={};let dark=0,all=0;
 for(let p=0;p<d.length;p+=4){if(d[p+3]<140)continue;const[r,g,b]=[d[p],d[p+1],d[p+2]],mx=Math.max(r,g,b),mn=Math.min(r,g,b),s=mx?(mx-mn)/mx:0;all++;if(mx<60)dark++;if(s<.28||mx<50||(mx>245&&s<.35))continue;const D=mx-mn,h=mx==r?((g-b)/D+6)%6:mx==g?(b-r)/D+2:(r-g)/D+4,k=Math.round(h*4)%24;(B[k]??=[0,0,0,0]);B[k][0]+=r*s;B[k][1]+=g*s;B[k][2]+=b*s;B[k][3]+=s}
 const t=Object.values(B).sort((a,b)=>b[3]-a[3])[0];return t&&t[3]>all*.02?hex(t.slice(0,3).map(v=>v/t[3])):dark?'#1d2126':null}

/* واجهة */
function toast(t,undo){let e=$('#toast');if(!e){e=document.createElement('div');e.id='toast';e.setAttribute('role','status');document.body.append(e)}e.innerHTML=`<span>${esc(t)}</span>${undo?'<button>تراجع</button>':''}`;if(undo)$('button',e).onclick=()=>{undo();e.classList.remove('on')};const D=$$('dialog[open]').pop();(D||document.body).append(e);requestAnimationFrame(()=>e.classList.add('on'));clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),undo?6000:2600)}
function sheet(html,{wide,cls='',onsubmit,onclose}={}){const d=document.createElement('dialog');d.className='sheet '+(wide?'wide ':'')+cls;d.innerHTML=`<div class="sh-in">${html}</div>`;document.body.append(d);
 d.addEventListener('close',()=>{const t=$('#toast');if(t&&d.contains(t))document.body.append(t);d.remove();onclose?.()});d.addEventListener('click',e=>{if(e.target==d||e.target.closest('[data-close]'))d.close()});
 const f=$('form',d);if(f)f.onsubmit=async e=>{e.preventDefault();const b=$('[type=submit],button:not([type])',f);if(b)b.disabled=true;try{const r=await onsubmit?.(Object.fromEntries(new FormData(f)),f,d);if(r)toast(r);else d.close()}finally{if(b)b.disabled=false}};d.showModal();return d}
const ask=(t,sub='',yes='نعم',danger)=>new Promise(ok=>{let r=false;const d=sheet(`<form class="ask"><h2>${esc(t)}</h2>${sub?`<p>${esc(sub)}</p>`:''}<div class="row"><button class="btn ${danger?'bad':''}">${esc(yes)}</button><button type="button" class="btn ghost" data-close>إلغاء</button></div></form>`,{onsubmit:()=>{r=true},onclose:()=>ok(r)})});
const head=t=>`<header class="sh-h"><h2>${esc(t)}</h2><button type="button" class="icb" data-close aria-label="سكّر">${ic('x')}</button></header>`;
const copy=async t=>{try{await navigator.clipboard.writeText(t);toast('انتسخ')}catch{prompt('انسخ:',t)}};

/* الأكواد: كود وعليه لوغو المحل */
function drawQR(x,text,X,Y,S,{ink='#14171a',eye=ink,img,mono,brand,on,plain}={}){const q=qrcode(0,plain?'M':'Q');q.addData(text);q.make();const n=q.getModuleCount(),u=Math.floor(S/n);X+=Math.round((S-u*n)/2);Y+=Math.round((S-u*n)/2);S=u*n;const R=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r);x.fill()};x.fillStyle=ink;
 const hole=plain?0:Math.floor(n*.2)|1,h0=(n-hole)/2,fin=(r,c)=>(r<7&&(c<7||c>=n-7))||(r>=n-7&&c<7);
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c)&&!fin(r,c)&&!(r>=h0&&r<h0+hole&&c>=h0&&c<h0+hole))x.fillRect(Math.floor(X+c*u),Math.floor(Y+r*u),Math.ceil(u),Math.ceil(u));
 for(const[r,c]of[[0,0],[0,n-7],[n-7,0]]){const a=X+c*u,b=Y+r*u;x.fillStyle=ink;R(a,b,7*u,7*u,1.1*u);x.fillStyle='#fff';R(a+u,b+u,5*u,5*u,.6*u);x.fillStyle=eye;R(a+2*u,b+2*u,3*u,3*u,.4*u)}
 const L=hole*u*.84,l=X+S/2-L/2,t=Y+S/2-L/2;if(plain)return;if(img){const k=Math.min(L/img.width,L/img.height);x.drawImage(img,X+S/2-img.width*k/2,Y+S/2-img.height*k/2,img.width*k,img.height*k)}else if(mono){x.fillStyle=brand;R(l,t,L,L,L*.26);x.fillStyle=on;x.font=`700 ${L*.56}px "IBM Plex Sans Arabic"`;x.textAlign='center';x.textBaseline='middle';x.fillText(mono,X+S/2,Y+S/2+L*.03)}}
async function qrCanvas(shop,text,S=720){const b=shop.pub.brand,s=shades(b.color),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,S,S);await document.fonts.ready;drawQR(x,text,S*.07,S*.07,S*.86,{eye:s.ink,img:await loadImg(shop.src(b.logo)),mono:[...b.name][0],brand:s.brand,on:s.on});return c}
/* بطاقة جاهزة للطباعة */
async function poster(shop,{url,title,sub,badge,W=1050,H=badge?1560:1480}){const b=shop.pub.brand,s=shades(b.color),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),li=await loadImg(shop.src(b.logo)),F='"IBM Plex Sans Arabic",sans-serif';await Promise.all([document.fonts.load('700 40px "IBM Plex Sans Arabic"','ع'),document.fonts.load('500 40px "IBM Plex Sans Arabic"','ع')]);
 x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.fillStyle=s.brand;x.fillRect(0,0,W,H);const RR=(a,b,w,h,r)=>{x.beginPath();x.roundRect(a,b,w,h,r)};
 const fit=(t,z,w,mw)=>{do{x.font=`${w} ${z}px ${F}`;z-=2}while(x.measureText(t).width>mw&&z>18)};
 const L=170;x.fillStyle='#fff';RR(W/2-L/2,84,L,L,44);x.fill();if(li){const k=Math.min((L-36)/li.width,(L-36)/li.height);x.drawImage(li,W/2-li.width*k/2,84+L/2-li.height*k/2,li.width*k,li.height*k)}else{x.fillStyle=s.ink;x.font=`700 96px ${F}`;x.fillText([...b.name][0],W/2,84+L/2+6)}
 x.fillStyle=s.on;fit(b.name,58,700,W-160);x.fillText(b.name,W/2,316);
 const P=W-250,py=400;x.fillStyle='#fff';RR(125,py,P,P+(badge?96:0),56);x.fill();drawQR(x,url,125+58,py+58,P-116,{eye:s.ink,img:li,mono:[...b.name][0],brand:s.brand,on:s.on});
 x.textAlign='center';x.textBaseline='middle';if(badge){x.fillStyle='#14171a';fit(badge,54,700,P-80);x.fillText(badge,W/2,py+P+26)}
 const ty=py+P+(badge?96:0)+92;x.fillStyle=s.on;fit(title,62,700,W-150);x.fillText(title,W/2,ty);if(sub){x.globalAlpha=.86;fit(sub,36,500,W-170);x.fillText(sub,W/2,ty+66);x.globalAlpha=1}
 return c}
const saveCanvas=(c,n)=>c.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)});
function printCanvases(cs,cols=1){let p=$('#print');if(!p){p=document.createElement('div');p.id='print';document.body.append(p)}p.innerHTML='';p.style.setProperty('--c',cols);cs.forEach(c=>{const i=new Image;i.src=c.toDataURL('image/png');p.append(i)});Promise.all($$('img',p).map(i=>i.decode())).then(()=>print())}
