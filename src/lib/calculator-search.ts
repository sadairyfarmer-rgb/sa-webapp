import type { Kind } from "./livestock";
import type { PublicLang } from "./site";

type Copy = { title:string; desc:string; question:string; answer:string };
export const searchCopy: Record<Kind, Record<PublicLang,Copy> & {blogs:string[]}> = {
  "feed-mill": {
    "ur": {
      "title": "ونڈا فارمولیشن کیلکولیٹر، فی بوری لاگت اور پروٹین",
      "desc": "بیچ کا وزن، اجزا کے ریٹ، پیکنگ اور مزدوری درج کریں۔ پروٹین، فی کلو لاگت اور بوری کی قیمت کا حساب دیکھیں۔",
      "question": "40 کلو کی بوری کتنے کی پڑے گی؟",
      "answer": "اگر 1000 کلو مکسچر کی مکمل لاگت 95,000 روپے ہے تو 25 بوریاں بنیں گی۔ فی بوری 3,800 روپے۔"
    },
    ar: {
      "title": "حاسبة تركيب العلف المركز وتكلفة الكيس في باكستان",
      "desc": "أدخل أسعار المكونات ووزن الخلطة وتكاليف التعبئة والعمل لتقدير البروتين الخام وتكلفة الكيلو وسعر الكيس.",
      "question": "كم يكلف كيس علف مركز بوزن 40 كجم؟",
      "answer": "تعطي خلطة وزنها 1,000 كجم وتكلفتها 95,000 روبية 25 كيسًا، وزن كل منها 40 كجم. بقسمة 95,000 على 25 تصبح تكلفة الكيس 3,800 روبية."
    },
    "en": {
      "title": "Wanda formulation calculator Pakistan – cost per bag",
      "desc": "Enter ingredient prices, batch size, packing and labour to estimate crude protein, cost per kg and price per bag in Pakistan.",
      "question": "What does a 40 kg bag of wanda cost?",
      "answer": "A 1,000 kg batch costing Rs 95,000 makes 25 bags of 40 kg. Divide Rs 95,000 by 25 to get Rs 3,800 per bag."
    },
    "blogs": [
      "feed-balancing-dry-matter-protein"
    ]
  },
  "buffalo": {
    "ur": {
      "title": "بھینس کا راشن کیلکولیٹر، دودھ، فیٹ اور خشک مادہ",
      "desc": "نیلی راوی یا کنڈی بھینس کا وزن، دودھ اور فیٹ درج کریں۔ خشک مادے کا ہدف اور راشن کی یومیہ لاگت دیکھیں۔",
      "question": "بھینس کو 10 کلو سائلج سے کتنا خشک مادہ ملے گا؟",
      "answer": "30% خشک مادے پر 10 کلو سائلج سے 3 کلو خشک مادہ ملتا ہے۔ یہ مکمل یومیہ ضرورت کا صرف ایک حصہ ہے۔"
    },
    ar: {
      "title": "حاسبة تغذية الجاموس واستهلاك المادة الجافة ودهن الحليب",
      "desc": "استخدم الوزن وإنتاج الحليب ونسبة الدهن لتقدير المادة الجافة والتكلفة اليومية لعليقة جاموس نيلي رافي وكوندي.",
      "question": "كمية المادة الجافة في 10 كجم من السيلاج؟",
      "answer": "إذا كانت نسبة المادة الجافة 30% توفر كمية 10 كجم من السيلاج 3 كجم من المادة الجافة، وهي جزء من العليقة اليومية."
    },
    "en": {
      "title": "Buffalo feed calculator – DMI and milk fat",
      "desc": "Use weight, milk yield and fat to estimate daily dry matter intake and ration cost for Nili-Ravi or Kundi buffaloes.",
      "question": "How much dry matter is in 10 kg of silage?",
      "answer": "At 30% dry matter, 10 kg of silage supplies 3 kg of dry matter. This is one part of the daily ration."
    },
    "blogs": [
      "buffalo-ration-dmi-6-fcm"
    ]
  },
  "dairy-cow": {
    "ur": {
      "title": "دودھ والی گائے کا راشن اور فی کلو دودھ پر خوراک کا خرچ",
      "desc": "گائے کا وزن، روزانہ دودھ اور چارے کے نرخ درج کریں۔ فی کلو دودھ پر خوراک کا خرچ اور خوراک نکال کر آمدنی دیکھیں۔",
      "question": "فی کلو دودھ پر خوراک کا خرچ کیسے نکالیں؟",
      "answer": "روزانہ خوراک 1,200 روپے اور دودھ 15 کلو ہو تو فی کلو دودھ پر خوراک 80 روپے پڑتی ہے۔"
    },
    ar: {
      "title": "حاسبة عليقة الأبقار الحلوب وتكلفة العلف لكل كيلو حليب",
      "desc": "أدخل وزن البقرة وإنتاج الحليب وأسعار العلف لتقدير تكلفة تغذية كل كيلو حليب والإيراد بعد خصم العلف.",
      "question": "كم تبلغ تكلفة العلف لكل كيلو من الحليب؟",
      "answer": "بقسمة تكلفة العلف اليومية البالغة 1,200 روبية على 15 كجم حليب تكون تكلفة العلف 80 روبية لكل كجم. تُحسب المصاريف الأخرى بشكل منفصل."
    },
    "en": {
      "title": "Dairy cow ration calculator – feed cost per kg milk",
      "desc": "Enter cow weight, milk yield and feed prices to calculate feed cost per kg of milk and income after feed costs.",
      "question": "How much feed cost goes into a kilogram of milk?",
      "answer": "Divide Rs 1,200 of daily feed by 15 kg of milk to get Rs 80 per kg of milk. Other farm costs are separate."
    },
    "blogs": [
      "feed-balancing-dry-matter-protein"
    ]
  },
  "qurbani-feed": {
    "ur": {
      "title": "قربانی کے بیل کی خوراک اور عید تک وزن کا کیلکولیٹر",
      "desc": "موجودہ وزن، مطلوبہ وزن اور عید تک دن درج کریں۔ ونڈا، سبز چارہ، توڑی اور سائلج کی روزانہ اور کل لاگت دیکھیں۔",
      "question": "90 دن میں 45 کلو اضافے کے لیے روزانہ کتنا وزن بڑھنا چاہیے؟",
      "answer": "45 کو 90 پر تقسیم کرنے سے 0.5 کلو یعنی 500 گرام روزانہ کا ہدف بنتا ہے۔ یہ نتیجے کی ضمانت نہیں۔"
    },
    ar: {
      "title": "حاسبة تسمين أضاحي الأبقار حتى العيد",
      "desc": "أدخل الوزن الحالي والمستهدف والأيام المتبقية للعيد لتقدير الزيادة اليومية وتكلفة العلف المركز والأخضر والتبن والسيلاج.",
      "question": "ما الزيادة اليومية اللازمة لاكتساب 45 كجم في 90 يومًا؟",
      "answer": "اقسم 45 على 90. الهدف 0.5 كجم أي 500 جرام يوميًا. قد يختلف النمو الفعلي."
    },
    "en": {
      "title": "Qurbani bull feed calculator – daily gain to Eid",
      "desc": "Enter starting weight, target weight and days to Eid. Estimate daily gain and the cost of wanda, green fodder, straw and silage.",
      "question": "What daily gain would add 45 kg in 90 days?",
      "answer": "Divide 45 kg by 90 days. The target is 0.5 kg or 500 g per day. Actual growth can differ."
    },
    "blogs": [
      "qurbani-janwar-eid-tak-tayar-karein",
      "cattle-fattening-sahiwal-bhagnari-brahman"
    ]
  },
  "brahman": {
    "ur": {
      "title": "برہمن بیل کی فیٹننگ، روزانہ وزن اور فی کلو خرچ",
      "desc": "برہمن اور کراس بیل کے دو وزن اور وقفہ درج کریں۔ عمومی بیف ماڈل سے مطلوبہ بڑھوتری اور فی کلو اضافے کا خرچ دیکھیں۔",
      "question": "فی کلو بڑھوتری پر خوراک کتنے کی پڑی؟",
      "answer": "30 دن میں خوراک 21,000 روپے اور ناپا ہوا اضافہ 21 کلو ہو تو صرف خوراک کا خرچ 1,000 روپے فی کلو اضافہ ہے۔"
    },
    ar: {
      "title": "حاسبة تسمين ثيران البراهمان وتكلفة النمو",
      "desc": "قارن النمو المقاس بالنمو المستهدف لثيران البراهمان وهجنها. تستند التقديرات إلى نموذج عام لأبقار اللحم.",
      "question": "كيف أحسب تكلفة العلف لكل كيلو مكتسب؟",
      "answer": "إذا بلغت نفقات العلف 21,000 روبية خلال 30 يومًا وزاد وزن الثور 21 كجم، فتكلفة العلف وحده 1,000 روبية لكل كجم مكتسب."
    },
    "en": {
      "title": "Brahman bull fattening calculator – cost of gain",
      "desc": "Compare measured growth with a target for Brahman and crossbred bulls. Feed estimates use a general beef model.",
      "question": "How do I measure feed cost per kg gained?",
      "answer": "If feed costs Rs 21,000 over 30 days and the bull gains 21 kg in that period, the feed alone costs Rs 1,000 per kg gained."
    },
    "blogs": [
      "cattle-fattening-sahiwal-bhagnari-brahman"
    ]
  },
  "desi": {
    "ur": {
      "title": "ساہیوال، سبی بھاگناڑی اور دیسی بیل کا وزن کیلکولیٹر",
      "desc": "ساہیوال، سبی بھاگناڑی اور مقامی بیل کا پچھلا اور موجودہ وزن درج کریں۔ روزانہ اضافہ اور چارے کا بجٹ دیکھیں۔",
      "question": "دیسی بیل کی حقیقی روزانہ بڑھوتری کتنی ہے؟",
      "answer": "وزن 250 سے 268 کلو ہوا اور 30 دن گزرے تو اوسط اضافہ 600 گرام روزانہ ہے۔"
    },
    ar: {
      "title": "حاسبة نمو ثيران الساهيوال والسيبي بهاغناري",
      "desc": "تابع الوزن وتكلفة التغذية للساهيوال والسيبي بهاغناري والثيران المحلية باستخدام وزنتين ونموذج عام لأبقار اللحم.",
      "question": "كيف أقيس الزيادة اليومية لثور محلي؟",
      "answer": "الزيادة من 250 إلى 268 كجم في 30 يومًا تعادل 18 كجم مقسومة على 30، أي 600 جرام يوميًا."
    },
    "en": {
      "title": "Sahiwal and Sibi Bhagnari bull growth calculator",
      "desc": "Track weight changes and feed costs for Sahiwal, Sibi Bhagnari and local bulls using two weighings and a general beef model.",
      "question": "What is the measured daily gain of a local bull?",
      "answer": "A change from 250 to 268 kg over 30 days is 18 kg divided by 30, or 600 g per day."
    },
    "blogs": [
      "cattle-fattening-sahiwal-bhagnari-brahman"
    ]
  },
  "heifer": {
    "ur": {
      "title": "ہیفر کی بڑھوتری اور بالغ وزن کا فیصد کیلکولیٹر",
      "desc": "بچھڑی کے موجودہ اور متوقع بالغ وزن کا تناسب، مطلوبہ روزانہ اضافہ اور خوراک کا خرچ معلوم کریں۔",
      "question": "بچھڑی بالغ وزن کے کتنے فیصد تک پہنچی؟",
      "answer": "220 کلو بچھڑی اور 550 کلو متوقع بالغ وزن پر تناسب 40% بنتا ہے۔"
    },
    ar: {
      "title": "حاسبة نمو العجلات ونسبة وزنها إلى وزن النضج",
      "desc": "قارن وزن العجلة بوزنها المتوقع عند النضج وقدّر الزيادة اليومية وتكلفة العلف.",
      "question": "كم بلغت نسبة وزن العجلة إلى وزن النضج؟",
      "answer": "اقسم 220 كجم على 550 كجم واضرب في 100. النتيجة 40%. لا يكفي هذا المؤشر وحده لتحديد جاهزية التلقيح."
    },
    "en": {
      "title": "Heifer growth calculator – percent of mature weight",
      "desc": "Compare a heifer’s current weight with expected mature weight and estimate daily gain and feed costs.",
      "question": "What percentage of mature weight has a heifer reached?",
      "answer": "Divide 220 kg by an expected mature weight of 550 kg and multiply by 100. The result is 40%. This measure alone cannot establish breeding readiness."
    },
    "blogs": [
      "heifer-growth-dry-cow-budget"
    ]
  },
  "calf-starter": {
    "ur": {
      "title": "بچھڑے اور کٹے کا دودھ اور کاف سٹارٹر کیلکولیٹر",
      "desc": "بچھڑے یا کٹے کی عمر اور وزن سے دودھ اور سٹارٹر کا تخمینہ لگائیں اور سٹارٹر مکسچر میں پروٹین چیک کریں۔",
      "question": "روزانہ سٹارٹر کا اصل استعمال کیسے ناپیں؟",
      "answer": "500 گرام رکھا، 150 گرام بچا اور کوئی ضیاع نہیں ہوا تو 350 گرام کھایا گیا۔"
    },
    ar: {
      "title": "حاسبة حليب العجول والعلف البادئ حسب الأسبوع",
      "desc": "قدّر كمية الحليب والعلف البادئ لعجول الأبقار والجاموس حسب العمر والوزن وقارنها بالاستهلاك المقاس.",
      "question": "كيف أقيس استهلاك العلف البادئ فعليًا؟",
      "answer": "إذا قدمت 500 جرام وبقي 150 جرامًا، يكون الاستهلاك 350 جرامًا بافتراض عدم انسكاب العلف."
    },
    "en": {
      "title": "Calf starter calculator – milk and starter by week",
      "desc": "Estimate milk and starter amounts for cattle and buffalo calves by age and weight. Compare the plan with measured intake.",
      "question": "How can I measure actual starter intake?",
      "answer": "If you offer 500 g and 150 g remains, intake is 350 g, assuming no spillage."
    },
    "blogs": [
      "bachhre-ki-parwarish-doodh-starter-weaning",
      "sahiwal-calf-starter-growth"
    ]
  },
  "calf-grower": {
    "ur": {
      "title": "دودھ چھڑانے کے بعد کاف گروور اور وزن کا کیلکولیٹر",
      "desc": "دودھ چھڑانے کے بعد موجودہ وزن اور ہدف درج کریں۔ اگلے 30 دن کی بڑھوتری اور گروور راشن کی لاگت کا تخمینہ دیکھیں۔",
      "question": "اگلے 30 دن کا وزن کیسے نکالیں؟",
      "answer": "115 کلو آغاز اور 500 گرام یومیہ فرضی ہدف پر 30 دن بعد ہدف 130 کلو ہوگا۔"
    },
    ar: {
      "title": "حاسبة نمو العجول بعد الفطام",
      "desc": "خطط للنمو وتكلفة العليقة بعد الفطام باستخدام الوزن الحالي والمستهدف ونقطة قياس بعد 30 يومًا.",
      "question": "ما الوزن المستهدف بعد 30 يومًا؟",
      "answer": "وزن البداية 115 كجم والهدف 500 جرام يوميًا. تعادل الزيادة 15 كجم خلال 30 يومًا فيصبح الهدف 130 كجم."
    },
    "en": {
      "title": "Calf grower calculator – post-weaning weight gain",
      "desc": "Plan post-weaning calf growth and ration costs using current weight, target weight and a 30-day checkpoint.",
      "question": "What is the target weight after 30 days?",
      "answer": "Starting at 115 kg with a target of 500 g per day adds 15 kg in 30 days, giving a target of 130 kg."
    },
    "blogs": [
      "sahiwal-calf-starter-growth"
    ]
  },
  "hf-jersey": {
    "ur": {
      "title": "ایچ ایف اور جرسی گائے کا راشن، دودھ کی فیٹ اور پروٹین",
      "desc": "ایچ ایف اور جرسی گائے کے دودھ، فیٹ، پروٹین اور دورِ شیر سے خوراک کا تخمینہ دیکھیں۔ حساب ہولسٹین ماڈل پر ہے۔",
      "question": "دودھ میں فیٹ کا وزن کیسے نکالیں؟",
      "answer": "20 کلو دودھ اور 4% فیٹ کا مطلب 0.8 کلو دودھ کی چکنائی ہے۔"
    },
    ar: {
      "title": "حاسبة علائق هولشتاين وجيرسي ومكونات الحليب",
      "desc": "قدّر الاحتياجات من كمية الحليب والدهن والبروتين وأيام الإدرار. يعطي نموذج هولشتاين تقديرًا تقريبيًا لجيرسي.",
      "question": "ما وزن الدهن في حليب اليوم؟",
      "answer": "اضرب 20 كجم من الحليب في 4% فيكون وزن الدهن 0.8 كجم."
    },
    "en": {
      "title": "HF and Jersey cow feed calculator – milk components",
      "desc": "Estimate feed needs from milk, fat, protein and days in milk. The Holstein model is an approximation for Jersey cows.",
      "question": "How much milk fat is in a day's yield?",
      "answer": "Multiply 20 kg of milk by 4% to get 0.8 kg of milk fat."
    },
    "blogs": [
      "hf-cow-dmi-milk-feed"
    ]
  },
  "dry-pregnant": {
    "ur": {
      "title": "خشک اور حاملہ جانور کی خوراک کا بجٹ کیلکولیٹر",
      "desc": "خشک گائے یا بھینس کی یومیہ خوراک اور بچہ دینے تک دن درج کریں۔ ایک جانور یا پورے گروپ کا بجٹ دیکھیں۔",
      "question": "بچہ دینے تک خوراک کا بجٹ کتنا ہوگا؟",
      "answer": "45 دن اور روزانہ 750 روپے پر ایک جانور کا تخمینہ 33,750 روپے ہے، بشرطیکہ خرچ مستقل رہے۔"
    },
    ar: {
      "title": "حاسبة ميزانية العلف للأبقار الجافة والحوامل",
      "desc": "أدخل التكلفة اليومية والأيام المتبقية للولادة لتخطيط ميزانية بقرة أو جاموسة جافة أو مجموعة حوامل.",
      "question": "ما تكلفة التغذية حتى الولادة؟",
      "answer": "بتكلفة 750 روبية يوميًا لمدة 45 يومًا تبلغ التكلفة 33,750 روبية للرأس إذا ثبت الاستهلاك والأسعار."
    },
    "en": {
      "title": "Dry and pregnant cow feed budget calculator",
      "desc": "Use daily feed costs and days to calving to budget for a dry cow or buffalo or a group of pregnant animals.",
      "question": "What will feed cost until calving?",
      "answer": "At Rs 750 per day for 45 days, feed costs Rs 33,750 for one animal if intake and prices stay constant."
    },
    "blogs": [
      "heifer-growth-dry-cow-budget"
    ]
  }
};
