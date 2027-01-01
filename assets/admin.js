'use strict';
/* لوحة صاحب المحل: دخول، قائمة، هوية المحل، الحماية */
const mail=v=>str(v,80).trim().toLowerCase();
/* الإيميل مع كلمة السر بيطلّعوا عنوان سري، وفيه رقم المحل مشفّر. الإيميل نفسه ما بينتشر */
async function loginKey(app,em,pass){const k=await SC.importKey('raw',TE.encode(pass.normalize('NFKC')),'PBKDF2',false,['deriveBits']),b=new Uint8Array(await SC.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:TE.encode(`login|${app}|${em}`),iterations:600000},k,384));return{t:`shops2/${app}/login/${b64(b.slice(0,16))}`,key:await aesKey(b.slice(16))}}
/* خط واحد للدخول، بينفتح أول ما تفتح الصفحة عشان الدخول يكون سريع */
const line=()=>line.l??=(()=>{const hs=new Set,us=new Set,n=new Mq(KEEP,['shops2/-'],(t,r)=>hs.forEach(h=>h(t,r)),(_,up)=>up&&us.forEach(f=>f()));return{n,hs,us}})();
const hang=()=>{line.l?.n.stop();line.l=null};
async function findShop(app,em,pass){const{hs,us,n}=line(),{t,key}=await loginKey(app,em,pass);return new Promise((ok,no)=>{let tm=setTimeout(()=>end(no,'net'),10000);const end=(f,x)=>{clearTimeout(tm);hs.delete(h);us.delete(u);f(x)},
 h=async(k,raw)=>{if(k==t&&raw)try{end(ok,(await unseal(key,t,JSON.parse(raw))).id)}catch{}},u=()=>{clearTimeout(tm);tm=setTimeout(()=>end(ok,null),2500)};hs.add(h);us.add(u);n.sub([t])})}
/* نفس الإيميل ونفس كلمة السر ما بيزبطوا لمحلين */
const taken=async(app,em,pass,id)=>{const f=await findShop(app,em,pass).catch(()=>null);return!!f&&f!=id};
const TAKEN='هالإيميل وكلمة السر مستعملين لمحل ثاني. غيّر كلمة السر.';

async function makeShop(app,seed,norm,{name,email,pass,logoFile,records}){
 const k=await SC.generateKey(EC,true,['sign','verify']),j=await SC.exportKey('jwk',k.privateKey),pub=j.x+'.'+j.y,id=await idOf(pub);
 const sec={d:j.d,a:b64(rnd(32)),w:b64(rnd(16)),em:email},vault=await lockVault(app,pub,sec,pass);
 const s=new Shop(app,id,norm(clone(seed)),norm);await unlock(s,vault,pass);
 if(name&&name!=seed.brand.name){s.pub.brand.name=name;s.pub.brand.logo='';s.pub.brand.tag=''}
 if(logoFile)await setLogo(s,logoFile);
 await remember(s);await s.save();for(const[r,d]of Object.entries(records?.(s)||{}))await s.put(r,d);return s}
async function lockVault(app,pub,sec,pass){const salt=rnd(16),v=Date.now(),m={v,pub,salt:b64(salt),...await seal(await passKey(pass,salt),'vault|'+pub,sec)};
 if(sec.em){const{t,key}=await loginKey(app,sec.em,pass);m.lg=JSON.stringify([t,await seal(key,t,{id:await idOf(pub)})])}
 const[x,y]=pub.split('.'),sk=await SC.importKey('jwk',{kty:'EC',crv:'P-256',x,y,d:sec.d,ext:true},EC,false,['sign']);m.sig=b64(await SC.sign(SG,sk,TE.encode(vaultText(m))));return m}
