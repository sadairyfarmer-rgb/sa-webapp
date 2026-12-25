import { goatPlan } from "./goat-model.js";

/** @param {import("@/lib/nutrition").Feed[]} feeds */
export function mountGoats(root,lang,kids,feeds=[]) {
 const u=lang==='ur', t=s=>s.split('|')[u?0:1]??s;
 const fmt=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const titles=['کڈ سٹارٹر|Kid starter','گروور|Grower','فربہ کاری|Fattening','دودھ والی بکری|Milking','حاملہ / خشک|Pregnant / dry'];
 const breeds=['کاموری|Kamori','بیتل|Beetal','گلابی|Gulabi','ٹیڈی|Teddy','پٹیری|Pateri','ناچی|Nachi','ڈیرہ دین پناہ|Dera Din Panah','کچھی|Kachhi','بوئر|Boer','سانن|Saanen','الپائن|Alpine','دیسی / کراس|Local / cross'];
 const samples=[['بچوں کا سٹارٹر|Kid starter',90,19,76,125],['سبز چارہ|Green fodder',22,10,58,16],['ونڈا|Concentrate',90,16,72,95],['خشک گھاس|Hay',88,11,55,45]];
 const catalog=samples.map(([name,dm,cp,tdn,price])=>({name:t(name),dm,cp,tdn,price}))
   .concat(feeds.filter(f=>!f.soon&&f.dm>0&&f.cp>0).map(f=>({...f,name:f.name[lang]})));
 let mode=kids?0:2,report='';
 const cache={};
 const el=id=>root.querySelector('#go-'+id);
 const data=()=>cache[mode]??={
   v:{},rows:(mode===0?[[0,100]]:mode===1?[[1,1000],[2,350],[3,150]]:mode===2?[[1,1800],[2,500],[3,260]]:[[1,3000],[2,800],[3,350]]).map(([id,g])=>({...catalog[id],id,g}))
 };
 const options=(a,val)=>a.map((s,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+esc(t(s))+'</option>').join('');
 function field(key,label,start,min=0,max=10000000,step='any'){
   const v=data().v;v[key]??=start;
   return '<label>'+t(label)+'<input type="number" inputmode="decimal" required data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v[key]+'"></label>';
 }
 function select(key,label,list,start=0){
   const v=data().v;v[key]??=start;
   return '<label>'+t(label)+'<select data-key="'+key+'">'+options(list,v[key])+'</select></label>';
 }
 const block=(title,html)=>'<div class="go-tile"><h3>'+t(title)+'</h3>'+html+'</div>';
 function render(){
   const kid=mode===0,grow=mode===1||mode===2,doe=mode>=3;
   const f=field,s=select;
   let fields=s('breed','نسل|Breed',breeds)+f('n','تعداد|Head count',1,1,10000,1)+
    f('bw','موجودہ وزن kg|Live weight kg',[8,18,40,50,50][mode],.1,200)+f('days','حساب کے دن|Budget days',mode===2?180:mode===1?120:30,1,730,1);
   if(kid) fields+=f('age','عمر دن|Age days',30,1,180,1)+f('born','پیدائشی وزن kg|Birth kg',3.5,.1,15)+
    f('gain','ہدف گرام روزانہ|Target gain g/day',150,0,600)+s('source','دودھ کی قسم|Milk source',['ماں کا دودھ|Dam milk','بوتل کا دودھ|Bottle milk','تیار ریپلیسر|Mixed replacer'])+
    f('milk','دودھ kg روزانہ|Liquid kg/day',1.2,0,10)+f('times','خوراکیں روزانہ|Feeds/day',3,1,24,1)+f('solids','دودھ میں DM %|Liquid solids %',13,1,100)+f('mcp','خشک اجزا میں CP %|CP % of milk DM',25,0,100)+f('rate','دودھ روپے فی کلو|Milk Rs/kg',200)+f('streak','مسلسل سٹارٹر کھانے کے دن|Days eating starter',4,0,180,1);
   if(grow)fields+=f('age','عمر ماہ|Age months',mode===1?4:12,1,240,1)+
    s('sex','جنس|Sex',['نر|Buck','خصی|Wether','مادہ|Female'])+
    s('type','نشوونما کا گروپ|Growth group',['دیسی|Indigenous','ڈیری|Dairy','کم از کم 50% بوئر|≥50% Boer'])+
    f('target','مطلوبہ وزن kg|Target kg',mode===1?35:70,.1,200)+
    f('buy','خرید فی جانور|Purchase Rs/head',mode===2?45000:0)+f('sale','فروخت فی جانور|Sale Rs/head',mode===2?110000:0)+
    f('other','مدت کا دیگر خرچ فی جانور|Other Rs/head for period',mode===2?5000:0)+
    f('ca','راشن میں کیلشیم %|Ration calcium %',0,0,100)+f('p','راشن میں فاسفورس %|Ration phosphorus %',0,0,100);
   if(doe)fields+=f('milk','کل دودھ kg روزانہ|Total milk kg/day',mode===3?3:0,mode===3?.01:0,20)+
    f('kids','بچوں کا دودھ kg|Milk for kids kg',mode===3?1:0,0,20)+f('fat','دودھ کی فیٹ %|Milk fat %',4.5,.1,15)+
    f('protein','دودھ کی پروٹین %|Milk protein %',3.5,.1,15)+f('rate','دودھ روپے فی کلو|Milk Rs/kg',300)+
    f('gest','حمل کے دن، ورنہ 0|Days pregnant, 0 if open',mode===4?120:0,0,150,1)+f('litter','متوقع بچے|Expected kids',2,1,3,1)+
    f('birth','فی بچہ پیدائشی وزن kg|Birth kg per kid',3,2,5,1);
   if(!kid)fields+=f('density','راشن ME، MJ/kg DM|Diet ME, MJ/kg DM',10,1,25);
   const other=kids?'goat-feed':'goat-kids';
   root.innerHTML='<section class="go-shell"><nav class="go-tabs">'+(kids?[0,1]:[2,3,4]).map(i=>'<button data-mode="'+i+'" aria-pressed="'+(i===mode)+'">'+t(titles[i])+'</button>').join('')+'</nav>'+
    '<div class="go-line"><h2>'+t(titles[mode])+'</h2><button class="go-light" data-action="reset">'+t('مثال بحال کریں|Reset example')+'</button></div>'+
    '<small>'+t('تمام اعداد مثال ہیں۔ ایک جیسے جانوروں کا فی جانور ریکارڈ دیں۔|Example values. Enter per-head figures for similar animals.')+'</small>'+
    '<div id="go-top"></div><div class="go-columns"><div><h2>'+t('جانور کی تفصیل|Animal details')+'</h2><div class="go-grid">'+fields+'</div>'+
    '<div class="go-line"><h2>'+t(kid?'ٹھوس خوراک|Solid feed':'روزانہ خوراک|Daily ration')+'</h2><button data-action="add" class="go-warm">'+t('＋ جزو|＋ Add feed')+'</button></div>'+
    '<small>'+t('کھائی گئی اصل مقدار گرام میں لکھیں۔ CP اور TDN خشک مادے پر ہیں۔ TDN نامعلوم ہو تو 0 لکھیں۔|Enter actual intake in grams. CP and TDN on dry basis. Zero TDN means unknown.')+'</small><div id="go-feeds"></div></div>'+
    '<div class="go-summary"><div id="go-result" aria-live="polite"></div><div class="go-acts"><button data-action="share">'+t('واٹس ایپ|WhatsApp')+'</button><button class="go-light" data-action="print">'+t('پرنٹ / PDF|Print / PDF')+'</button></div>'+
    '<details><summary>'+t('حساب اور تحقیقی حوالے|Model and references')+'</summary><p>'+t('نسل ریکارڈ کے لیے ہے۔ نشوونما کا گروپ خود منتخب کریں۔ عمر 18 ماہ کے بعد بالغ کا حساب ہے۔ چرائی، گرمی اور بیماری کی اضافی توانائی شامل نہیں۔ MP اور CP الگ ہیں۔ وزن، خوراک اور قیمتیں مدت میں مستقل فرض کی ہیں۔|Breed is a label. Choose the growth group separately. Adult model above 18 months. No grazing, heat or illness correction. MP differs from CP. Intake, reference weight and prices held constant.')+'</p>'+
    '<a href="https://www-p.mla.com.au/globalassets/mla-corporate/generic/extension-training-and-tools/gig-nutrition.pdf#page=125">MLA 7.10 / 7.11</a><a href="https://extension.psu.edu/creep-feeding-principles-for-lambs-and-kids">Penn State</a><a href="https://goats.langston.edu/nutrient-calculators/">Langston</a></details></div></div>'+
    '<div class="go-ref"><small>'+t('حساب اسی صفحے تک ہے۔ خوراک بدلنے سے پہلے ماہر سے جانچ کرائیں۔|Session only. Review with a nutritionist before changing diets.')+'</small><a class="go-link go-light" href="/'+lang+'/'+other+'">'+t(kids?'بکروں اور بکریوں کا راشن|Adult goat planner':'بکری کے بچوں کا راشن|Kid planner')+'</a></div></section>';
   feedEditor();update();
 }
 function feedEditor(){
  el('feeds').innerHTML=data().rows.map((r,i)=>{
   const input=(k,s,min,max)=>'<label>'+t(s)+'<input type="number" required inputmode="decimal" step="any" min="'+min+'" max="'+max+'" data-row="'+i+'" data-col="'+k+'" value="'+r[k]+'"></label>';
   return '<div class="go-feed"><div class="go-line"><label style="flex:1">'+t('خوراک|Feed')+'<select data-pick="'+i+'">'+catalog.map((c,j)=>'<option value="'+j+'" '+(j===r.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label><button class="go-light" data-del="'+i+'" aria-label="'+t('حذف کریں|Remove')+'">×</button></div><div class="go-grid">'+input('g','گرام|Grams',0,50000)+input('price','روپے فی کلو|Rs/kg',0,100000)+input('dm','DM %',.01,100)+input('cp','CP %',0,100)+input('tdn','TDN %',0,100)+'</div></div>';
  }).join('');
 }
 function update(){
  const {v,rows}=data(),kid=mode===0,grow=mode===1||mode===2;
  report='';el('result').innerHTML='';
  const fail=s=>el('top').innerHTML='<p class="go-alert">'+t(s)+'</p>';
  if(root.querySelector('input:invalid'))return fail('خالی خانہ یا حد سے باہر عدد درست کریں۔|Check missing or out-of-range numbers.');
  if(grow&&v.target<=v.bw)return fail('ہدف موجودہ وزن سے زیادہ رکھیں۔|Target must exceed current weight.');
  if(mode>=3&&v.kids>v.milk)return fail('بچوں کا دودھ کل دودھ سے زیادہ ہے۔|Kids cannot drink more than total production.');
  if(kid&&v.streak>v.age)return fail('سٹارٹر کے دن عمر سے زیادہ ہیں۔|Starter days exceed age.');
  const a=goatPlan(mode,v,rows), money=x=>'Rs '+fmt(x,0);
  const line=(s,x)=>'<div class="go-row"><span>'+t(s)+'</span><bdi>'+x+'</bdi></div>';
  const note=s=>'<p class="go-alert">'+t(s)+'</p>';
  let out='',warnings='';
  const headline=kid?['فی خوراک دودھ|Milk per feed',fmt(v.milk*1000/v.times,0)+' g']:grow?['مطلوبہ روزانہ اضافہ|Required daily gain',fmt(a.adg,0)+' g']:mode===3?['روزانہ فروخت کا دودھ|Saleable milk per day',fmt(a.sold)+' kg']:['اضافی توانائی برائے حمل|Additional pregnancy ME',v.gest>0&&v.gest<91?'—':fmt(a.gestME)+' MJ'];
  el('top').innerHTML='<div class="go-answer go-line" style="margin-top:14px"><div>'+t(headline[0])+'<bdi>'+headline[1]+'</bdi></div><div>'+t('روزانہ خرچ فی جانور|Daily feed/head')+'<bdi>'+money(a.expense)+'</bdi></div></div>';
  if(kid){
   out+=block('بچے کی بڑھوتری|Kid growth',
    line('پیدائش سے یومیہ اضافہ|Gain since birth',fmt((v.bw-v.born)*1000/v.age,0)+' g')+
    line('دودھ کا خشک مادہ|Milk solids',fmt(a.liquid)+' g')+line('ٹھوس خوراک کا DM|Solid DM',fmt(a.solids)+' g')+
    line('مسلسل سٹارٹر کے دن|Days eating starter',v.streak)+line('گروپ کا روزانہ دودھ|Group milk/day',fmt(v.milk*v.n)+' kg'));
   warnings+=note(v.age<=1?'پہلے دن بوہلی کی فوری ضرورت ہے۔ عام دودھ کا حساب استعمال نہ کریں۔|Day one requires prompt colostrum. Do not use a routine milk plan.':'صاف پانی اور تازہ سٹارٹر دیں۔ درج شدہ دودھ کو خوراکوں میں تقسیم کیا ہے۔ دودھ چھڑانے کے لیے صحت اور مستقل کھپت دیکھیں۔|Provide water and fresh starter. The entered milk is divided across feeds. Check health and sustained intake before weaning.');
   if(v.bw<v.born)warnings+=note('وزن پیدائش سے کم ہے۔ ڈاکٹر سے معائنہ کرائیں۔|Below birth weight. Seek veterinary review.');
  }
  if(grow){
   out+=block('وزن کا ہدف|Weight milestones',[.333333,.666667,1].map(f=>{let d=Math.round(f*v.days);return line('دن '+d+'|Day '+d,fmt(v.bw+d*a.adg/1000)+' kg')}).join('')+
    line('ایک جانور کی کل لاگت|Total cost/head',money(a.totalCost))+line('فی کلو اضافے کی خوراک|Feed per kg target gain',money(a.expense*1000/a.adg))+
    line('برابر قیمت فی کلو|Break-even per kg',money(a.totalCost/v.target))+
    (v.sale&&a.solids?line('گروپ کا متوقع منافع|Projected group profit',money(a.profit*v.n)):''));
   if(!v.ca||!v.p)warnings+=note('پتھری کے خطرے کا جائزہ لینے کے لیے مکمل راشن کی کیلشیم اور فاسفورس رپورٹ درج کریں۔|Enter whole-ration calcium and phosphorus for a mineral check.');
   else {out+=line('کیلشیم اور فاسفورس|Ca to P',fmt(a.ratio)+' : 1');if(a.ratio<2)warnings+=note('تناسب 2 سے کم ہے۔ خصوصاً نر بکروں میں پتھری کا خطرہ ماہر سے چیک کروائیں۔|Ratio below 2. Review stone risk, especially in males.')}
   if(a.adg>300)warnings+=note('روزانہ اضافہ زیادہ رکھا ہے، مدت چیک کریں۔|Ambitious gain. Review the time available.');
  }
  if(mode>=3){
   if(v.milk)out+=block('دودھ اور آمدنی|Milk and returns',line('مجموعی دودھ|Total milk',fmt(v.milk)+' kg')+line('بچوں کا حصہ|For kids',fmt(v.kids)+' kg')+
    line('4% فیٹ والا مساوی دودھ|4% FCM',fmt(a.fcm)+' kg')+line('گروپ کا فروخت والا دودھ|Group saleable milk',fmt(a.sold*v.n)+' kg')+
    line('روزانہ آمدنی فی بکری|Daily revenue/head',money(a.income))+line('خوراک کے بعد روزانہ بچت|After feed/head',money(a.income-a.expense))+
    line('مدت کی بچت پورا گروپ|Group margin for period',money((a.income-a.expense)*v.n*v.days))+line('صرف دودھ کے لیے MP|MP for milk alone',fmt(a.milkMP)+' g'));
   if(v.gest>0&&v.gest<91)warnings+=note('حمل کا اضافی حساب 91 سے 150 دن تک ہے۔ فی الحال حمل کی اضافی ضرورت شامل نہیں۔|Pregnancy allowance available only on days 91–150. Excluded here.');
   if(v.gest>=91)out+=block('حمل کی اضافی ضرورت|Pregnancy additions',line('توانائی ME|Energy ME',fmt(a.gestME)+' MJ')+line('پروٹین MP|Protein MP',fmt(a.gestMP)+' g'));
  }
  if(!a.solids&&!kid)warnings+=note('ٹھوس خوراک درج کریں تاکہ خرچ درست ہو۔|Enter solid intake for meaningful costs.');
  out+=block('فی جانور روزانہ|Daily per head',line('کھایا ہوا خشک مادہ|Actual DMI',fmt(a.dm)+' g')+line('خام پروٹین CP|Crude protein',fmt(a.cp)+' g')+
   line('ٹھوس خوراک CP|Solid CP',fmt(a.solidCP)+' %')+line('ٹھوس خوراک TDN|Solid TDN',fmt(a.solidTDN)+' %')+
   line('بقا کی توانائی|Maintenance ME',fmt(a.maintenance)+' MJ')+line('تخمینی ضرورت ME|Estimated ME need',fmt(a.me)+' MJ')+
   (a.growthMP?line('بقا اور بڑھوتری MP|Maintenance + gain MP',fmt(a.growthMP)+' g'):'')+
   (kid?'':line('توانائی پوری کرنے کا DM|DM for energy',fmt(a.dmForEnergy*1000,0)+' g')+line('راشن سے توانائی|Feed ME',fmt(a.dm*v.density/1000)+' MJ'))+
   line('گروپ کا روزانہ خرچ|Feed/day for group',money(a.expense*v.n))+line('مدت کا خرچ پورا گروپ|Period feed for group',money(a.expense*v.days*v.n)));
  const mix=rows.filter(r=>r.g>0).map(r=>line(esc(r.name).replaceAll('|',' '),fmt(r.g*v.n/1000,3)+' kg')).join('');
  el('result').innerHTML=warnings+out+(mix?block('پورے گروپ کی روزانہ خوراک|Daily group feed',mix):'')+
   '<small>'+t('توانائی کا اندازہ مکمل متوازن راشن کی تصدیق نہیں۔ اضافی اخراجات اور چرائی الگ چیک کریں۔|Energy alone does not establish ration adequacy. Review extra costs and grazing.')+'</small>';
  report=['SA Dairies & Feeds',t(titles[mode]),t(breeds[v.breed])+' × '+v.n+' • '+v.bw+' kg • '+v.days+' d',el('top').innerText,el('result').innerText].join('\n');
 }
 function click(e){
  const b=e.target.closest('button');if(!b)return;
  const {action,mode:m,del}=b.dataset;
  if(m!=null){mode=+m;render();return}
  if(action==='reset'){delete cache[mode];render();return}
  if(action==='add'||del!=null){
   if(action==='add')data().rows.push({...catalog[2],id:2,g:0});else data().rows.splice(+del,1);
   feedEditor();update();return;
  }
  if(!report){el('top').scrollIntoView();return}
  if(action==='print')window.print();
  if(action==='share')window.open('https://wa.me/?text='+encodeURIComponent(report),'_blank','noopener,noreferrer');
 }
 function edit(e){
  const x=e.target,{key,row,col,pick}=x.dataset;
  if(x.tagName==='SELECT'&&e.type==='input'||x.tagName==='INPUT'&&e.type==='change')return;
  const v=x.value===''?'':+x.value;
  if(key)data().v[key]=v;
  if(row!=null)data().rows[row][col]=v;
  if(pick!=null){data().rows[pick]={...catalog[v],id:v,g:data().rows[pick].g};feedEditor()}
  update();
 }
 render();
 root.addEventListener('input',edit);root.addEventListener('change',edit);root.addEventListener('click',click);
 return ()=>{root.removeEventListener('input',edit);root.removeEventListener('change',edit);root.removeEventListener('click',click);root.replaceChildren()};
}
