import type { PublicLang } from "./site";
import type { BlogPost } from "./blog";

type Copy = [string, string, string, string, string, string, string, string];
type Source = { name: string; url: string };
type Guide = Record<PublicLang, Copy> & { slug: string; tool: string; sources: Source[] };

export const guides: Guide[] = [
  {
    "slug": "feed-balancing-dry-matter-protein",
    "tool": "feed-balancing",
    "sources": [
      {
        "name": "Jud Heinrichs & Coleen M. Jones · Penn State Extension · Determining Forage Dry Matter",
        "url": "https://extension.psu.edu/determining-forage-dry-matter"
      }
    ],
    "ur": [
      "فیڈ بیلنس کیسے کریں؟ سائلج، ونڈے اور پروٹین کا حساب",
      "اگر سائلج پہلے سے گیلا ہو جائے تو اسی وزن میں کم خوراک ملتی ہے۔ دو اجزا کی مثال سے خشک مادہ، خام پروٹین اور اصل قیمت نکالیں۔",
      "نئی ٹرالی میں کتنا پانی آیا؟",
      "پین اسٹیٹ کے جڈ ہائنرکس اور کولین جونز نے چارے کا خشک مادہ معلوم کرنے کا طریقہ سمجھایا ہے۔ پہلے مختلف جگہوں سے نمائندہ نمونہ لیں۔ لیب رپورٹ میں نمی 70% ہو تو خشک مادہ 30% ہے۔ 10 کلو سائلج سے 3 کلو خشک مادہ ملے گا۔ اگلی کھیپ میں خشک مادہ 25% نکلے تو اتنے ہی خشک مادے کے لیے 12 کلو سائلج درکار ہوگا۔ دونوں کھیپوں کی توانائی اور پروٹین بھی دیکھیں۔",
      "دو فیڈ کا پروٹین کیسے جمع کریں؟",
      "فرض کریں 10 کلو سائلج میں 30% خشک مادہ اور خشک بنیاد پر 8% پروٹین ہے۔ اس سے 240 گرام پروٹین ملا۔ 4 کلو ونڈے میں 90% خشک مادہ اور خشک بنیاد پر 17% پروٹین ہو تو 612 گرام مزید ملیں گے۔ کل 6.6 کلو خشک مادے میں 852 گرام پروٹین ہے، یعنی 12.91%۔ یہ دو اجزا کا حساب ہے۔ مکمل راشن کے لیے باقی چارہ اور معدنیات بھی گنیں۔",
      "خریداری سے پہلے ایک سوال",
      "اگر بوری پر 17% اصل وزن کے حساب سے لکھا ہے تو 4 کلو میں 680 گرام پروٹین ہوگا۔ اس پر دوبارہ 90% لگانے سے 68 گرام کم گنیں گے۔ اسی طرح 23 روپے فی کلو سائلج کو 0.30 سے تقسیم کریں تو فی کلو خشک مادہ 76.67 روپے پڑتا ہے۔ کیلکولیٹر میں پروٹین خشک بنیاد پر ڈالیں۔ اصل وزن والی 17% قدر کو 0.90 سے تقسیم کر کے 18.89% لکھیں۔"
    ],
    ar: [
      "موازنة السيلاج والعلف المركز على أساس المادة الجافة",
      "تقل كمية المادة الجافة في السيلاج الرطب حتى مع ثبات الوزن. يوضح المثال حساب المادة الجافة والبروتين والتكلفة لمكوّنين.",
      "افحص الرطوبة عند الاستلام",
      "يشرح جَد هاينريكس وكولين جونز قياس المادة الجافة. خذ عينات من عدة أماكن في الحمولة. عند رطوبة 70% توفر 10 كجم سيلاج 3 كجم مادة جافة. وعند انخفاض نسبة المادة الجافة إلى 25% تحتاج إلى 12 كجم لتوفير الكمية نفسها. أعد فحص الطاقة والبروتين عند تغير الدفعة.",
      "اجمع جرامات البروتين قبل حساب النسبة",
      "توفر 10 كجم من السيلاج بمادة جافة 30% وبروتين 8% من المادة الجافة 240 جرامًا من البروتين. وتضيف 4 كجم علف مركز بمادة جافة 90% وبروتين 17% منها 612 جرامًا. اقسم 852 على 6,600 جرام مادة جافة لتحصل على 12.91% بروتين خام. احسب بقية المكونات لتقييم العليقة كاملة.",
      "راجع الملصق قبل الشراء",
      "إذا كانت نسبة 17% من الوزن المقدّم، فإن 4 كجم تحتوي على 680 جرامًا من البروتين. تطبيق معامل الجفاف مرة ثانية ينقص الناتج 68 جرامًا. أدخل في الحاسبة 17 ÷ 0.90 = 18.89%. وعند سعر 23 روبية لكيلو السيلاج بمادة جافة 30%، يكلف كيلو المادة الجافة 76.67 روبية."
    ],
    "en": [
      "How to balance silage and concentrate on a dry matter basis",
      "A wetter load of silage delivers less dry matter at the same weight. Work out dry matter, crude protein and cost from a two-feed example.",
      "Check moisture on delivery",
      "Jud Heinrichs and Coleen Jones explain how to measure forage dry matter. Sample several points in the load. At 70% moisture, 10 kg of silage supplies 3 kg DM. At 25% DM it takes 12 kg to supply the same dry weight. Check protein and energy again when the batch changes.",
      "Add grams of protein before calculating a percentage",
      "For 10 kg silage at 30% DM and 8% CP on DM, protein is 240 g. Four kg concentrate at 90% DM and 17% CP on DM adds 612 g. Divide 852 g by 6,600 g DM to obtain 12.91% CP. Include all other feeds when assessing the full ration.",
      "Check the label before buying",
      "If 17% CP is as fed, 4 kg contains 680 g. Applying the DM factor again would lose 68 g on paper. Enter 17 ÷ 0.90 = 18.89% on the calculator’s DM basis. For silage costing Rs 23/kg at 30% DM, the dry-matter cost is Rs 76.67/kg."
    ]
  },
  {
    "slug": "cattle-fattening-sahiwal-bhagnari-brahman",
    "tool": "qurbani-feed",
    "sources": [
      {
        "name": "M. A. Jabbar, Aziz-ur-Rehman, M. Fiaz et al. (2009) · Pakistan Journal of Zoology, Suppl. 9, 401–407",
        "url": "https://www.researchgate.net/publication/318222214_Comparative_Performance_of_Calves_of_Buffalo_and_Different_Breeds_of_Cattle_on_Feed_Lot_Fattening"
      },
      {
        "name": "A. Waheed, A. U. Hyder & M. S. Khan (2003) · Pakistan Veterinary Journal 23(3)",
        "url": "https://www.pvj.com.pk/pdf-files/23_3/134-142.pdf"
      },
      {
        "name": "J. C. Paschal, J. O. Sanders, J. L. Kerr et al. (1995) · Journal of Animal Science",
        "url": "https://pubmed.ncbi.nlm.nih.gov/7601767/"
      },
      {
        "name": "Oklahoma State University Extension · An Introduction to Finishing Beef",
        "url": "https://extension.okstate.edu/fact-sheets/an-introduction-to-finishing-beef"
      }
    ],
    "ur": [
      "ساہیوال، سبی بھاگناڑی اور برہمن بیل کا وزن کیسے بڑھائیں؟",
      "قربانی کی تاریخ سے پہلے بیل کا مطلوبہ وزن، روزانہ اضافہ اور فی کلو خرچ نکالیں۔ پاکستانی آزمائشوں کے نتائج کو اپنے جانور کے وزن سے ملائیں۔",
      "ساہیوال، چولستانی اور نیلی راوی کا موازنہ",
      "مخدوم عبدالجبار اور ساتھیوں نے 2009 میں 30 نر جانوروں پر 92 دن کی آزمائش شائع کی۔ ساہیوال، چولستانی، داجل، فریزین کراس، مقامی مویشی اور نیلی راوی کے کٹے شامل تھے۔ گروپوں کی اوسط بڑھوتری 849 سے 937 گرام روزانہ رہی۔ وزن بڑھنے کی رفتار میں شماریاتی طور پر واضح فرق نہیں ملا۔ ہر گروپ میں صرف 5 جانور تھے، اس لیے خریدتے وقت اسی جانور کے دو پچھلے وزن مانگیں۔",
      "سبی اور برہمن کی تحقیق کہاں لاگو ہوتی ہے؟",
      "اے وحید، اے یو حیدر اور ایم ایس خان نے سبی میں بھاگناڑی اور ڈراٹ ماسٹر کراس کی مادہ بچیوں کا ریکارڈ دیکھا۔ پیدائش کے سال کا اثر ملا۔ دودھ چھڑانے سے پہلے کی یہ بڑھوتری بالغ بیل پر لاگو کرنا درست نہیں۔ جے سی پاسکل اور ساتھیوں کی تحقیق میں سرخ اور سرمئی برہمن کراس بعض دوسری زیبو کراس نسلوں سے تیز بڑھے۔ ان کی مائیں ہیرفورڈ تھیں۔ خالص برہمن کے لیے اپنا وزن ریکارڈ رکھیں۔",
      "ہر 14 دن بعد ہدف دوبارہ دیکھیں",
      "350 سے 500 کلو تک 180 دن میں پہنچنے کے لیے روزانہ 833 گرام اضافہ چاہیے۔ اگر 14 دن بعد وزن 358 کلو ہو تو اصل رفتار 571 گرام ہے۔ باقی 166 دن میں 142 کلو، یعنی 855 گرام روزانہ درکار ہیں۔ ایک ہی ترازو پر خوراک سے پہلے وزن لیں۔ بچا ہوا چارہ، پانی، گرمی اور بیماری دیکھیں۔ دانہ آہستہ بدلیں۔ روزانہ خوراک 600 روپے پڑے اور اضافہ 0.8 کلو ہو تو صرف خوراک کا خرچ 750 روپے فی کلو اضافہ ہے۔"
    ],
    ar: [
      "تسمين الساهيوال والبهاغناري والبراهمان لموعد بيع محدد",
      "استخدم وزنتين لتقدير النمو اليومي والتكلفة حتى البيع. تعرّف إلى حدود تطبيق نتائج دراسات السلالات على حيوانك.",
      "نتائج تجربة تسمين باكستانية",
      "تابع م. أ. جبار وزملاؤه 30 ذكرًا مدة 92 يومًا من الساهيوال والتشوليستاني والدجال وهجن الفريزيان والأبقار المحلية وجاموس نيلي رافي. تراوح متوسط النمو بين 849 و937 جرامًا يوميًا دون فرق إحصائي دال بين السلالات. ضمت كل مجموعة خمسة رؤوس فقط. اطلب سجل أوزان مؤرخًا قبل الشراء.",
      "متى تصلح المقارنة بين السلالات؟",
      "درس وحيد وحيدر وخان إناث هجن بهاغناري ودروت ماستر في سيبي ووجدوا أثرًا لسنة الميلاد. لا تحدد بيانات ما قبل الفطام هدف ثور بالغ. وجد فريق باسكال نموًا أسرع لهجن البراهمان الحمراء والرمادية من عدة هجن زيبو أخرى ذات أمهات هيرفورد. سجّل أداء حيواناتك النقية على حدة.",
      "أعد الحساب بعد 14 يومًا",
      "الانتقال من 350 إلى 500 كجم في 180 يومًا يتطلب 833 جرامًا يوميًا. إذا صار الوزن 358 كجم في اليوم 14 فالنمو الفعلي 571 جرامًا يوميًا ويتطلب اكتساب 142 كجم في 166 يومًا 855 جرامًا يوميًا. زن قبل التغذية بالميزان نفسه وراجع المتبقي والماء والحرارة والصحة قبل التغيير التدريجي. عند إنفاق 600 روبية ونمو 0.8 كجم يوميًا يكلف الكيلو المكتسب 750 روبية."
    ],
    "en": [
      "Fattening Sahiwal, Bhagnari and Brahman cattle for a target date",
      "Use two weighings to estimate the daily gain and cost needed for a sale date. See which Pakistani and Brahman studies apply to your animal.",
      "What a Pakistan feedlot trial showed",
      "M. A. Jabbar and colleagues followed 30 males for 92 days. Groups included Sahiwal, Cholistani, Dajal, Friesian crosses, local cattle and Nili-Ravi buffalo. Group means ranged from 849 to 937 g/day without a statistically significant breed difference. Each group contained only five animals. Ask for dated weights before buying.",
      "Which breed comparisons transfer?",
      "A. Waheed, A. U. Hyder and M. S. Khan studied female Bhagnari and Droughtmaster crosses at Sibi. Birth year mattered. These pre-weaning data cannot set an adult bull’s target. J. C. Paschal’s team found faster gain in red and grey Brahman crosses than in several other zebu crosses, all from Hereford dams. Record your own purebred performance.",
      "Recalculate after 14 days",
      "Going from 350 to 500 kg in 180 days takes 833 g/day. At 358 kg on day 14, actual gain is 571 g/day. The remaining 142 kg in 166 days requires 855 g/day. Weigh before feeding on the same scale. Check refusals, water, heat and health before gradually changing concentrate. At Rs 600/day and 0.8 kg/day, feed costs Rs 750 per kg gained."
    ]
  },
  {
    "slug": "goat-fattening-feed-cost",
    "tool": "goat-feed",
    "sources": [
      {
        "name": "A. K. Almeida, E. Kebreab, K. T. Resende, A. N. Medeiros & I. A. M. A. Teixeira (2020) · Animal",
        "url": "https://pubmed.ncbi.nlm.nih.gov/32172707/"
      },
      {
        "name": "Meat & Livestock Australia · Going into Goats, Module 7, Tools 7.10–7.11",
        "url": "https://www.mla.com.au/globalassets/mla-corporate/generic/extension-training-and-tools/gig-nutrition.pdf#page=125"
      },
      {
        "name": "Melanie Barkley · Penn State Extension · Creep feeding",
        "url": "https://extension.psu.edu/creep-feeding-principles-for-lambs-and-kids"
      },
      {
        "name": "MSD Veterinary Manual · Nutritional Diseases of Goats",
        "url": "https://www.msdvetmanual.com/management-and-nutrition/nutrition-goats/nutritional-diseases-of-goats"
      }
    ],
    "ur": [
      "بکرے کی فربہ کاری میں روزانہ وزن اور ونڈے کا خرچ",
      "40 کلو کے بکرے کو 70 کلو تک لے جانے کا ہدف رکھیں تو ہر ہفتے کیا چیک کریں؟ وزن، چارے کی کھپت اور کیلشیم کا حساب ایک ساتھ سمجھیں۔",
      "دیسی یا بوئر کراس کا انتخاب",
      "اے کے المیڈا اور ساتھیوں نے بڑھتے ہوئے نر بکروں کی مختلف آزمائشیں اکٹھی کر کے ڈیری، گوشت اور مقامی اقسام کا موازنہ کیا۔ جسم کی پختگی سے بھی توانائی کی ضرورت بدلتی تھی۔ ہمارے کیلکولیٹر میں نسل نام کے لیے ہے۔ نشوونما کا گروپ الگ چنیں۔ ٹیڈی یا بیتل کو صرف بڑے قد کی وجہ سے بوئر کراس کے خانے میں نہ ڈالیں۔ اس گروپ کے لیے کم از کم آدھا بوئر نسب معلوم ہونا چاہیے۔",
      "ہفتہ وار ترازو سے کیا فیصلہ کریں؟",
      "40 سے 70 کلو تک 180 دن میں پہنچنے کا حساب 167 گرام روزانہ بنتا ہے۔ 14 دن بعد ہدف تقریباً 42.33 کلو ہے۔ اگر وزن 41.4 کلو نکلا تو رفتار 100 گرام روزانہ ہوئی۔ 150 روپے روز کی خوراک پر ہر کلو اضافہ 1,500 روپے میں پڑا۔ اسی خرچ پر 150 گرام روزانہ اضافہ ہو تو لاگت 1,000 روپے ہوتی ہے۔ فروخت کی متوقع قیمت کو اصل رفتار سے دوبارہ دیکھیں۔",
      "دانہ بڑھانے سے پہلے حفاظت",
      "پورے راشن کی خشک بنیاد پر کیلشیم 0.6% اور فاسفورس 0.3% ہو تو تناسب 2 بنتا ہے۔ یہ صرف ایک جانچ ہے۔ نر اور خصی بکروں میں پانی کی دستیابی، معدنیات کی اصل مقدار اور پیشاب کی کیفیت بھی اہم ہیں۔ خوراک بدلتے وقت پرانی اور نئی خوراک بتدریج ملائیں۔ بکرا زور لگائے مگر پیشاب نہ نکلے تو فوراً ویٹرنری ڈاکٹر بلائیں۔"
    ],
    ar: [
      "تكلفة تسمين ذكور الماعز المحلية وهجن البور",
      "لتيس وزنه 40 كجم وهدف بيعه 70 كجم، راقب الزيادة الأسبوعية وتكلفة العلف وتوازن الكالسيوم قبل تعديل المركزات.",
      "اختر مجموعة النمو",
      "قارن ألميدا وزملاؤه دراسات نمو ذكور ماعز الحليب واللحم والسلالات المحلية. تأثرت المقارنة بمرحلة النضج. اختر مجموعة النمو بصورة مستقلة عن السلالة، ولا تستخدم خيار البور إلا عند ثبوت نسبة وراثية لا تقل عن 50%. لا يكفي حجم الجسم وحده.",
      "القياس بعد أسبوعين",
      "لاكتساب 30 كجم في 180 يومًا يلزم 167 جرامًا يوميًا. هدف اليوم 14 نحو 42.33 كجم. إذا كان الوزن 41.4 كجم فالنمو 100 جرام يوميًا. عند إنفاق 150 روبية يوميًا يكلف الكيلو المكتسب 1,500 روبية، وتنخفض التكلفة إلى 1,000 روبية عند نمو 150 جرامًا يوميًا. حدّث ميزانية البيع بالنمو الفعلي.",
      "راجع المعادن والماء",
      "عليقة تحتوي على 0.6% كالسيوم و0.3% فوسفور على أساس جاف تعطي نسبة 2 إلى 1. افحص الاستهلاك الكلي للمعادن وتوافر الماء. غيّر العلف تدريجيًا. محاولة التيس أو الذكر المخصي التبول دون خروج البول حالة بيطرية طارئة."
    ],
    "en": [
      "Goat fattening costs and daily gain for local and Boer-cross bucks",
      "A 40 kg buck has a 70 kg sale target. Track weekly gain, feed cost and the calcium balance before changing the concentrate.",
      "Choose a growth group",
      "A. K. Almeida and colleagues compared growth studies in male dairy, meat and indigenous goats. Maturity affected the comparison. Select the growth group separately from breed. Reserve the Boer option for known ancestry of at least 50%. Frame size alone cannot establish this.",
      "Use a two-week check",
      "A 30 kg gain in 180 days requires 167 g/day. Day 14 target weight is about 42.33 kg. A reading of 41.4 kg means 100 g/day. At Rs 150 a day, feed costs Rs 1,500 per kg gained. At 150 g/day the same daily spend costs Rs 1,000 per kg gained. Recheck the sale budget with actual gain.",
      "Check minerals and water",
      "A whole diet with 0.6% calcium and 0.3% phosphorus on DM has a ratio of 2 to 1. Also check total mineral intake and water access. Blend feed changes gradually. A buck or wether straining without passing urine needs emergency veterinary attention."
    ]
  },
  {
    "slug": "kamori-goat-milk-yield",
    "tool": "goat-feed",
    "sources": [
      {
        "name": "H. K. Kumbhar, A. A. Memon, P. Khatri et al. (2016) · Sindh Agriculture University",
        "url": "https://pjaaevs.sau.edu.pk/index.php/ojs/article/download/162/103"
      },
      {
        "name": "Langston University · Lactating goat energy calculator",
        "url": "https://goats.langston.edu/calculators/me4.html"
      }
    ],
    "ur": [
      "کاموری بکری کا دودھ کیسے بڑھائیں اور اصل آمدنی کیسے نکالیں؟",
      "بچوں کا پیا ہوا دودھ، منڈی میں فروخت اور فی بکری خرچہ الگ رکھیں۔ سندھ کے فارم کی تحقیق اور 3 کلو دودھ کی مثال سے حساب کریں۔",
      "خداآباد فارم کے 136 ریکارڈ",
      "ایچ کے کمبھار، اے اے میمن، پی کھتری اور ساتھیوں نے سندھ میں نیم باڑہ بندی کے نظام میں 136 کاموری بکریوں کے ریکارڈ کا جائزہ لیا۔ ان کی رپورٹ میں اوسط روزانہ دودھ تقریباً 2.73 لیٹر اور دودھ کا دورانیہ تقریباً 113 دن تھا۔ یہ اسی فارم کا اوسط ہے۔ اپنی بکری کا موازنہ اسی دورِ شیر کی دوسری بکری سے کریں۔ لیٹر اور کلو کا اندراج الگ رکھیں۔",
      "بکری کے راشن اور خریدار کے بل میں فرق",
      "ایک بکری 3 کلو دودھ دے اور بچے 1 کلو پی لیں تو حساب میں پیداوار 3 اور فروخت 2 کلو ہے۔ فی کلو 300 روپے پر آمدنی 600 روپے بنی۔ اگر راشن 260 روپے میں پڑا تو فی بکری خوراک کے بعد 340 روپے بچے۔ اس میں مزدوری، علاج اور دیگر خرچے ابھی شامل نہیں۔ اگر بچے براہِ راست دودھ پیتے ہیں تو اندازے کو ریکارڈ میں واضح نشان لگائیں۔",
      "دودھ کم ہو تو تین چیزیں لکھیں",
      "7 دن صبح اور شام کا دودھ، بچوں کا حصہ اور بچی ہوئی خوراک لکھیں۔ پہلے دیکھیں کہ کل پیداوار گری ہے یا بچوں کا حصہ بڑھا ہے۔ پھر صاف پانی، گرمی میں سایہ اور چارے کی نئی کھیپ کا خشک مادہ چیک کریں۔ دودھ اچانک کم ہو، تھن میں درد ہو یا بکری خوراک چھوڑ دے تو طبی معائنہ کرائیں۔"
    ],
    ar: [
      "حليب ماعز الكاموري والكمية المتاحة للبيع",
      "افصل حليب الجداء عن الحليب المباع وقارن نتائج دراسة في السند بمثال إنتاج 3 كجم يوميًا.",
      "ماذا قيس في خداباد؟",
      "درس كومبهار وزملاؤه سجلات 136 عنزة كاموري في نظام شبه مكثف بالسند. كان المتوسط نحو 2.73 لتر يوميًا خلال قرابة 113 يوم إدرار. قارن الإناث في المرحلة نفسها وميّز بين اللتر والكيلوجرام.",
      "احسب التغذية على الإنتاج والدخل على المبيعات",
      "إذا أنتجت العنزة 3 كجم وشرب صغارها كيلو واحدًا، احسب التغذية على أساس 3 كجم. بيع الكيلوين بسعر 300 روبية للكيلو يحقق 600 روبية. بعد خصم 260 روبية للعلف يبقى 340 قبل العمل والعلاج. ميّز تقدير حليب الرضاعة في السجل.",
      "تحرَّ سبب الانخفاض",
      "دوّن لمدة 7 أيام إنتاج الحلبتين وما شربته الجداء وبقايا العلف. حدّد هل انخفض الإنتاج أم زادت الرضاعة. افحص الماء والظل ورطوبة العلف. الانخفاض المفاجئ المصحوب بألم الضرع أو ضعف الشهية يتطلب فحصًا بيطريًا."
    ],
    "en": [
      "Kamori goat milk yield and the milk available for sale",
      "Separate milk consumed by kids from milk sold. Compare a Sindh herd study with a 3 kg daily production example.",
      "What was measured at Khudabad?",
      "H. K. Kumbhar and colleagues studied records from 136 Kamori does in a semi-intensive system in Sindh. Mean yield was about 2.73 litres per day over approximately 113 days of lactation. Compare does at a similar stage. Keep litres distinct from kilograms.",
      "Use total milk for feed and sold milk for income",
      "A doe produces 3 kg and her kids take 1 kg. Budget nutrition for 3 kg. At Rs 300/kg, sales of 2 kg return Rs 600. Subtract Rs 260 feed cost to leave Rs 340 before labour and health costs. Flag estimates of suckled milk in the register.",
      "Investigate a drop",
      "For seven days record both milkings, milk taken by kids and refusals. Determine whether production fell or kids drank more. Review water, shade and forage moisture. Sudden losses with udder pain or poor appetite need veterinary assessment."
    ]
  },
  {
    "slug": "goat-kid-starter-teddy-beetal",
    "tool": "goat-kids",
    "sources": [
      {
        "name": "Asad Ullah Hyder, Pervez Akhtar & Omer Usman Haider (2002) · Pakistan Veterinary Journal 22(4)",
        "url": "https://www.pvj.com.pk/pdf-files/22_4/188-191.pdf"
      },
      {
        "name": "Muhammad Ashraf, Ijaz Farid, Wasim Shehzad et al. (2021) · Pakistan Veterinary Journal 41(2)",
        "url": "https://www.pvj.com.pk/abstract/41_2/20-557.htm"
      },
      {
        "name": "Melanie Barkley · Penn State Extension · Creep feeding",
        "url": "https://extension.psu.edu/creep-feeding-principles-for-lambs-and-kids"
      }
    ],
    "ur": [
      "ٹیڈی اور بیتل کے بچوں کی خوراک، کڈ سٹارٹر اور بڑھوتری",
      "کیا بچہ واقعی سٹارٹر کھا رہا ہے؟ دودھ اور ٹھوس خوراک الگ تولیں، روزانہ اضافہ نکالیں اور دودھ چھڑانے سے پہلے چند ضروری باتیں دیکھیں۔",
      "اوکاڑہ میں بچوں کی رفتار کیوں مختلف تھی؟",
      "اسد اللہ حیدر، پرویز اختر اور عمر عثمان حیدر نے بہادر نگر، اوکاڑہ میں 1,248 ٹیڈی بکروں اور بکریوں کے ریکارڈ دیکھے۔ دودھ چھڑانے سے پہلے سردیوں میں پیدا ہونے والے بچوں کا اوسط اضافہ 115.4 گرام اور گرمیوں میں 108.9 گرام روزانہ تھا۔ جنس اور سال کا بھی اثر تھا۔ اسی لیے گرمی میں پیدا ہونے والی مادہ کا موازنہ اسی عمر، موسم اور جنس کے گروپ سے کریں۔",
      "بیتل میں دودھ کا طریقہ بھی درج کریں",
      "محمد اشرف اور ساتھیوں نے 52 نر بیتل بچوں میں ماں کا دودھ پینے اور تیار ملک ریپلیسر لینے والے گروپوں کا جائزہ لیا۔ دونوں میں وزن بڑھا جبکہ بلوغت کی عمر مختلف رہی۔ فارم پر پیدائشی وزن، دودھ کا ذریعہ اور وزن کی تاریخ ایک ساتھ لکھیں۔ 3.5 کلو کا بچہ 30 دن میں 8 کلو ہو تو اوسط اضافہ 150 گرام روزانہ ہے۔ اس مثال کو ٹیڈی کے ریکارڈ کا معیار نہ بنائیں۔",
      "پیش کیا اور کھایا ہوا سٹارٹر",
      "بچوں کے لیے الگ جگہ پر تازہ سٹارٹر اور صاف پانی رکھیں۔ اگر 5 بچوں کو 600 گرام سٹارٹر دیا، 100 گرام بچا اور کوئی خوراک نہیں گری تو فی بچہ اوسط 100 گرام آیا۔ کمزور بچہ کتنا کھاتا ہے، اسے الگ دیکھیں۔ کیلکولیٹر میں دودھ کی درج مقدار خوراکوں میں تقسیم ہوتی ہے۔ دودھ چھڑانے سے پہلے مسلسل کھپت، صحت اور وزن کا جائزہ لیں۔"
    ],
    ar: [
      "العلف البادئ وقياس نمو جداء تيدي وبيتل",
      "قس الحليب والعلف الصلب كلًّا على حدة. تعرّف إلى حدود نتائج أبحاث النمو قبل الفطام.",
      "جداء تيدي في بهادرنغر",
      "درس أسد الله حيدر وبرويز أختر وعمر عثمان حيدر 1,248 سجلًا في أوكارا. بلغ متوسط النمو قبل الفطام 115.4 جرامًا يوميًا لمواليد الشتاء و108.9 لمواليد الصيف. أثّر الجنس والسنة أيضًا. قارن الجداء المتماثلة في العمر والموسم والجنس.",
      "سجّل طريقة الرضاعة",
      "درس محمد أشرف وزملاؤه 52 ذكرًا من بيتل بالتغذية بالرضاعة أو بديل الحليب. ازداد وزن المجموعتين واختلف عمر البلوغ. سجّل وزن الميلاد ومصدر الحليب وتواريخ الوزن. النمو من 3.5 إلى 8 كجم في 30 يومًا يساوي 150 جرامًا يوميًا لهذا الجدي تحديدًا.",
      "قس الاستهلاك الفعلي",
      "وفّر علفًا طازجًا وماءً نظيفًا بعيدًا عن البالغين. إذا بقي 100 جرام من أصل 600 لخمس جداء دون هدر، يكون المتوسط 100 جرام لكل جدي. راقب الصغار منفردين. تقسم الحاسبة الحليب على الرضعات. تحقّق من انتظام الأكل والصحة والنمو قبل الفطام."
    ],
    "en": [
      "Kid starter and growth checks for Teddy and Beetal goats",
      "Measure milk and solid feed separately. Learn what Teddy and Beetal research can tell you about growth before weaning.",
      "Teddy kids at Bahadurnagar",
      "Asad Ullah Hyder, Pervez Akhtar and Omer Usman Haider examined 1,248 Teddy records from Okara. Pre-weaning gain averaged 115.4 g/day in winter-born kids and 108.9 g/day in summer-born kids. Sex and year mattered too. Match records by age, season and sex before comparing performance.",
      "Record the feeding system",
      "Muhammad Ashraf and colleagues studied 52 male Beetal kids raised by suckling or on milk replacer. Both groups gained weight and differed in age at puberty. Record birth weight, milk source and weighing dates. From 3.5 to 8 kg in 30 days is 150 g/day, an example specific to that kid.",
      "Measure what disappeared",
      "Offer fresh creep feed and clean water away from adults. Five kids offered 600 g with 100 g left and no spillage averaged 100 g each. Watch smaller kids individually. The calculator divides your milk allowance across feeds. Verify sustained intake, health and growth before weaning."
    ]
  },
  {
    "slug": "pregnant-goat-twin-nutrition",
    "tool": "goat-feed",
    "sources": [
      {
        "name": "Meat & Livestock Australia · Going into Goats, Module 7, Tools 7.10–7.11",
        "url": "https://www.mla.com.au/globalassets/mla-corporate/generic/extension-training-and-tools/gig-nutrition.pdf#page=125"
      },
      {
        "name": "Penn State Extension · Nutrition Throughout Pregnancy for Meat Goat Does",
        "url": "https://extension.psu.edu/nutrition-throughout-pregnancy-for-meat-goat-does"
      }
    ],
    "ur": [
      "حاملہ بکری کی خوراک میں ایک اور دو بچوں کا فرق",
      "حمل کے آخری دنوں میں بکری کی اپنی ضرورت، بچوں کی بڑھوتری اور جاری دودھ کا خرچ الگ نکالیں۔ 120 دن کے حمل کی مثال دیکھیں۔",
      "کیلکولیٹر میں کون سے خانے بھریں؟",
      "حاملہ یا خشک بکری والا حصہ کھولیں۔ موجودہ وزن، حمل کے دن، متوقع بچوں کی تعداد اور ہر بچے کا الگ متوقع پیدائشی وزن لکھیں۔ دو بچوں کے لیے اگر ہر ایک کا اندازہ 3 کلو ہے تو وزن 3 لکھیں، 6 لکھنے سے حساب بدل جائے گا۔ بچہ دانی میں بچوں کی تعداد معلوم نہ ہو تو ایک اور دو بچوں کے الگ حساب دیکھیں اور تصدیق تک دونوں کو اندازہ رکھیں۔",
      "120 دن پر اضافی ضرورت",
      "میٹ اینڈ لائیوسٹاک آسٹریلیا کی جدول 7.11-3 کے مطابق 111 سے 120 دن اور فی بچہ متوقع پیدائشی وزن 3 کلو ہو تو ایک بچے کے لیے اضافی توانائی 1.8 میگاجول اور قابلِ استعمال پروٹین 22.1 گرام روزانہ ہے۔ جڑواں بچوں کے لیے یہی اعداد 3.1 میگاجول اور 38.4 گرام ہیں۔ یہ ماں کی اپنی ضرورت کے علاوہ ہیں۔ خام پروٹین کو براہِ راست اس پروٹین کے برابر شمار نہ کریں۔",
      "روزانہ نگرانی",
      "یہ جدول 91 سے 150 دن تک کی اضافی ضرورت دکھاتی ہے۔ پہلے دنوں میں خالی نتیجے کو صفر ضرورت نہ سمجھیں۔ اگر بکری دودھ دے رہی ہے تو کل پیداوار بھی شامل کریں۔ بچے دینے کا وقت قریب ہو تو خوراک کی بچت روز نوٹ کریں۔ آخری حمل میں خوراک چھوڑنے یا سستی کی صورت میں فوری طبی مشورہ لیں۔"
    ],
    ar: [
      "أثر الحمل بتوأم في احتياجات الطاقة عند الماعز",
      "افصل الصيانة عن الحمل والإدرار. يوضح مثال اليوم 120 أثر عدد الأجنة.",
      "بيانات الحمل",
      "اختر تبويب الحوامل والجافة. أدخل الوزن الحي ويوم الحمل وعدد الأجنة ووزن الميلاد المتوقع لكل جدي. لتوأم متوقع بوزن 3 كجم لكل جدي أدخل 3 كجم. إذا كان العدد مجهولًا قارن عدة احتمالات واعتبرها مؤقتة.",
      "الاحتياجات الإضافية في اليوم 120",
      "للأيام 111–120 ووزن ميلاد متوقع 3 كجم يحدد جدول Meat & Livestock Australia رقم 7.11-3 للجنين الواحد زيادة يومية 1.8 ميغاجول من الطاقة الممثلة و22.1 جرامًا من البروتين الممثل، وللتوأم 3.1 ميغاجول و38.4 جرامًا فوق الصيانة. يختلف البروتين الخام في العلف عن البروتين الممثل.",
      "تابع الاستهلاك مع تقدم الحمل",
      "يغطي النموذج الاحتياجات الإضافية من اليوم 91 إلى 150. الخانة الفارغة قبل ذلك تعكس حدود النموذج. احسب الحليب المستمر في الإنتاج وراقب بقايا العلف يوميًا. فقدان الشهية أو الخمول أواخر الحمل يستدعي استشارة بيطرية عاجلة."
    ],
    "en": [
      "How twins change a pregnant goat’s energy needs",
      "Separate maintenance, pregnancy and lactation. See how litter size changes the calculation on day 120.",
      "Choose the pregnancy inputs",
      "Select the pregnant or dry tab. Enter live weight, gestation day, litter size and expected birth weight per kid. For two kids expected at 3 kg each, enter 3 kg. If litter size is unknown, compare scenarios and label them provisional.",
      "Additional needs on day 120",
      "For days 111–120 and a 3 kg expected birth weight, Meat & Livestock Australia table 7.11-3 gives an extra 1.8 MJ ME and 22.1 g MP per day for a singleton. Twins require 3.1 MJ and 38.4 g extra. These are increments above maintenance. Feed crude protein and metabolizable protein are different measurements.",
      "Follow intake as pregnancy advances",
      "The tool covers additional pregnancy needs from day 91 through 150. A blank earlier estimate is a model limit. Include all milk still produced. Track refusals daily. Loss of appetite or lethargy late in gestation warrants urgent veterinary advice."
    ]
  },
  {
    "slug": "sahiwal-calf-starter-growth",
    "tool": "calf-starter",
    "sources": [
      {
        "name": "S. A. Bhatti, A. Ali, H. Nawaz et al. (2012) · Animal 6(8), 1231–1236",
        "url": "https://pubmed.ncbi.nlm.nih.gov/23217226/"
      },
      {
        "name": "National Academies of Sciences, Engineering, and Medicine (2021) · Nutrient Requirements of the Young Calf",
        "url": "https://www.ncbi.nlm.nih.gov/books/NBK600606/"
      }
    ],
    "ur": [
      "ساہیوال کے بچھڑے کی پرورش اور سٹارٹر کا صحیح ریکارڈ",
      "ساہیوال کے بچھڑے کو دودھ چھڑانے سے پہلے کیا ملا، اس کا اثر بعد کی بڑھوتری پر بھی پڑ سکتا ہے۔ ہفتہ وار وزن اور خوراک کا یہ طریقہ آزمائیں۔",
      "پاکستانی تجربے میں کیا دیکھا گیا؟",
      "ایس اے بھٹی، اے علی، ایچ نواز اور ساتھیوں نے بچھڑوں کو دودھ چھڑانے سے پہلے چار مختلف غذائی نظاموں میں رکھا۔ بعد میں سب کو ایک مشترکہ راشن دیا۔ 24 ہفتوں پر مکمل دودھ، سٹارٹر اور خشک برسیم والے گروپ کا اوسط وزن 119 کلو اور مخصوص ملک ریپلیسر اور خشک برسیم والے گروپ کا 75 کلو تھا۔ دونوں گروپوں میں ایک سے زیادہ چیزیں مختلف تھیں۔ اس فرق کو ہر ملک ریپلیسر کا نتیجہ سمجھنا درست نہیں۔",
      "روزانہ رجسٹر میں چار اندراج",
      "دودھ کی مقدار، دیا ہوا سٹارٹر، بچا ہوا سٹارٹر اور صحت کی کیفیت لکھیں۔ اگر 800 گرام رکھا، 180 گرام بچا اور 20 گرام گر گیا تو 600 گرام کھایا گیا۔ 90% خشک مادے اور خشک بنیاد پر 19% خام پروٹین والے سٹارٹر سے 540 گرام خشک مادہ اور تقریباً 103 گرام پروٹین ملا۔ دودھ کا حصہ الگ ہے۔",
      "دودھ چھڑانے سے پہلے",
      "نومولود کو بروقت معیاری بوہلی ملنا اولین ترجیح ہے۔ بعد میں صاف پانی اور تازہ سٹارٹر دستیاب رکھیں۔ ہفتہ وار ایک وقت پر وزن لیں۔ 7 دن میں 4.2 کلو اضافہ 600 گرام روزانہ بنتا ہے۔ کیلکولیٹر کا ہفتہ وار شیڈول ایک ابتدائی رہنمائی ہے۔ کم خوراک، دست یا وزن گرنے کی صورت میں صرف عمر دیکھ کر دودھ بند نہ کریں۔ کٹے کے لیے بھینس کا الگ انتظام ماہر سے طے کریں۔"
    ],
    ar: [
      "متابعة استهلاك العلف البادئ ونمو عجول الساهيوال",
      "قد تؤثر التغذية قبل الفطام في النمو لاحقًا. استخدم تجربة الساهيوال لفهم سجلات العلف والوزن.",
      "ما الذي اختبرته التجربة؟",
      "قارن بهاتي وزملاؤه أربع علائق قبل الفطام ثم قدموا عليقة موحدة. عند عمر 24 أسبوعًا بلغ متوسط مجموعة الحليب الكامل والبادئ ودريس البرسيم 119 كجم، مقابل 75 لمجموعة البديل والدريس. اختلفت عوامل متعددة فلا تعمّم النتيجة على كل بدائل الحليب.",
      "سجّل أربعة بنود يوميًا",
      "سجّل الحليب والبادئ المقدّم والمتبقي والصحة. من 800 جرام اطرح 180 متبقية و20 مهدرة. عند 90% مادة جافة و19% بروتين منها، تعطي 600 جرام مستهلكة 540 جرام مادة جافة ونحو 103 جرامات بروتين من البادئ وحده. احسب الحليب منفصلًا.",
      "قبل تقليل الحليب",
      "اهتم باللبأ الجيد سريعًا بعد الولادة ثم بالماء النظيف والعلف الطازج. زن في الموعد نفسه أسبوعيًا. تعادل زيادة 4.2 كجم أسبوعيًا 600 جرام يوميًا. استخدم جدول الحاسبة استرشاديًا وراجع ضعف الاستهلاك والإسهال وفقدان الوزن قبل الفطام. اطلب توجيهًا منفصلًا لعجول الجاموس."
    ],
    "en": [
      "Tracking starter intake and growth in Sahiwal calves",
      "Pre-weaning feeding can influence later growth. Track starter intake and weight using a Sahiwal trial as context.",
      "What the Sahiwal trial tested",
      "S. A. Bhatti and colleagues compared four pre-weaning diets and then fed one common ration. At 24 weeks the whole-milk, starter and berseem hay group averaged 119 kg. The group given the trial replacer and hay averaged 75 kg. Several factors differed, so the comparison cannot rank all milk replacers.",
      "Keep four daily entries",
      "Log milk, starter offered, leftovers and health. From 800 g offered, subtract 180 g left and 20 g spilled. At 90% DM and 19% CP on DM, 600 g consumed supplies 540 g DM and about 103 g CP from starter alone. Milk is separate.",
      "Before reducing milk",
      "Prioritize prompt, high-quality colostrum at birth, then access to clean water and fresh starter. Weigh at the same time each week. A 4.2 kg weekly gain equals 600 g/day. Treat the tool’s age schedule as a guide. Review poor intake, diarrhoea or weight loss before weaning. Obtain separate advice for buffalo calves."
    ]
  },
  {
    "slug": "buffalo-ration-dmi-6-fcm",
    "tool": "feed-balancing",
    "sources": [
      {
        "name": "Shyam S. Paul, Asit B. Mandal & Nitya N. Pathak (2002) · Journal of Dairy Research 69(2), 173–180",
        "url": "https://pubmed.ncbi.nlm.nih.gov/12222796/"
      },
      {
        "name": "Jud Heinrichs & Coleen M. Jones · Penn State Extension · Determining Forage Dry Matter",
        "url": "https://extension.psu.edu/determining-forage-dry-matter"
      }
    ],
    "ur": [
      "نیلی راوی اور کنڈی بھینس کا خشک مادہ اور 6% فیٹ والا دودھ",
      "ایک ہی وزن کی دو بھینسوں کا دودھ اور فیٹ مختلف ہوں تو خوراک کا اندازہ کیسے بدلتا ہے؟ 550 کلو کی مثال سے تحقیق اور فارم کا حساب ملائیں۔",
      "تحقیق نے کیا ناپا؟",
      "شیام ایس پال، اسیت بی منڈل اور نتیا این پاٹھک نے بھارت کی 33 غذائی آزمائشوں کے اعداد جمع کیے۔ انہوں نے جسم برقرار رکھنے، دودھ اور جسمانی وزن میں اضافے کی ضروریات الگ نکالیں۔ جانور کا وزن کلو میں لے کر اس کی طاقت 0.75 نکالیں۔ اسے 0.0599 سے ضرب دینے پر بقا کے خشک مادے کا تخمینہ کلو میں آتا ہے۔ پھر 6% فیٹ کے مساوی ہر کلو دودھ کے لیے 0.688 کلو شامل ہوتا ہے۔",
      "550 کلو بھینس کی مثال",
      "اگر روزانہ دودھ 10 کلو اور لیب فیٹ پہلے ہی 6% ہے تو اس مثال میں دودھ کی تصحیح نہیں کرنی پڑتی۔ بقا کے لیے 6.80 اور دودھ کے لیے 6.88 کلو ملا کر تقریباً 13.68 کلو خشک مادہ بنتا ہے۔ اسی وزن پر 14 کلو دودھ ہو تو حساب 16.43 کلو ہے۔ دونوں میں وزن کا اضافہ صفر فرض ہے۔ کریم کا وزن اور لیب فیٹ فیصد الگ پیمائشیں ہیں۔",
      "کیلکولیٹر میں مختلف جواب کیوں آئے گا؟",
      "ویب سائٹ کا موجودہ حساب سندھ کی کھپت کو بنیاد بنا کر دودھ کی تبدیلی شامل کرتا ہے۔ اوپر پال اور ساتھیوں کی مساوات الگ دکھائی گئی ہے۔ کنڈی اور نیلی راوی کے الگ گروپ بنائیں۔ روز دیا ہوا خشک مادہ نکال کر اس میں سے بچی خوراک کا خشک مادہ منہا کریں۔ گرمی، گیلا چارہ اور بچی ہوئی توڑی دیکھے بغیر تخمینے کا فرق پورا کرنے کے لیے یکدم ونڈا نہ بڑھائیں۔"
    ],
    ar: [
      "استهلاك الجاموس للمادة الجافة والحليب المصحح لدهن 6%",
      "قارن حيوانات نيلي رافي وكوندي المتساوية في الوزن والمختلفة في الحليب والدهن. طابق مثال 550 كجم بالاستهلاك الفعلي.",
      "الدراسة التي يستند إليها الحساب",
      "حلّل شيام بول وأسيت ماندال ونيتيا باثاك 33 تجربة هندية للجاموس النهري الحلوب. تقدَّر المادة الجافة للصيانة بضرب 0.0599 في الوزن الحي بالكيلو مرفوعًا للقوة 0.75. أضف 0.688 كجم مادة جافة لكل كجم حليب مصحح لدهن 6%. تُحسب الزيادة الوزنية منفصلة.",
      "مثال لجاموسة وزنها 550 كجم",
      "عند إنتاج 10 كجم حليب بدهن مخبري 6%، تُقدّر الصيانة بنحو 6.80 كجم مادة جافة والإنتاج بـ6.88، أي 13.68 كجم إجمالًا. يرتفع التقدير إلى 16.43 عند 14 كجم حليب مع ثبات الوزن في المثالين. لا يعوّض وزن القشدة قياس نسبة الدهن مخبريًا.",
      "لماذا تختلف نتيجة الموقع؟",
      "يبدأ الموقع من استهلاك مرجعي في السند ثم يعدّله حسب الإنتاج، بينما يطبق المثال معادلة بول مباشرة. تابع كوندي ونيلي رافي منفصلتين. اطرح المادة الجافة للمتبقي من المقدّم. افحص الحرارة ورطوبة العلف وانتقاء المكونات قبل تعديل المركزات تدريجيًا."
    ],
    "en": [
      "Buffalo DMI and 6% fat-corrected milk for Nili-Ravi and Kundi herds",
      "Compare buffaloes of equal weight with different milk output and fat. Work through a 550 kg example and check it against actual intake.",
      "The study behind the calculation",
      "Shyam S. Paul, Asit B. Mandal and Nitya N. Pathak analysed 33 Indian trials in lactating river buffalo. With live weight in kg, maintenance DM is estimated as 0.0599 times weight raised to 0.75. Add 0.688 kg DM per kg of milk corrected to 6% fat. Weight gain has its own allowance.",
      "A 550 kg example",
      "At 10 kg milk and 6% tested fat, maintenance is about 6.80 kg DM and milk adds 6.88 kg, totalling 13.68 kg. At 14 kg milk the estimate reaches 16.43 kg. Both examples assume stable weight. Cream weight cannot substitute directly for a lab fat percentage.",
      "Why the website can give a different number",
      "The site starts from a Sindh intake baseline and adjusts for production. The worked example uses Paul’s equation directly. Track Kundi and Nili-Ravi groups separately. Subtract the DM of leftovers from offered DM. Check heat, forage moisture and sorting before adjusting concentrate gradually."
    ]
  },
  {
    "slug": "hf-cow-dmi-milk-feed",
    "tool": "hf-feed-balancing",
    "sources": [
      {
        "name": "R. A. de Souza, R. J. Tempelman, M. S. Allen & M. J. VandeHaar (2019) · Journal of Dairy Science",
        "url": "https://pubmed.ncbi.nlm.nih.gov/31326181/"
      },
      {
        "name": "Jud Heinrichs & Coleen M. Jones · Penn State Extension · Determining Forage Dry Matter",
        "url": "https://extension.psu.edu/determining-forage-dry-matter"
      }
    ],
    "ur": [
      "ایچ ایف گائے کے دودھ اور خوراک کا حساب کیسے ملائیں؟",
      "وزن اور دودھ کے ساتھ بچہ دیے ہوئے دن، دورِ شیر اور جسمانی حالت لکھیں۔ اس سے ایچ ایف گائے کی متوقع اور اصل کھپت کا فرق سمجھ آتا ہے۔",
      "ایک ہی دودھ والی گائیں کتنا کھائیں گی؟",
      "آر اے ڈی سوزا، آر جے ٹیمپل مین، ایم ایس ایلن اور ایم جے وینڈیہار نے 52 مطالعات میں 2,791 ہولسٹین گایوں کے 31,631 ہفتہ وار مشاہدے استعمال کیے۔ ان کے حساب میں دودھ کی توانائی، وزن، جسمانی حالت اور دورِ شیر اہم ہیں۔ جس گائے کو بچہ دیے 20 دن ہوئے ہیں اور جسے 150 دن ہوئے ہیں، ان کے لیے الگ اندراج کریں۔ جرسی یا مقامی کراس کے لیے اس تخمینے کو فارم کی اصل کھپت سے جانچیں۔",
      "کھایا ہوا خشک مادہ نکالیں",
      "10 گایوں کو ایک دن میں 450 کلو راشن ملا جس میں خشک مادہ 45% تھا۔ باقی 30 کلو خوراک کا خشک مادہ 50% نکلا۔ دیے ہوئے 202.5 کلو سے بچا ہوا 15 کلو نکالیں تو 187.5 کلو بنتا ہے۔ فی گائے اوسط 18.75 کلو ہے۔ اگر بچی ہوئی خوراک میں زیادہ بھوسہ ہے تو اس کی نمی الگ ناپنے سے فرق واضح ہوگا۔",
      "فرق نکلے تو کہاں سے شروع کریں؟",
      "پہلے ترازو اور گروپ کی اصل تعداد ملائیں۔ پھر دودھ کا فیٹ اور پروٹین، سائلج کی نمی، پانی اور کھرلی تک رسائی دیکھیں۔ اگر 18.75 کلو خشک مادے میں پروٹین 16% ہے تو فی گائے 3 کلو خام پروٹین ملتا ہے۔ 16 کلو کھانے پر اسی فیصد سے صرف 2.56 کلو ملے گا۔ اس لیے فیصد کے ساتھ روزانہ گرام بھی نوٹ کریں۔"
    ],
    ar: [
      "مقارنة استهلاك هولشتاين بسجلات الحليب والعلف",
      "راجع الوزن ومكونات الحليب وأيام الإدرار وترتيب الولادة وحالة الجسم وكميات العلف لتحديد سبب الفروق.",
      "لماذا يختلف الاستهلاك عند تساوي الحليب؟",
      "حلّل دي سوزا وزملاؤه 31,631 مشاهدة أسبوعية لـ2,791 بقرة هولشتاين في 52 دراسة. تؤثر طاقة الحليب والوزن وحالة الجسم ومرحلة الإدرار في الاستهلاك. أدخل أبقار اليوم 20 واليوم 150 منفصلة وراجع تقديرات جيرسي والهجن المحلية بسجلات المزرعة.",
      "قياس الاستهلاك من المعلف",
      "قدمت لعشر بقرات 450 كجم بمادة جافة 45% وبقي 30 كجم بمادة جافة 50%. اطرح 15 كجم متبقية من 202.5 كجم مقدمة، فيصبح المستهلك 187.5 كجم ومتوسط البقرة 18.75 كجم. قس رطوبة المتبقي منفصلة عند انتقاء العلف.",
      "راجع العجز بالترتيب",
      "راجع الميزان وعدد الرؤوس أولًا ثم تحاليل الدهن والبروتين ورطوبة السيلاج والماء والوصول للمعلف. عند بروتين خام 16% يحصل الحيوان على 3 كجم بروتين مع استهلاك 18.75 كجم مادة جافة وعلى 2.56 فقط عند 16 كجم. قارن الكمية والتركيز معًا."
    ],
    "en": [
      "Checking Holstein intake against milk and feed records",
      "Check weight, milk composition, days in milk, parity and body condition alongside feed deliveries to investigate a Holstein intake gap.",
      "Why equal milk yields can hide an intake difference",
      "R. A. de Souza and colleagues used 31,631 weekly observations on 2,791 Holsteins in 52 studies. Milk energy, weight, body condition and stage of lactation all inform intake. Enter cows at 20 and 150 days in milk separately. Validate estimates for Jerseys and local crosses against farm records.",
      "Measure intake from the feed bunk",
      "Ten cows receive 450 kg at 45% DM. Refusals weigh 30 kg at 50% DM. Subtract 15 kg refused DM from 202.5 kg delivered DM to obtain 187.5 kg. Average intake is 18.75 kg per cow. Measure refusal moisture separately when cows sort forage.",
      "Check the shortfall in order",
      "Check the scale and head count first, then fat and protein tests, silage moisture, water and access to the bunk. A ration at 16% CP supplies 3 kg CP at 18.75 kg DMI but only 2.56 kg at 16 kg DMI. Compare grams as well as concentration."
    ]
  },
  {
    "slug": "heifer-growth-dry-cow-budget",
    "tool": "farm-cost",
    "sources": [
      {
        "name": "Coleen M. Jones & Jud Heinrichs · Penn State Extension · Customized Dairy Heifer Growth Chart",
        "url": "https://extension.psu.edu/customized-dairy-heifer-growth-chart"
      },
      {
        "name": "Penn State Extension · Total Mixed Rations for Dairy Cows",
        "url": "https://extension.psu.edu/total-mixed-rations-for-dairy-cows"
      }
    ],
    "ur": [
      "بچھڑی کا ہدفی وزن اور خشک گائے کے راشن کا الگ بجٹ",
      "بچھڑی کا وزن اپنے ریوڑ کی بالغ گایوں سے ملائیں۔ خشک گائے کے لیے بچہ دینے کی تاریخ سے خوراک کا بجٹ بنائیں تاکہ دونوں گروپوں کا خرچ الگ رہے۔",
      "ساہیوال، جرسی اور ایچ ایف کے الگ گروپ",
      "پین اسٹیٹ کی کولین جونز اور جڈ ہائنرکس کی رہنمائی کے مطابق بالغ جسامت کو بنیاد بنانے سے مختلف جسامت کی بچھڑیوں کا موازنہ آسان ہوتا ہے۔ اپنے فارم کی صحت مند بالغ گایوں کو نسل اور جسامت کے مطابق الگ کر کے اوسط لیں۔ 220 کلو کی بچھڑی کا وزن اگر اس کے گروپ کے بالغ وزن 550 کلو سے ملائیں تو 40% ہے۔ 440 کلو کے گروپ میں یہی وزن 50% بنتا ہے۔",
      "اگلے مہینے کا وزن کیا ہونا چاہیے؟",
      "اگر ماہر نے 150 دن میں 220 سے 330 کلو کا ہدف طے کیا ہے تو 110 کلو کو 150 پر تقسیم کریں۔ روزانہ تقریباً 733 گرام اور 30 دن بعد وزن 242 کلو بنتا ہے۔ وزن کے ساتھ قد اور جسمانی حالت بھی لکھیں۔ یہ حساب منصوبہ جانچنے کے لیے ہے۔ افزائش نسل کا فیصلہ صرف ان اعداد پر نہ کریں۔",
      "خشک گایوں کا خرچہ الگ کیسے رکھیں؟",
      "متوقع تاریخ کے مطابق ابتدائی خشک دور اور بچہ دینے کے قریب گائیں الگ گنیں۔ 6 گائیں اگر 20 دن تک روزانہ 420 روپے فی جانور کی خوراک کھائیں تو لاگت 50,400 روپے ہے۔ قریب آنے والی گایوں کے لیے خوراک کا الگ حساب لگائیں۔ فارم خرچ کے ٹول میں دونوں رقمیں الگ نوٹ کریں۔ حاملہ گائے کی معدنی ضرورت اور آخری ہفتوں کا راشن ماہر سے بنوائیں۔"
    ],
    ar: [
      "أهداف نمو العجلات وميزانية مستقلة للأبقار الجافة",
      "قارن العجلات بالأبقار الناضجة في القطيع نفسه وخطط لتكاليف الجافة من مواعيد الولادة مع فصل الميزانيتين.",
      "اعتمد وزن النضج في قطيعك",
      "يستخدم كولين جونز وجَد هاينريكس من جامعة بنسلفانيا وزن النضج لتخصيص مخططات النمو. احسب متوسط أبقار بالغة سليمة متشابهة في السلالة والحجم. تمثل عجلة بوزن 220 كجم نسبة 40% من 550 و50% من 440. افصل الساهيوال عن جيرسي وهولشتاين.",
      "حدد نقطة قياس شهرية",
      "إذا كان الهدف مع المختص من 220 إلى 330 كجم في 150 يومًا فاقسم 110 على 150. الزيادة نحو 733 جرامًا يوميًا وهدف اليوم 30 هو 242 كجم. سجّل الطول وحالة الجسم أيضًا. لا يحدد المثال وحده جاهزية التلقيح.",
      "احسب الأيام حتى الولادة",
      "افصل الأبقار البعيدة عن الولادة والقريبة منها حسب التاريخ المتوقع. لست بقرات بتكلفة 420 روبية للرأس يوميًا خلال 20 يومًا، تكون التكلفة 50,400 روبية. احسب المجموعة الثانية منفصلة وسجل المبلغين. اطلب من اختصاصي مراجعة عليقة المرحلة الانتقالية وتوازن المعادن."
    ],
    "en": [
      "Heifer growth targets and a separate dry-cow budget",
      "Compare heifers with mature cows in the same herd. Plan dry cow costs from expected calving dates and keep the two budgets separate.",
      "Use mature size from your herd",
      "Penn State’s Coleen Jones and Jud Heinrichs use mature size to customise growth charts. Average comparable healthy adult cows by breed and frame. A 220 kg heifer is at 40% of 550 kg mature size but 50% of 440 kg. Keep Sahiwal, Jersey and Holstein comparisons separate.",
      "Set a monthly checkpoint",
      "If an advisor sets a goal of 220 to 330 kg over 150 days, divide 110 kg by 150. The planned gain is about 733 g/day and the day-30 checkpoint is 242 kg. Record height and body condition too. The example alone cannot determine breeding readiness.",
      "Budget by days to calving",
      "Separate far-off and close-up cows by expected calving date. Six animals at Rs 420 per head per day for 20 days cost Rs 50,400. Calculate the second group separately and keep both totals in the farm budget. Have a nutritionist review the transition ration and mineral balance."
    ]
  }
];