const openVault=async(m,pass)=>unseal(await passKey(pass,un(m.salt)),'vault|'+m.pub,m);
async function unlock(s,m,pass){const sec=await openVault(m,pass),[x,y]=m.pub.split('.');s.sign=await SC.importKey('jwk',{kty:'EC',crv:'P-256',x,y,d:sec.d,ext:true},EC,false,['sign']);s.aes=await aesKey(un(sec.a));s.w=sec.w;s.vault=m;s.pk=m.pub;s.email=sec.em||'';await kv.set(s.app+':key',{id:s.id,sign:s.sign,aes:s.aes,w:s.w});return s}
const remember=s=>kv.set(s.app+':me',{id:s.id,vault:s.vault,email:s.email||''});
/* قفل جديد لما يتغيّر الإيميل أو كلمة السر، والدخول القديم بينمسح */
async function relock(s,sec,pass){if(sec.em){const t=await taken(s.app,sec.em,pass,s.id);hang();if(t)return TAKEN}const old=s.vault.lg&&JSON.parse(s.vault.lg)[0];s.vault=await lockVault(s.app,s.pk,sec,pass);s.email=sec.em||'';await remember(s);s.send('v',JSON.stringify(s.vault));
 const n=s.nets.find(n=>n.url==KEEP),now=s.vault.lg&&JSON.parse(s.vault.lg);if(n){if(now)n.send(now[0],JSON.stringify(now[1]));if(old&&old!=now?.[0])n.send(old,'')}}
async function setLogo(s,file){const png=/png|svg|webp|gif/.test(file.type),r=await s.addImg(file,{w:360,h:360,fit:'contain',png,q:.86});s.pub.brand.logo=r;const c=await colorOf(s.src(r));if(c)s.pub.brand.color=c;return r}

