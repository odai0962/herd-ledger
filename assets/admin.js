'use strict';
/* لوحة صاحب المحل: دخول، قائمة، هوية المحل، الحماية */
async function makeShop(app,seed,norm,{name,pass,logoFile,records}){
 const k=await SC.generateKey(EC,true,['sign','verify']),j=await SC.exportKey('jwk',k.privateKey),pub=j.x+'.'+j.y,id=await idOf(pub);
 const sec={d:j.d,a:b64(rnd(32)),w:b64(rnd(16))},vault=await lockVault(pub,j,sec,pass);
 const s=new Shop(app,id,norm(clone(seed)),norm);await unlock(s,vault,pass);s.pk=pub;
 if(name&&name!=seed.brand.name){s.pub.brand.name=name;s.pub.brand.logo='';s.pub.brand.tag=''}
 if(logoFile)await setLogo(s,logoFile);
 await kv.set(app+':me',{id,vault});await s.save();for(const[r,d]of Object.entries(records?.(s)||{}))await s.put(r,d);return s}
async function lockVault(pub,jw,sec,pass){const salt=rnd(16),v=Date.now(),m={v,pub,salt:b64(salt),...await seal(await passKey(pass,salt),'vault|'+pub,sec)};const[x,y]=pub.split('.'),sk=await SC.importKey('jwk',{kty:'EC',crv:'P-256',x,y,d:sec.d,ext:true},EC,false,['sign']);m.sig=b64(await SC.sign(SG,sk,TE.encode(`v|${v}|${m.ct}`)));return m}
const openVault=async(m,pass)=>unseal(await passKey(pass,un(m.salt)),'vault|'+m.pub,m);
async function unlock(s,m,pass){const sec=await openVault(m,pass),[x,y]=m.pub.split('.');s.sign=await SC.importKey('jwk',{kty:'EC',crv:'P-256',x,y,d:sec.d,ext:true},EC,false,['sign']);s.aes=await aesKey(un(sec.a));s.w=sec.w;s.vault=m;s.pk=m.pub;await kv.set(s.app+':key',{id:s.id,sign:s.sign,aes:s.aes,w:s.w});return s}
async function setLogo(s,file){const png=/png|svg|webp|gif/.test(file.type),r=await s.addImg(file,{w:360,h:360,fit:'contain',png,q:.86});s.pub.brand.logo=r;const c=await colorOf(s.src(r));if(c)s.pub.brand.color=c;return r}