const MILK_MANDI_SLUGS = new Set(["buffalo-ration-dmi-6-fcm", "hf-cow-dmi-milk-feed", "feed-balancing-dry-matter-protein"]);
const FEED_RATE_SLUGS = new Set([
  "feed-balancing-dry-matter-protein",
  "cattle-fattening-sahiwal-bhagnari-brahman",
  "goat-fattening-feed-cost",
  "sahiwal-calf-starter-growth",
  "goat-kid-starter-teddy-beetal",
  "buffalo-ration-dmi-6-fcm",
  "hf-cow-dmi-milk-feed",
  "heifer-growth-dry-cow-budget",
]);

export function researchPosts(lang: PublicLang): BlogPost[] {
  return guides.map((g) => {
    const [title, intro, ...parts] = g[lang];
    const sections: BlogPost["sections"] = [0, 2, 4].map((i) => ({ heading: parts[i], paragraphs: [{ text: parts[i+1] }] }));
    const extraLinks: NonNullable<BlogPost["sections"][number]["paragraphs"]> = [];
    if (FEED_RATE_SLUGS.has(g.slug)) {
      extraLinks.push(
        lang === "ar"
          ? {
              text: "لمراجعة أسعار مكونات العلف اليومية (الذرة والنخالة والكسب) عند حساب التكلفة، اطّلع على ",
              link: { label: "أسعار AB Trader", href: "https://abtrader.pk/rates", external: true },
              after: ".",
            }
          : lang === "ur"
            ? {
                text: "راشن کی تازہ لاگت نکالنے کے لیے مکئی، کھل، چوکر اور خام مال کے موجودہ نرخ ",
                link: { label: "abtrader.pk", href: "https://abtrader.pk/rates", external: true },
                after: " پر دیکھیں۔",
              }
            : {
                text: "To price your ration with current Karachi raw-material rates (maize, wheat bran, oil cakes), check ",
                link: { label: "AB Trader daily feed rates", href: "https://abtrader.pk/rates", external: true },
                after: ".",
              }
      );
    }
    if (MILK_MANDI_SLUGS.has(g.slug)) {
      extraLinks.push(
        lang === "ar"
          ? {
              text: "ولمقارنة تكلفة العلف مع سعر الحليب اليومي في سوق كراتشي، راجع ",
              link: { label: "سعر مندي الحليب لدى Gujjar Milk Wholesalers", href: "https://gujjarmilkwholesalers.com/mandi-rate", external: true },
              after: ".",
            }
          : lang === "ur"
            ? {
                text: "فیڈ کی لاگت کو کراچی کے روزانہ صبح اور شام کے دودھ ریٹ سے ملانے کے لیے ",
                link: { label: "گجر ملک ہول سیلرز منڈی ریٹ", href: "https://gujjarmilkwholesalers.com/mandi-rate", external: true },
                after: " چیک کریں۔",
              }
            : {
                text: "To compare your feed cost per litre against today's subah and shaam milk prices in Karachi, check the ",
                link: { label: "Gujjar Milk Wholesalers mandi rate tracker", href: "https://gujjarmilkwholesalers.com/mandi-rate", external: true },
                after: ".",
              }
      );
    }
    if (extraLinks.length) {
      sections[sections.length - 1].paragraphs?.push(...extraLinks);
    }
    return {
      title, intro, slug: g.slug, publishedAt: "2026-12-26",
      readingTime: { ur: "2 منٹ", ar: "دقيقتان", en: "1 min read" },
      subtitle: { ur: "تحقیقی رہنمائی اور فارم کی مثال", ar: "دليل بحثي ومثال تطبيقي", en: "Research guide and worked example" },
      description: intro,
      sections,
      conclusion: lang === "ar" ? "استخدم أوزان مزرعتك وأسعارها بدل أرقام المثال. راجع تحليل الأعلاف وحالة الحيوانات مع اختصاصي التغذية المحلي قبل اعتماد العليقة." : lang === "ur"
        ? "مثال کے وزن اور قیمتوں کی جگہ اپنے فارم کا ریکارڈ استعمال کریں۔ مکمل راشن طے کرنے کے لیے چارے کی لیب رپورٹ اور جانور کی حالت مقامی ماہر کو دکھائیں۔"
        : "Replace the example figures with your own records. Review forage analysis and animal condition with your local nutritionist before finalising a ration.",
      guide: { tool: g.tool, sources: g.sources },
    };
  });
}