async function openAdmin({app,seed,norm,records,cover,pitch}){
 const q=new URLSearchParams(location.search),sid=(q.get('s')||'').replace(/\W/g,'').slice(0,12),me=await kv.get(app+':me'),shop=id=>new Shop(app,id,norm(clone(seed)),norm);
 if(q.has('new')){if(me&&!me.vault.lg)await keepFirst(me);return ready(await setup())}
 if(me&&(!sid||sid==me.id)){const key=await kv.get(app+':key'),s=shop(me.id);s.vault=me.vault;s.pk=me.vault.pub;s.email=me.email||'';
  if(key?.id==me.id)Object.assign(s,{sign:key.sign,aes:key.aes,w:key.w});
  else{await s.load();await gate(s,{cover,mail:!!me.vault.lg,login:async(p,e)=>{if(!me.vault.lg||e==s.email)try{await unlock(s,me.vault,p);return remember(s)}catch(x){if(!me.vault.lg)throw x}await remote(e,p)}})}
  return ready(s)}
 if(sid){const s=shop(sid),got=grab(s);await gate(s,{cover,login:async p=>{await unlock(s,await got(),p);await remember(s);return leave()}})}
 const s=shop(null);s.pub.brand.logo='';await gate(s,{cover,mail:true,plain:true,login:(p,e)=>remote(e,p)});
 function leave(){location.replace(location.pathname);return new Promise(()=>{})}
 /* بيجيب خزنة المحل وصفحته من النت */
 function grab(s){let v,p;s.onvault=m=>{if(!v||m.v>v.v)v=m};s.on(k=>{if(k=='pub')p=1});const b=`shops2/${app}/${s.id}/`,l=line();l.hs.add((t,r)=>t.startsWith(b)&&s.recv(KEEP,t.slice(b.length),r));l.n.sub(['p','i/+','v'].map(x=>b+x));return async()=>{for(let i=0;!(v&&p)&&i<40;i++)await new Promise(r=>setTimeout(r,250));if(!v)throw'net';return v}}
 async function remote(e,p){const id=await findShop(app,e,p);if(!id)throw'no';const s=shop(id);await unlock(s,await grab(s)(),p);await remember(s);return leave()}
 async function ready(s){hang();await s.load();s.onvault=async m=>{if(m.v>s.vault.v){if(m.lg!=s.vault.lg)s.email='';s.vault=m;await remember(s)}};s.connect(['#']);$('#gate')?.remove();history.replaceState(null,'',location.pathname+location.hash);return s}
 /* محل قديم بدون إيميل: إذا انشال من هالجهاز ما بيرجع إلا من رابطه */
 async function keepFirst(me){const s=shop(me.id);await s.load();applyBrand(s.pub.brand,s);return new Promise(ok=>{const g=gateUI(cover,s.pub.brand,s,`${logo(s.pub.brand,s,'xl')}<h1>${esc(s.pub.brand.name)} لسا بدون إيميل دخول</h1><p>ضيفله إيميل قبل ما تعمل محل جديد، عشان تقدر ترجعله.</p><div class="stack s"><a class="btn big" href="${esc(location.pathname)}#safe">ضيف إيميل</a><button class="lnk" id="sk">كمّل بدونه</button></div>`);$('#sk',g).onclick=ok})}
 function setup(){return new Promise(ok=>{let lf=null;const b=seed.brand,tmp=new Shop(app,null,seed);applyBrand(b,tmp);line();
  const g=gateUI(cover,b,tmp,`<h1>أضف محل جديد</h1><p>${esc(pitch)}</p><form><button type="button" class="lgp" id="lg"><span class="lgv">${ic('image',24)}</span><span><b>لوغو المحل</b><small>ألوان الموقع بتتغيّر حسبه. بتقدر ترفعه بعدين.</small></span></button>
   <label>اسم المحل<input name="name" maxlength="40" required placeholder="${esc(b.name)}" autocomplete="off"></label>${mailField('إيميل صاحب المحل','','off')}${passField('كلمة السر','new-password','minlength="8" placeholder="8 أحرف أو أكثر"')}
   <p class="err" role="alert" hidden></p><button class="btn big">أنشئ الموقع</button><p class="fine">احفظ كلمة السر، ما في طريقة نرجّعها إذا ضاعت.</p></form>`);
  $('#lg',g).onclick=async()=>{const f=await pickFile();if(!f)return;try{const u=await shrink(f,{w:360,h:360,fit:'contain',png:true});lf=f;$('.lgv',g).innerHTML=`<img src="${u}" alt="">`;const c=await colorOf(u);applyBrand({...b,color:c||b.color},tmp)}catch{toast('ما قدرت أفتح هالصورة')}};
  $('form',g).onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),bt=$('.big',g),er=$('.err',g),email=mail(f.get('email')),pass=f.get('pass'),name=str(f.get('name'),40).trim();const stop=t=>{er.textContent=t;er.hidden=false;bt.disabled=false;bt.textContent='أنشئ الموقع'};if(!name)return stop('اكتب اسم المحل.');er.hidden=true;bt.disabled=true;bt.textContent='بجهّز الموقع…';
   try{if(await taken(app,email,pass))return stop(TAKEN);const s=await makeShop(app,seed,norm,{name,email,pass,logoFile:lf,records});s.connect(['#']);done(s,ok)}catch(x){console.error(x);stop('صار خطأ، جرّب مرة ثانية.')}}})}
 /* تسليم المحل لصاحبه */
 function done(s,ok){const b=s.pub.brand,adm=ROOT+'admin/',row=(t,v)=>`<div><span>${t}</span><bdi dir="ltr">${esc(v)}</bdi></div>`;applyBrand(b,s);const g=gateUI(cover,b,s,`${logo(b,s,'xl')}<h1>موقع ${esc(b.name)} جاهز</h1><p>انسخ هدول وابعتهم لصاحب المحل، وأعطيه كلمة السر.</p><div class="give">${row('صفحة الزبون',s.link())}${row('لوحة صاحب المحل',adm)}${row('إيميل الدخول',s.email)}</div><button class="btn big" id="op">افتح اللوحة</button><button class="btn ghost" id="cp">${ic('copy',17)}انسخ بيانات المحل</button>`);
  $('#cp',g).onclick=()=>copy(`${b.name}\nصفحة الزبون: ${s.link()}\nلوحة صاحب المحل: ${adm}\nإيميل الدخول: ${s.email}`);$('#op',g).onclick=()=>ok(s)}
}
const mailField=(t='الإيميل',v='',ac='username')=>`<label>${t}<input name="email" type="email" dir="ltr" maxlength="80" required autocomplete="${ac}" value="${esc(v)}"></label>`;
const passField=(t,ac,x='')=>`<label>${t}<span class="pw"><input name="pass" type="password" required autocomplete="${ac}" ${x}><button type="button" class="icb" data-eye aria-label="أظهر كلمة السر">${ic('eye')}</button></span></label>`;
function gateUI(cover,b,s,html){$('#gate')?.remove();const g=document.createElement('div');g.id='gate';g.innerHTML=`<div class="g-form"><div class="g-in">${html}</div></div><div class="g-pic" style="background-image:url('${esc(s.src(cover))}')"></div>`;document.body.append(g);g.addEventListener('click',e=>{const b=e.target.closest('[data-eye]');if(b){const i=b.previousElementSibling;i.type=i.type=='password'?'text':'password'}});return g}
/* صفحة الدخول */
function gate(s,{cover,login,mail:withMail,plain}){line();return new Promise(ok=>{let busy=0;const draw=()=>{const b=s.pub.brand;applyBrand(b,s);if(plain)document.title='دخول صاحب المحل';
  const g=gateUI(cover,b,s,`${plain?`<span class="logo xl"><b>${ic('lock',30)}</b></span><h1>دخول صاحب المحل</h1>`:`${logo(b,s,'xl')}<h1>${esc(b.name)}</h1>`}<p>${withMail?'ادخل إيميلك وكلمة السر عشان تفتح لوحة محلك.':'ادخل كلمة السر عشان تفتح لوحة الإدارة.'}</p><form>${withMail?mailField('الإيميل',s.email||''):''}${passField('كلمة السر','current-password')}<p class="err" role="alert" hidden></p><button class="btn big">دخول</button></form>`);
  $('form',g).onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),bt=$('.big',g),er=$('.err',g);busy=1;bt.disabled=true;bt.textContent='لحظة…';er.hidden=true;try{await login(f.get('pass'),mail(f.get('email')));ok(s)}catch(x){busy=0;er.textContent=x=='net'?'ما قدرت أوصل للمحل. تأكد من النت وجرّب كمان مرة.':withMail?'الإيميل أو كلمة السر غلط.':'كلمة السر غلط.';er.hidden=false;bt.disabled=false;bt.textContent='دخول'}}};
  draw();s.on(k=>{if((k=='pub'||k=='img')&&!busy&&$('#gate')&&!$('#gate [name=pass]')?.value)draw()})})}

