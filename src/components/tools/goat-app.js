import { goatPlan } from "./goat-model.js";

/** @param {import("@/lib/nutrition").Feed[]} feeds */
export function mountGoats(root,lang,kids,feeds=[]) {
 const u=lang==='ur', t=s=>s.split('|')[u?0:lang==="ar"?2:1]??s;
 const fmt=(v,d=2)=>Number.isFinite(v)?v.toLocaleString('en-US',{maximumFractionDigits:d}):'—';
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const titles=['کڈ سٹارٹر|Kid starter|بادئ الجداء','گروور|Grower|النمو','فربہ کاری|Fattening|التسمين','دودھ والی بکری|Milking|الحلوب','حاملہ / خشک|Pregnant / dry|حامل أو جافة'];
 const breeds=['کاموری|Kamori|كاموري','بیتل|Beetal|بيتل','گلابی|Gulabi|غولابي','ٹیڈی|Teddy|تيدي','پٹیری|Pateri|باتيري','ناچی|Nachi|ناتشي','ڈیرہ دین پناہ|Dera Din Panah|ديرا دين بناه','کچھی|Kachhi|كاتشي','بوئر|Boer|بور','سانن|Saanen|سانين','الپائن|Alpine|ألبين','دیسی / کراس|Local / cross|محلي أو هجين'];
 const samples=[['بچوں کا سٹارٹر|Kid starter|بادئ الجداء',90,19,76,125],['سبز چارہ|Green fodder|علف أخضر',22,10,58,16],['ونڈا|Concentrate|علف مركز',90,16,72,95],['خشک گھاس|Hay|دريس',88,11,55,45]];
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
   let fields=s('breed','نسل|Breed|السلالة',breeds)+f('n','تعداد|Head count|عدد الرؤوس',1,1,10000,1)+
    f('bw','موجودہ وزن kg|Live weight kg|الوزن الحي كجم',[8,18,40,50,50][mode],.1,200)+f('days','حساب کے دن|Budget days|أيام الميزانية',mode===2?180:mode===1?120:30,1,730,1);
   if(kid) fields+=f('age','عمر دن|Age days|العمر بالأيام',30,1,180,1)+f('born','پیدائشی وزن kg|Birth kg|وزن الميلاد كجم',3.5,.1,15)+
    f('gain','ہدف گرام روزانہ|Target gain g/day|هدف النمو جرام يوميًا',150,0,600)+s('source','دودھ کی قسم|Milk source|مصدر الحليب',['ماں کا دودھ|Dam milk|الأم','بوتل کا دودھ|Bottle milk|الزجاجة','تیار ریپلیسر|Mixed replacer|بديل الحليب'])+
    f('milk','دودھ kg روزانہ|Liquid kg/day|السائل كجم يوميًا',1.2,0,10)+f('times','خوراکیں روزانہ|Feeds/day|الرضعات يوميًا',3,1,24,1)+f('solids','دودھ میں DM %|Liquid solids %|المواد الصلبة %',13,1,100)+f('mcp','خشک اجزا میں CP %|CP % of milk DM|بروتين الحليب على أساس جاف %',25,0,100)+f('rate','دودھ روپے فی کلو|Milk Rs/kg|سعر كيلو الحليب',200)+f('streak','مسلسل سٹارٹر کھانے کے دن|Days eating starter|أيام تناول البادئ',4,0,180,1);
   if(grow)fields+=f('age','عمر ماہ|Age months|العمر بالشهور',mode===1?4:12,1,240,1)+
    s('sex','جنس|Sex|الجنس',['نر|Buck|تيس','خصی|Wether|ذكر مخصي','مادہ|Female|أنثى'])+
    s('type','نشوونما کا گروپ|Growth group|مجموعة النمو',['دیسی|Indigenous|محلي','ڈیری|Dairy|حلّاب','کم از کم 50% بوئر|≥50% Boer|بور 50% فأكثر'])+
    f('target','مطلوبہ وزن kg|Target kg|الهدف كجم',mode===1?35:70,.1,200)+
    f('buy','خرید فی جانور|Purchase Rs/head|سعر شراء الرأس',mode===2?45000:0)+f('sale','فروخت فی جانور|Sale Rs/head|سعر بيع الرأس',mode===2?110000:0)+
    f('other','مدت کا دیگر خرچ فی جانور|Other Rs/head for period|مصاريف أخرى للرأس خلال الفترة',mode===2?5000:0)+
    f('ca','راشن میں کیلشیم %|Ration calcium %|كالسيوم العليقة %',0,0,100)+f('p','راشن میں فاسفورس %|Ration phosphorus %|فوسفور العليقة %',0,0,100);
   if(doe)fields+=f('milk','کل دودھ kg روزانہ|Total milk kg/day|إجمالي الحليب كجم يوميًا',mode===3?3:0,mode===3?.01:0,20)+
    f('kids','بچوں کا دودھ kg|Milk for kids kg|حليب الجداء كجم',mode===3?1:0,0,20)+f('fat','دودھ کی فیٹ %|Milk fat %|دهن الحليب %',4.5,.1,15)+
    f('protein','دودھ کی پروٹین %|Milk protein %|بروتين الحليب %',3.5,.1,15)+f('rate','دودھ روپے فی کلو|Milk Rs/kg|سعر كيلو الحليب',300)+
    f('gest','حمل کے دن، ورنہ 0|Days pregnant, 0 if open|أيام الحمل أو صفر لغير الحامل',mode===4?120:0,0,150,1)+f('litter','متوقع بچے|Expected kids|عدد الجداء المتوقع',2,1,3,1)+
    f('birth','فی بچہ پیدائشی وزن kg|Birth kg per kid|وزن الميلاد للجدي كجم',3,2,5,1);
   if(!kid)fields+=f('density','راشن ME، MJ/kg DM|Diet ME, MJ/kg DM|طاقة العليقة ميغاجول/كجم جاف',10,1,25);
   const other=kids?'goat-feed':'goat-kids';
   root.innerHTML='<section class="go-shell"><nav class="go-tabs">'+(kids?[0,1]:[2,3,4]).map(i=>'<button data-mode="'+i+'" aria-pressed="'+(i===mode)+'">'+t(titles[i])+'</button>').join('')+'</nav>'+
    '<div class="go-line"><h2>'+t(titles[mode])+'</h2><button class="go-light" data-action="reset">'+t('مثال بحال کریں|Reset example|استعادة المثال')+'</button></div>'+
    '<small>'+t('تمام اعداد مثال ہیں۔ ایک جیسے جانوروں کا فی جانور ریکارڈ دیں۔|Example values. Enter per-head figures for similar animals.|القيم أمثلة. أدخل بيانات رأس واحد لحيوانات متشابهة.')+'</small>'+
    '<div id="go-top"></div><div class="go-columns"><div><h2>'+t('جانور کی تفصیل|Animal details|بيانات الحيوان')+'</h2><div class="go-grid">'+fields+'</div>'+
    '<div class="go-line"><h2>'+t(kid?'ٹھوس خوراک|Solid feed|العلف الصلب':'روزانہ خوراک|Daily ration|العليقة اليومية')+'</h2><button data-action="add" class="go-warm">'+t('＋ جزو|＋ Add feed|＋ إضافة علف')+'</button></div>'+
    '<small>'+t('کھائی گئی اصل مقدار گرام میں لکھیں۔ CP اور TDN خشک مادے پر ہیں۔ TDN نامعلوم ہو تو 0 لکھیں۔|Enter actual intake in grams. CP and TDN on dry basis. Zero TDN means unknown.|أدخل الاستهلاك بالجرام والبروتين وTDN على أساس جاف. الصفر في TDN يعني أنه مجهول.')+'</small><div id="go-feeds"></div></div>'+
    '<div class="go-summary"><div id="go-result" aria-live="polite"></div><div class="go-acts"><button data-action="share">'+t('واٹس ایپ|WhatsApp|واتساب')+'</button><button class="go-light" data-action="print">'+t('پرنٹ / PDF|Print / PDF|طباعة / PDF')+'</button></div>'+
    '<details><summary>'+t('حساب اور تحقیقی حوالے|Model and references|النموذج والمراجع')+'</summary><p>'+t('نسل ریکارڈ کے لیے ہے۔ نشوونما کا گروپ خود منتخب کریں۔ عمر 18 ماہ کے بعد بالغ کا حساب ہے۔ چرائی، گرمی اور بیماری کی اضافی توانائی شامل نہیں۔ MP اور CP الگ ہیں۔ وزن، خوراک اور قیمتیں مدت میں مستقل فرض کی ہیں۔|Breed is a label. Choose the growth group separately. Adult model above 18 months. No grazing, heat or illness correction. MP differs from CP. Intake, reference weight and prices held constant.|اختر فئة النمو مستقلة عن السلالة. نموذج البالغين بعد 18 شهرًا. لا يصحح للرعي أو الحر أو المرض. يختلف MP عن CP. يفترض ثبات الاستهلاك والوزن المرجعي والأسعار.')+'</p>'+
    '<a href="https://www-p.mla.com.au/globalassets/mla-corporate/generic/extension-training-and-tools/gig-nutrition.pdf#page=125">MLA 7.10 / 7.11</a><a href="https://extension.psu.edu/creep-feeding-principles-for-lambs-and-kids">Penn State</a><a href="https://goats.langston.edu/nutrient-calculators/">Langston</a></details></div></div>'+
    '<div class="go-ref"><small>'+t('حساب اسی صفحے تک ہے۔ خوراک بدلنے سے پہلے ماہر سے جانچ کرائیں۔|Session only. Review with a nutritionist before changing diets.|لهذه الجلسة فقط. استشر مختصًا قبل تغيير الغذاء.')+'</small><a class="go-link go-light" href="/'+lang+'/'+other+'">'+t(kids?'بکروں اور بکریوں کا راشن|Adult goat planner|تغذية الماعز البالغ':'بکری کے بچوں کا راشن|Kid planner|تغذية الجداء')+'</a></div></section>';
   feedEditor();update();
 }
 function feedEditor(){
  el('feeds').innerHTML=data().rows.map((r,i)=>{
   const input=(k,s,min,max)=>'<label>'+t(s)+'<input type="number" required inputmode="decimal" step="any" min="'+min+'" max="'+max+'" data-row="'+i+'" data-col="'+k+'" value="'+r[k]+'"></label>';
   return '<div class="go-feed"><div class="go-line"><label style="flex:1">'+t('خوراک|Feed|العلف')+'<select data-pick="'+i+'">'+catalog.map((c,j)=>'<option value="'+j+'" '+(j===r.id?'selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select></label><button class="go-light" data-del="'+i+'" aria-label="'+t('حذف کریں|Remove|حذف')+'">×</button></div><div class="go-grid">'+input('g','گرام|Grams|جرام',0,50000)+input('price','روپے فی کلو|Rs/kg|روبية/كجم',0,100000)+input('dm','DM %',.01,100)+input('cp','CP %',0,100)+input('tdn','TDN %',0,100)+'</div></div>';
  }).join('');
 }
 function update(){
  const {v,rows}=data(),kid=mode===0,grow=mode===1||mode===2;
  report='';el('result').innerHTML='';
  const fail=s=>el('top').innerHTML='<p class="go-alert">'+t(s)+'</p>';
  if(root.querySelector('input:invalid'))return fail('خالی خانہ یا حد سے باہر عدد درست کریں۔|Check missing or out-of-range numbers.|تحقق من الأرقام الناقصة أو خارج النطاق.');
  if(grow&&v.target<=v.bw)return fail('ہدف موجودہ وزن سے زیادہ رکھیں۔|Target must exceed current weight.|يجب أن يتجاوز الهدف الوزن الحالي.');
  if(mode>=3&&v.kids>v.milk)return fail('بچوں کا دودھ کل دودھ سے زیادہ ہے۔|Kids cannot drink more than total production.|حليب الجداء يتجاوز الإنتاج.');
  if(kid&&v.streak>v.age)return fail('سٹارٹر کے دن عمر سے زیادہ ہیں۔|Starter days exceed age.|أيام البادئ تتجاوز العمر.');
  const a=goatPlan(mode,v,rows), money=x=>'Rs '+fmt(x,0);
  const line=(s,x)=>'<div class="go-row"><span>'+t(s)+'</span><bdi>'+x+'</bdi></div>';
  const note=s=>'<p class="go-alert">'+t(s)+'</p>';
  let out='',warnings='';
  const headline=kid?['فی خوراک دودھ|Milk per feed|حليب الرضعة',fmt(v.milk*1000/v.times,0)+' g']:grow?['مطلوبہ روزانہ اضافہ|Required daily gain|النمو اليومي المطلوب',fmt(a.adg,0)+' g']:mode===3?['روزانہ فروخت کا دودھ|Saleable milk per day|الحليب المتاح للبيع يوميًا',fmt(a.sold)+' kg']:['اضافی توانائی برائے حمل|Additional pregnancy ME|طاقة الحمل الإضافية',v.gest>0&&v.gest<91?'—':fmt(a.gestME)+' MJ'];
  el('top').innerHTML='<div class="go-answer go-line" style="margin-top:14px"><div>'+t(headline[0])+'<bdi>'+headline[1]+'</bdi></div><div>'+t('روزانہ خرچ فی جانور|Daily feed/head|علف الرأس يوميًا')+'<bdi>'+money(a.expense)+'</bdi></div></div>';
  if(kid){
   out+=block('بچے کی بڑھوتری|Kid growth|نمو الجدي',
    line('پیدائش سے یومیہ اضافہ|Gain since birth|الزيادة منذ الولادة',fmt((v.bw-v.born)*1000/v.age,0)+' g')+
    line('دودھ کا خشک مادہ|Milk solids|جوامد الحليب',fmt(a.liquid)+' g')+line('ٹھوس خوراک کا DM|Solid DM|المادة الجافة الصلبة',fmt(a.solids)+' g')+
    line('مسلسل سٹارٹر کے دن|Days eating starter|أيام تناول البادئ',v.streak)+line('گروپ کا روزانہ دودھ|Group milk/day|حليب المجموعة يوميًا',fmt(v.milk*v.n)+' kg'));
   warnings+=note(v.age<=1?'پہلے دن بوہلی کی فوری ضرورت ہے۔ عام دودھ کا حساب استعمال نہ کریں۔|Day one requires prompt colostrum. Do not use a routine milk plan.|اليوم الأول يحتاج إلى اللبأ سريعًا. تجنب خطة الحليب العادية.':'صاف پانی اور تازہ سٹارٹر دیں۔ درج شدہ دودھ کو خوراکوں میں تقسیم کیا ہے۔ دودھ چھڑانے کے لیے صحت اور مستقل کھپت دیکھیں۔|Provide water and fresh starter. The entered milk is divided across feeds. Check health and sustained intake before weaning.|وفر الماء والبادئ الطازج. يقسم الحليب على الرضعات. تحقق من الصحة وانتظام الأكل قبل الفطام.');
   if(v.bw<v.born)warnings+=note('وزن پیدائش سے کم ہے۔ ڈاکٹر سے معائنہ کرائیں۔|Below birth weight. Seek veterinary review.|أقل من وزن الميلاد. استشر طبيبًا بيطريًا.');
  }
  if(grow){
   out+=block('وزن کا ہدف|Weight milestones|مراحل الوزن',[.333333,.666667,1].map(f=>{let d=Math.round(f*v.days);return line('دن '+d+'|Day '+d,fmt(v.bw+d*a.adg/1000)+' kg')}).join('')+
    line('ایک جانور کی کل لاگت|Total cost/head|تكلفة الرأس',money(a.totalCost))+line('فی کلو اضافے کی خوراک|Feed per kg target gain|العلف لكل كيلو نمو مستهدف',money(a.expense*1000/a.adg))+
    line('برابر قیمت فی کلو|Break-even per kg|التعادل لكل كجم',money(a.totalCost/v.target))+
    (v.sale&&a.solids?line('گروپ کا متوقع منافع|Projected group profit|ربح المجموعة المتوقع',money(a.profit*v.n)):''));
   if(!v.ca||!v.p)warnings+=note('پتھری کے خطرے کا جائزہ لینے کے لیے مکمل راشن کی کیلشیم اور فاسفورس رپورٹ درج کریں۔|Enter whole-ration calcium and phosphorus for a mineral check.|أدخل كالسيوم وفوسفور كامل العليقة لفحص المعادن.');
   else {out+=line('کیلشیم اور فاسفورس|Ca to P|الكالسيوم إلى الفوسفور',fmt(a.ratio)+' : 1');if(a.ratio<2)warnings+=note('تناسب 2 سے کم ہے۔ خصوصاً نر بکروں میں پتھری کا خطرہ ماہر سے چیک کروائیں۔|Ratio below 2. Review stone risk, especially in males.|النسبة أقل من 2. راجع خطر الحصوات خصوصًا للذكور.')}
   if(a.adg>300)warnings+=note('روزانہ اضافہ زیادہ رکھا ہے، مدت چیک کریں۔|Ambitious gain. Review the time available.|هدف مرتفع. راجع المدة.');
  }
  if(mode>=3){
   if(v.milk)out+=block('دودھ اور آمدنی|Milk and returns|الحليب والعائد',line('مجموعی دودھ|Total milk|إجمالي الحليب',fmt(v.milk)+' kg')+line('بچوں کا حصہ|For kids|للجداء',fmt(v.kids)+' kg')+
    line('4% فیٹ والا مساوی دودھ|4% FCM|حليب مصحح لدهن 4%',fmt(a.fcm)+' kg')+line('گروپ کا فروخت والا دودھ|Group saleable milk|حليب المجموعة للبيع',fmt(a.sold*v.n)+' kg')+
    line('روزانہ آمدنی فی بکری|Daily revenue/head|الدخل اليومي للرأس',money(a.income))+line('خوراک کے بعد روزانہ بچت|After feed/head|بعد العلف للرأس',money(a.income-a.expense))+
    line('مدت کی بچت پورا گروپ|Group margin for period|هامش المجموعة للفترة',money((a.income-a.expense)*v.n*v.days))+line('صرف دودھ کے لیے MP|MP for milk alone|بروتين ممثل للحليب فقط',fmt(a.milkMP)+' g'));
   if(v.gest>0&&v.gest<91)warnings+=note('حمل کا اضافی حساب 91 سے 150 دن تک ہے۔ فی الحال حمل کی اضافی ضرورت شامل نہیں۔|Pregnancy allowance available only on days 91–150. Excluded here.|زيادة الحمل للأيام 91–150 فقط ولم تُحسب هنا.');
   if(v.gest>=91)out+=block('حمل کی اضافی ضرورت|Pregnancy additions|إضافات الحمل',line('توانائی ME|Energy ME|الطاقة الممثلة',fmt(a.gestME)+' MJ')+line('پروٹین MP|Protein MP|البروتين الممثل',fmt(a.gestMP)+' g'));
  }
  if(!a.solids&&!kid)warnings+=note('ٹھوس خوراک درج کریں تاکہ خرچ درست ہو۔|Enter solid intake for meaningful costs.|أدخل استهلاك العلف الصلب لحساب التكلفة.');
  out+=block('فی جانور روزانہ|Daily per head|يوميًا لكل رأس',line('کھایا ہوا خشک مادہ|Actual DMI|استهلاك المادة الجافة الفعلي',fmt(a.dm)+' g')+line('خام پروٹین CP|Crude protein|البروتين الخام',fmt(a.cp)+' g')+
   line('ٹھوس خوراک CP|Solid CP|بروتين العلف الصلب',fmt(a.solidCP)+' %')+line('ٹھوس خوراک TDN|Solid TDN|TDN للعلف الصلب',fmt(a.solidTDN)+' %')+
   line('بقا کی توانائی|Maintenance ME|طاقة الصيانة',fmt(a.maintenance)+' MJ')+line('تخمینی ضرورت ME|Estimated ME need|الطاقة الممثلة المقدرة',fmt(a.me)+' MJ')+
   (a.growthMP?line('بقا اور بڑھوتری MP|Maintenance + gain MP|البروتين الممثل للصيانة والنمو',fmt(a.growthMP)+' g'):'')+
   (kid?'':line('توانائی پوری کرنے کا DM|DM for energy|المادة الجافة للطاقة',fmt(a.dmForEnergy*1000,0)+' g')+line('راشن سے توانائی|Feed ME|طاقة العلف',fmt(a.dm*v.density/1000)+' MJ'))+
   line('گروپ کا روزانہ خرچ|Feed/day for group|علف المجموعة يوميًا',money(a.expense*v.n))+line('مدت کا خرچ پورا گروپ|Period feed for group|علف المجموعة للفترة',money(a.expense*v.days*v.n)));
  const mix=rows.filter(r=>r.g>0).map(r=>line(esc(r.name).replaceAll('|',' '),fmt(r.g*v.n/1000,3)+' kg')).join('');
  el('result').innerHTML=warnings+out+(mix?block('پورے گروپ کی روزانہ خوراک|Daily group feed|علف المجموعة اليومي',mix):'')+
   '<small>'+t('توانائی کا اندازہ مکمل متوازن راشن کی تصدیق نہیں۔ اضافی اخراجات اور چرائی الگ چیک کریں۔|Energy alone does not establish ration adequacy. Review extra costs and grazing.|الطاقة وحدها لا تحدد كفاية العليقة. راجع التكاليف الإضافية والرعي.')+'</small>';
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
