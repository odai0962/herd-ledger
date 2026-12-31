'use strict';
const APP='herd',SET={live:4.75,feed:.32},ago=n=>day(Date.now()-n*864e5);
/* رقم، سلالة، جنس، عمره بالأيام، إله عنا، سعر الشراء، علف باليوم، صورة، أوزان، تطعيمات [اسم، قبل كم يوم، انعمل، كلفة] */
const A=(tag,breed,sex,age,inn,buy,kgDay,img,w,v,sale,note='')=>({id:'t'+tag,tag:String(tag),breed,sex,born:ago(age),in:ago(inn),buy,kgDay,img:`assets/img/${img}.jpg`,w:w.map(([d,kg])=>({d:ago(d),kg})),v:v.map(([n,d,ok,c],i)=>({id:'v'+i,n,due:ago(d),done:ok?ago(d):'',c:c||0})),x:[],sale:!!sale,price:0,note,sold:null});
const FLOCK=[
 A(101,'عواسي','m',290,120,148,1.4,'a1',[[120,34],[90,39],[60,44],[30,49],[3,54]],[['التسمم المعوي',110,1,2],['الحمى القلاعية',60,1,3],['جدري الأغنام',-9]],1,'هادي وأكله ممتاز.'),
 A(102,'مرينو','f',540,190,205,1.6,'a2',[[190,45],[140,49],[90,53],[45,56],[5,58]],[['التسمم المعوي',170,1,2],['الحمى القلاعية',80,1,3],['التسمم المعوي',4]],0),
 A(103,'مرينو','m',400,150,175,1.5,'a3',[[150,38],[110,45],[70,51],[30,58],[4,63]],[['الحمى القلاعية',95,1,3],['جدري الأغنام',40,1,2],['التسمم المعوي',-21]],1,'صوفه كثيف، مناسب للتربية.'),
 A(104,'عواسي','f',610,240,190,1.4,'a6',[[240,42],[180,47],[120,52],[60,55],[6,57]],[['طاعون المجترات',150,1,4],['الحمى القلاعية',-3]],0),
 A(105,'كبش بلدي','m',760,130,260,1.8,'a7',[[130,58],[100,63],[65,69],[30,74],[2,79]],[['التسمم المعوي',100,1,2],['الحمى القلاعية',45,1,3],['جدري الأغنام',-35]],1,'كبش مقرّن، جاهز.'),
 A(106,'بلدي أسود','m',330,100,140,1.3,'a8',[[100,32],[70,37],[35,43],[4,48]],[['التسمم المعوي',85,1,2],['الحمى القلاعية',-12]],1),
 A(107,'عواسي','f',125,125,0,.6,'a9',[[125,4.5],[95,11],[60,18],[30,24],[3,29]],[['التسمم المعوي',35,1,2],['التسمم المعوي',-1]],0,'مولودة عنا بالمزرعة.'),
 A(108,'بلاك فيس','m',450,140,210,1.5,'a10',[[140,44],[100,50],[60,57],[25,62],[3,66]],[['طاعون المجترات',120,1,4],['الحمى القلاعية',50,1,3],['التسمم المعوي',-28]],1)];
const kgOf=a=>[...a.w].sort((p,q)=>p.d<q.d?-1:1).pop()||{kg:0,d:''},dd=(a,b=day())=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const pubOf=(a,set)=>({id:a.id,tag:a.tag,breed:a.breed,sex:a.sex,born:a.born,kg:kgOf(a).kg,wd:kgOf(a).d,price:a.price||Math.round(kgOf(a).kg*set.live),img:a.img,v:[...new Set(a.v.filter(x=>x.done).map(x=>x.n))],note:a.note});
const ct=(n,one,two,few,many)=>n==1?one:n==2?two:n<=10?`${n} ${few}`:`${n} ${many}`;
const age=b=>{if(!b)return'';const m=Math.floor(dd(b)/30.44),y=Math.floor(m/12),r=m%12;if(m<1)return'أقل من شهر';const M=r?ct(r,'شهر','شهرين','شهور','شهر'):'';return y?ct(y,'سنة','سنتين','سنين','سنة')+(M?' و'+M:''):M};
const SX={m:'ذكر',f:'أنثى'};
const SEED={brand:{name:'مزرعة الوادي',tag:'حلال مربّى عنا، وزنه وتطعيمه مكتوبين.',color:'#4D6128',logo:'assets/logo.svg',cover:'assets/img/cover.jpg',phone:'',addr:'المفرق، طريق الزرقاء',from:'08:00',to:'18:00'},sale:FLOCK.filter(a=>a.sale).map(a=>pubOf(a,SET))};
const dt=x=>/^\d{4}-\d\d-\d\d$/.test(x)?x:'';
const norm=m=>{m=m||{};return{brand:normBrand(m.brand,SEED.brand),sale:(Array.isArray(m.sale)?m.sale:[]).slice(0,300).map(x=>({id:str(x.id,16).replace(/[^\w-]/g,''),tag:str(x.tag,12),breed:str(x.breed,30),sex:x.sex=='f'?'f':'m',born:dt(x.born),kg:num(x.kg),wd:dt(x.wd),price:num(x.price),img:str(x.img,60),v:(Array.isArray(x.v)?x.v:[]).slice(0,12).map(v=>str(v,40)),note:str(x.note,160)}))}};