const STATE={live:['ok','محفوظ ومنشور'],save:['wait','بينحفظ…'],off:['no','محفوظ على هالجهاز، ناطر نت']};
function shell(s,{tabs,view='صفحة الزبون',viewUrl}){
 const app=document.createElement('div');app.id='app';document.body.append(app);let cur;
 app.innerHTML=`<aside class="side"><div class="s-top"></div><nav>${tabs.map(t=>`<a href="#${t.id}" data-t="${t.id}">${ic(t.icon)}<span>${esc(t.label)}</span></a>`).join('')}</nav><div class="s-foot"><div class="st"></div></div></aside>
  <div class="main"><header class="top"><h1></h1><div class="st m"></div><a class="btn ghost sm" id="vp" target="_blank" rel="noopener">${ic('ext',17)}<span>${esc(view)}</span></a></header><main id="v"></main></div>`;
 const brand=()=>{const b=s.pub.brand;applyBrand(b,s);$('.s-top',app).innerHTML=`${logo(b,s)}<div><b>${esc(b.name)}</b><span>لوحة الإدارة</span></div>`;document.title=`لوحة ${b.name}`;$('#vp',app).href=viewUrl?viewUrl():s.link()};
 const st=()=>$$('.st',app).forEach(e=>{const[c,t]=STATE[s.state];e.className='st '+c+(e.classList.contains('m')?' m':'');e.innerHTML=`<i></i><span>${t}</span>`;e.title=t});
 const go=()=>{const[h,...a]=decodeURIComponent(location.hash.slice(1)).split('/'),t=tabs.find(x=>x.id==h)||tabs[0];const same=cur?.id==t.id&&cur.arg==a.join('/');cur={id:t.id,arg:a.join('/')};$$('nav a',app).forEach(e=>e.toggleAttribute('aria-current',e.dataset.t==t.id));$('.top h1',app).textContent=t.label;const v=$('#v',app),y=scrollY;v.className='t-'+t.id;v.onclick=v.oninput=v.onchange=v.onkeydown=null;t.render(v,a.join('/'));if(same)scrollTo(0,y);else scrollTo(0,0)};
 const typing=()=>{const a=document.activeElement;return a&&$('#v').contains(a)&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)};
 s.redraw=()=>{brand();go()};s.brandUI=brand;brand();st();go();addEventListener('hashchange',go);let tm;
 s.on(k=>{if(k=='state')st();else{clearTimeout(tm);tm=setTimeout(()=>{brand();if(!typing())go()},60)}});return app}