async function openAdmin({app,seed,norm,records,cover,pitch}){
 const q=new URLSearchParams(location.search),sid=(q.get('s')||'').replace(/\W/g,'').slice(0,12);let me=await kv.get(app+':me');
 if(me&&(!sid||sid==me.id)){const key=await kv.get(app+':key'),s=new Shop(app,me.id,norm(clone(seed)),norm);s.vault=me.vault;s.pk=me.vault.pub;
  if(key?.id==me.id){Object.assign(s,{sign:key.sign,aes:key.aes,w:key.w})}else{await s.load();await gate(s,{cover,login:p=>unlock(s,me.vault,p),fresh:()=>setup()})}
  return ready(s)}
 if(sid){const s=new Shop(app,sid,norm(clone(seed)),norm);let vault;s.onvault=m=>{if(!vault||m.v>vault.v)vault=m;s.vault=vault;s.emit('vault')};s.connect(['p','i/+','v']);
  await gate(s,{cover,remote:true,login:async p=>{for(let i=0;!vault&&i<40;i++)await new Promise(r=>setTimeout(r,250));if(!vault)throw'net';await unlock(s,vault,p);await kv.set(app+':me',{id:sid,vault})},fresh:me?null:()=>setup()});location.replace(location.pathname);return new Promise(()=>{})}
 return ready(await setup());
 async function ready(s){await s.load();s.onvault=async m=>{if(m.v>s.vault.v){s.vault=m;await kv.set(app+':me',{id:s.id,vault:m})}};s.connect(['#']);$('#gate')?.remove();history.replaceState(null,'',location.pathname+location.hash);return s}
 function setup(){return new Promise(ok=>{let lf=null;const b=seed.brand,tmp=new Shop(app,null,seed);applyBrand(b,tmp);
  const g=gateUI(cover,b,tmp,`<h1>جهّز لوحة محلك</h1><p>${esc(pitch)}</p><form><button type="button" class="lgp" id="lg"><span class="lgv">${ic('image',24)}</span><span><b>لوغو المحل</b><small>اختياري. ألوان الموقع بتتغيّر حسبه.</small></span></button>
   <label>اسم المحل<input name="name" maxlength="40" placeholder="${esc(b.name)}" autocomplete="organization"></label><label>كلمة سر اللوحة<span class="pw"><input name="pass" type="password" minlength="8" required autocomplete="new-password" placeholder="8 أحرف أو أكثر"><button type="button" class="icb" data-eye aria-label="أظهر كلمة السر">${ic('eye')}</button></span></label>
   <button class="btn big">افتح اللوحة</button><p class="fine">احفظ كلمة السر عندك، ما في طريقة نرجّعها إذا انتسِت.</p></form>`);
  $('#lg',g).onclick=async()=>{const f=await pickFile();if(!f)return;try{const u=await shrink(f,{w:360,h:360,fit:'contain',png:true});lf=f;$('.lgv',g).innerHTML=`<img src="${u}" alt="">`;const c=await colorOf(u);applyBrand({...b,color:c||b.color},tmp)}catch{toast('ما قدرت أفتح هالصورة')}};
  $('form',g).onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),bt=$('.big',g);bt.disabled=true;bt.textContent='بجهّز اللوحة…';try{ok(await makeShop(app,seed,norm,{name:str(f.get('name'),40).trim(),pass:f.get('pass'),logoFile:lf,records}))}catch(x){console.error(x);bt.disabled=false;bt.textContent='افتح اللوحة';toast('صار خطأ، جرّب مرة ثانية')}}})}
}
function gateUI(cover,b,s,html){$('#gate')?.remove();const g=document.createElement('div');g.id='gate';g.innerHTML=`<div class="g-form"><div class="g-in">${html}</div></div><div class="g-pic" style="background-image:url('${esc(s.src(cover))}')"></div>`;document.body.append(g);g.addEventListener('click',e=>{const b=e.target.closest('[data-eye]');if(b){const i=b.previousElementSibling;i.type=i.type=='password'?'text':'password'}});return g}
function gate(s,{cover,login,remote,fresh}){return new Promise(ok=>{const draw=()=>{const b=s.pub.brand;applyBrand(b,s);const g=gateUI(cover,b,s,`${logo(b,s,'xl')}<h1>${esc(b.name)}</h1><p>ادخل كلمة السر عشان تفتح لوحة الإدارة.</p><form><label>كلمة السر<span class="pw"><input name="pass" type="password" required autocomplete="current-password" autofocus><button type="button" class="icb" data-eye aria-label="أظهر كلمة السر">${ic('eye')}</button></span></label><p class="err" role="alert" hidden></p><button class="btn big">دخول</button></form>`);
  $('form',g).onsubmit=async e=>{e.preventDefault();const bt=$('.big',g),er=$('.err',g);bt.disabled=true;bt.textContent='لحظة…';er.hidden=true;try{await login(new FormData(e.target).get('pass'));ok(s)}catch(x){er.textContent=x=='net'?'ما قدرت أوصل للمحل. افتح اللوحة مرة من الجهاز الأول وخليه عالنت، وجرّب كمان مرة.':'كلمة السر غلط.';er.hidden=false;bt.disabled=false;bt.textContent='دخول'}}};
  draw();if(remote)s.on(k=>{if((k=='pub'||k=='img')&&!$('#gate input')?.value)draw()})})}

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
  <section class="card"><h2>كلمة السر</h2><p class="hint">اللي ما معه كلمة السر ما بيقدر يغيّر شي، حتى لو عرف رابط اللوحة.</p><div class="row"><button class="btn ghost" id="cpw">غيّر كلمة السر</button><button class="btn ghost" id="lo">${ic('out',18)}سجّل خروج</button></div></section>
  <section class="card"><h2>البيانات</h2><div class="row">${demo?'<button class="btn ghost" id="em">امسح البيانات التجريبية</button>':''}<button class="btn ghost" id="bk">${ic('down',18)}نزّل نسخة</button><button class="btn ghost bad" id="rs">ابدأ محل جديد</button></div></section></div>`;
 qrCanvas(s,url,440).then(c=>$('.qrb',v)?.append(c));$('#cp',v).onclick=()=>copy(url);
 $('#cpw',v).onclick=()=>sheet(`<form>${head('غيّر كلمة السر')}<div class="sh-b"><label>الحالية<input name="a" type="password" required autocomplete="current-password"></label><label>الجديدة<input name="b" type="password" minlength="8" required autocomplete="new-password"></label></div><footer class="sh-f"><button class="btn big">احفظ</button></footer></form>`,{onsubmit:async f=>{let sec;try{sec=await openVault(s.vault,f.a)}catch{return'كلمة السر الحالية غلط'}s.vault=await lockVault(s.pk,null,sec,f.b);await kv.set(s.app+':me',{id:s.id,vault:s.vault});s.send('v',JSON.stringify(s.vault));toast('تغيّرت كلمة السر')}});
 $('#lo',v).onclick=async()=>{await s.q;await kv.del(s.app+':key');location.reload()};
 if(demo)$('#em',v).onclick=async()=>{if(await ask('تمسح البيانات التجريبية؟','بتبدأ من لوحة فاضية، واللوغو ومعلومات المحل بيضلوا.','امسح',1)){await demo();location.hash='';toast('انمسحت، اللوحة جاهزة لبياناتك')}};
 $('#bk',v).onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({id:s.id,pub:s.pub,records:Object.fromEntries(s.recs)},null,1)],{type:'application/json'}));a.download=s.app+'-'+day()+'.json';a.click()};
 $('#rs',v).onclick=async()=>{if(await ask('تبدأ محل جديد على هالجهاز؟','لوحة المحل الحالي بتنشال من هالجهاز، ورجعتها بس من رابط الإدارة وكلمة السر.','ابدأ من جديد',1)){await s.q;await kv.del(s.app+':me');await kv.del(s.app+':key');await kv.wipe(s.app+':'+s.id+':');location.replace(location.pathname)}}}}}