/* لوحة هوية المحل مع معاينة حيّة */
const phoneFrame=(s,p='')=>`<div class="phone"><iframe title="معاينة صفحة الزبون" src="${esc(s.link('&preview=1'+p))}" loading="lazy"></iframe></div>`;
function brandTab(s,{cover=true,hours=true,more='',onmore,frame=''}={}){return{id:'brand',label:'هوية المحل',icon:'palette',render(v){const b=s.pub.brand;let t;const later=()=>{clearTimeout(t);t=setTimeout(()=>s.save(),350);s.brandUI()};
 v.innerHTML=`<div class="split"><div class="stack"><section class="card"><h2>اللوغو واللون</h2><p class="hint">ارفع لوغو المحل، والموقع والأكواد بياخدوا لونه لحالهم.</p><div class="lgrow">${logo(b,s,'xxl')}<div class="stack s"><button class="btn" id="lg">${ic('image',18)}ارفع اللوغو</button>${b.logo?'<button class="lnk" id="lgx">شيل اللوغو</button>':''}</div></div>
  <div class="cols"><label>لون المحل<span class="clr"><input type="color" id="c" value="${b.color}"><bdi>${b.color}</bdi></span></label><div class="sw">${['#1E6B3C','#C2261D','#E2571B','#0F5FD7','#0E7C86','#6B3FA0','#8A6A2F','#1D2126'].map(c=>`<button data-c="${c}" style="--c:${c}" aria-label="لون ${c}"></button>`).join('')}</div></div></section>
  <section class="card"><h2>معلومات المحل</h2><div class="cols"><label>الاسم<input id="b-name" maxlength="40" value="${esc(b.name)}"></label><label>سطر تعريف<input id="b-tag" maxlength="90" value="${esc(b.tag)}" placeholder="جملة قصيرة تحت الاسم"></label><label>رقم الواتساب<input id="b-phone" dir="ltr" inputmode="tel" value="${esc(b.phone)}" placeholder="07XXXXXXXX"></label><label>العنوان<input id="b-addr" maxlength="80" value="${esc(b.addr)}" placeholder="المنطقة، الشارع"></label>${hours?`<label>بنفتح<input id="b-from" type="time" value="${b.from}"></label><label>بنسكّر<input id="b-to" type="time" value="${b.to}"></label>`:''}</div></section>
  ${cover?`<section class="card"><h2>صورة الغلاف</h2><button class="cov" id="cv" style="background-image:url('${esc(s.src(b.cover))}')"><span class="btn sm">${ic('cam',17)}غيّر الصورة</span></button></section>`:''}${more}</div><div class="pv">${phoneFrame(s,frame)}</div></div>`;
 $('#lg',v).onclick=async()=>{const f=await pickFile();if(!f)return;try{await setLogo(s,f);await s.save();s.redraw();toast('صار الموقع بلون المحل')}catch{toast('ما قدرت أفتح هالصورة')}};
 if($('#lgx',v))$('#lgx',v).onclick=()=>{b.logo='';s.save();s.redraw()};
 if($('#cv',v))$('#cv',v).onclick=async()=>{const f=await pickFile();if(!f)return;try{b.cover=await s.addImg(f,{w:1100,h:700,q:.66});await s.save();s.redraw()}catch{toast('ما قدرت أفتح هالصورة')}};
 const col=c=>{b.color=c;$('#c',v).value=c;$('.clr bdi',v).textContent=c;later()};$('#c',v).oninput=e=>col(e.target.value);$('.sw',v).onclick=e=>{const c=e.target.dataset.c;if(c)col(c)};
 for(const k of['name','tag','phone','addr','from','to']){const i=$('#b-'+k,v);if(i)i.oninput=()=>{b[k]=k=='phone'?phone(i.value):k=='name'?(i.value.trim()||b.name):i.value.trim();later()}}onmore?.(v)}}}
function safeTab(s,{demo}={}){return{id:'safe',label:'الدخول والحماية',icon:'lock',render(v){const url=ROOT+'admin/?s='+s.id;
 v.innerHTML=`<div class="stack narrow"><section class="card qrow"><div><h2>افتح اللوحة من موبايلك</h2><p class="hint">امسح الكود وادخل نفس كلمة السر. الكود لحاله ما بيفتح اللوحة.</p><button class="btn ghost sm" id="cp">${ic('copy',17)}انسخ رابط الإدارة</button></div><div class="qrb"></div></section>
  <section class="card"><h2>الدخول</h2>${s.vault.lg?`<p class="hint">${s.email?`إيميل الدخول: <bdi dir="ltr">${esc(s.email)}</bdi>`:'المحل مربوط بإيميل دخول.'}</p>`:'<p class="hint">ضيف إيميل، وبتصير تدخل فيه وبكلمة السر من أي جهاز.</p>'}<div class="row"><button class="btn ${s.vault.lg?'ghost':''}" id="cem">${s.vault.lg?'غيّر الإيميل':'ضيف إيميل'}</button><button class="btn ghost" id="cpw">غيّر كلمة السر</button><button class="btn ghost" id="lo">${ic('out',18)}سجّل خروج</button></div></section>
  <section class="card"><h2>البيانات</h2><div class="row">${demo?'<button class="btn ghost" id="em">امسح البيانات التجريبية</button>':''}<button class="btn ghost" id="bk">${ic('down',18)}نزّل نسخة</button></div></section></div>`;
 qrCanvas(s,url,440).then(c=>$('.qrb',v)?.append(c));$('#cp',v).onclick=()=>copy(url);
 const lockForm=(title,fields,change)=>sheet(`<form>${head(title)}<div class="sh-b">${fields}</div><footer class="sh-f"><button class="btn big">احفظ</button></footer></form>`,{onsubmit:async(f,form)=>{const bt=$('.btn.big',form);bt.textContent='لحظة…';try{let sec;try{sec=await openVault(s.vault,f.a)}catch{return'كلمة السر الحالية غلط'}const bad=await relock(s,...change(sec,f));if(bad)return bad;s.redraw();toast('انحفظ')}finally{bt.textContent='احفظ'}}});
 $('#cem',v).onclick=()=>lockForm(s.vault.lg?'غيّر الإيميل':'ضيف إيميل',mailField('الإيميل',s.email||'','email')+'<label>كلمة السر الحالية<input name="a" type="password" required autocomplete="current-password"></label>',(sec,f)=>[{...sec,em:mail(f.email)},f.a]);
 $('#cpw',v).onclick=()=>lockForm('غيّر كلمة السر','<label>الحالية<input name="a" type="password" required autocomplete="current-password"></label><label>الجديدة<input name="b" type="password" minlength="8" required autocomplete="new-password"></label>',(sec,f)=>[sec,f.b]);
 $('#lo',v).onclick=async()=>{await s.q;await kv.del(s.app+':key');location.reload()};
 if(demo)$('#em',v).onclick=async()=>{if(await ask('تمسح البيانات التجريبية؟','بتبدأ من لوحة فاضية، واللوغو ومعلومات المحل بيضلوا.','امسح',1)){await demo();location.hash='';toast('انمسحت، اللوحة جاهزة لبياناتك')}};
 $('#bk',v).onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({id:s.id,pub:s.pub,records:Object.fromEntries(s.recs)},null,1)],{type:'application/json'}));a.download=s.app+'-'+day()+'.json';a.click()};}}}
