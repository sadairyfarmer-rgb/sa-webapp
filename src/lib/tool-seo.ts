import type { PublicLang } from "./site";
import { SITE_URL } from "./seo";

// Search titles, descriptions, "How it works" text and FAQs for the tool
// pages, plus the structured data (web app, breadcrumb, FAQ) Google and AI
// search read. Plain text on the page is what AI engines can quote.

export type ToolKey = "balance" | "hf" | "farm" | "bill" | "lab" | "journey" | "tools";

type Guide = { title: string; paras: string[]; faqTitle: string; faq: { q: string; a: string }[]; sourcesTitle: string };
type ToolText = { title: string; desc: string; name: string; crumb: string };

export const TOOL_PATH: Record<ToolKey, string> = {
  balance: "/feed-balancing",
  hf: "/hf-feed-balancing",
  farm: "/farm-cost",
  bill: "/bill",
  lab: "/lab-report",
  journey: "/feed-journey",
  tools: "/tools",
};

export const TOOL_SEO: Record<PublicLang, Record<ToolKey, ToolText> & { home: string }> = {
  ur: {
    home: "ہوم",
    balance: {
      title: "فیڈ بیلنسنگ کیلکولیٹر: گائے اور بھینس کا راشن",
      desc: "مفت فیڈ بیلنسنگ: گایوں اور بھینسوں کی تعداد، دودھ اور کریم لکھیں، روزانہ خشک خوراک، پروٹین، TDN اور ME کی ضرورت دیکھیں اور سب سے سستا راشن بنائیں۔ کراچی، اردو اور انگریزی میں۔",
      name: "فیڈ بیلنسنگ کیلکولیٹر",
      crumb: "فیڈ بیلنسنگ",
    },
    hf: {
      title: "ایچ ایف (ہولسٹین) گائے کا راشن کیلکولیٹر",
      desc: "HF گائے کی روزانہ خشک خوراک، توانائی اور پروٹین کی ضرورت NASEM 2021 فارمولے سے: وزن، دودھ، چکنائی، پروٹین اور بچہ دینے کے بعد کے دن لکھیں، سستا راشن بنائیں۔",
      name: "ایچ ایف گائے کا فیڈ بیلنسنگ کیلکولیٹر",
      crumb: "ایچ ایف فیڈ بیلنسنگ",
    },
    farm: {
      title: "باڑے کا حساب: فی جانور خرچہ اور دودھ کی لاگت",
      desc: "ونڈا، چارہ اور خرچہ لکھیں: پورے باڑے کی خوراک، فی جانور خرچہ، فی لیٹر دودھ کی لاگت اور منافع فوراً دیکھیں۔ مفت، اردو اور انگریزی میں۔",
      name: "باڑے کا حساب",
      crumb: "باڑے کا حساب",
    },
    bill: {
      title: "بل میکر: نقد اور ادھار بل اردو میں",
      desc: "ڈیری فیڈ اور مال کا نقد یا ادھار بل بنائیں، پرنٹ کریں یا واٹس ایپ پر بھیجیں۔ مفت، اردو اور انگریزی میں۔",
      name: "بل میکر",
      crumb: "بل بنائیں",
    },
    lab: {
      title: "ایس اے پالا لیب رپورٹ: DM، CP، TDN، ME",
      desc: "ایس اے ڈیری فیڈ (پالا) کی لیبارٹری جانچ: خشک مادہ، خام پروٹین، خام ریشہ، چکنائی، TDN اور ME۔ بھینس کالونی کراچی۔",
      name: "ایس اے پالا لیب رپورٹ",
      crumb: "لیب رپورٹ",
    },
    journey: {
      title: "فیڈ کا سفر 3D: ایس اے پالا کیسے بنتا ہے",
      desc: "خام مال سے آپ کے باڑے تک: کراچی میں ایس اے پالا کیسے بنتا اور پہنچتا ہے، 3D میں دیکھیں۔",
      name: "فیڈ کا سفر 3D",
      crumb: "فیڈ کا سفر",
    },
    tools: {
      title: "ڈیری فارم ٹولز: نفع نقصان، فیڈ اور کاؤ میٹ حساب",
      desc: "گائے اور بھینس کے باڑے کے لیے مفت ٹولز: نفع نقصان، فیڈ کی ضرورت، کاؤ میٹ کا حساب اور بل میکر، اردو اور انگریزی میں۔",
      name: "ڈیری فارم ٹولز",
      crumb: "ٹولز",
    },
  },
  ar: {
    home: "الرئيسية",
    balance: {
      title: "حاسبة موازنة علائق الأبقار والجاموس",
      desc: "أدخل أعداد الأبقار والجاموس والحليب والقشدة لتقدير الاحتياج اليومي من المادة الجافة والبروتين والطاقة والعناصر المهضومة واختيار أقل عليقة تكلفة.",
      name: "حاسبة موازنة العليقة",
      crumb: "موازنة العليقة",
    },
    hf: {
      title: "حاسبة عليقة أبقار هولشتاين فريزيان",
      desc: "قدّر احتياج البقرة من المادة الجافة والطاقة والبروتين وفق NASEM 2021 باستخدام الوزن والحليب والدهن والبروتين وأيام الإدرار، ثم احسب أقل عليقة تكلفة.",
      name: "حاسبة تغذية هولشتاين",
      crumb: "علائق هولشتاين",
    },
    farm: {
      title: "تكاليف المزرعة لكل رأس ولكل لتر حليب",
      desc: "سجّل العلف المركز والخشن والنفقات لمعرفة الاستهلاك والتكلفة لكل حيوان ولكل لتر حليب والأرباح.",
      name: "حاسبة تكاليف المزرعة",
      crumb: "تكاليف المزرعة",
    },
    bill: {
      title: "إعداد فواتير البيع النقدي والآجل",
      desc: "أنشئ فاتورة نقدية أو آجلة للأعلاف والمستلزمات واطبعها أو أرسلها عبر واتساب مجانًا.",
      name: "إعداد الفواتير",
      crumb: "الفاتورة",
    },
    lab: {
      title: "تقرير علف إس إيه المخبري DM وCP وTDN وME",
      desc: "نتائج تحليل علف إس إيه في بهينس كولوني، كراتشي. المادة الجافة والبروتين والألياف والدهون والعناصر المهضومة والطاقة الممثلة.",
      name: "تقرير علف إس إيه",
      crumb: "تقرير المختبر",
    },
    journey: {
      title: "رحلة ثلاثية الأبعاد في مصنع علف إس إيه",
      desc: "شاهد مراحل صنع العلف وتوصيله في كراتشي من وصول المواد الخام حتى حظيرتك.",
      name: "رحلة العلف ثلاثية الأبعاد",
      crumb: "رحلة العلف",
    },
    tools: {
      title: "حاسبات أرباح مزارع الألبان والعلف وحصائر الأبقار",
      desc: "أدوات مجانية لمزارع الأبقار والجاموس لحساب الأرباح وكمية العلف والحصائر وإعداد الفواتير بالأردية والإنجليزية والعربية.",
      name: "أدوات مزارع الألبان",
      crumb: "الأدوات",
    },
  },
  en: {
    home: "Home",
    balance: {
      title: "Feed balancing calculator for cows and buffaloes",
      desc: "Free feed balancing for dairy farms: enter your cows, buffaloes, milk and cream, see the daily dry matter, protein, TDN and ME need, and find the cheapest ration. Karachi, Urdu and English.",
      name: "Feed balancing calculator",
      crumb: "Feed balancing",
    },
    hf: {
      title: "HF (Holstein Friesian) cow ration calculator",
      desc: "Daily dry matter, energy and protein need of an HF cow from the NASEM 2021 formula: enter weight, milk, fat, protein and days since calving, then build the cheapest ration.",
      name: "HF cow feed balancing calculator",
      crumb: "HF feed balancing",
    },
    farm: {
      title: "Farm feed & cost: cost per animal and per litre of milk",
      desc: "Enter wanda, fodder and expenses to see the whole farm's feed use, cost per animal, cost per litre of milk and profit. Free, in Urdu and English.",
      name: "Farm feed & cost calculator",
      crumb: "Farm feed & cost",
    },
    bill: {
      title: "Bill maker: cash and credit bills in Urdu and English",
      desc: "Make a cash or credit bill for dairy feed and goods, print it or send it on WhatsApp. Free, in Urdu and English.",
      name: "Bill maker",
      crumb: "Bill maker",
    },
    lab: {
      title: "SA Pala lab report: DM, CP, TDN, ME",
      desc: "Laboratory results for SA Dairy Feed (pala): dry matter, crude protein, crude fibre, fat, TDN and ME. Bhains Colony, Karachi.",
      name: "SA Pala lab report",
      crumb: "Lab report",
    },
    journey: {
      title: "Feed journey in 3D: how SA Pala is made",
      desc: "From raw material to your barn: see in 3D how SA Pala is made and delivered in Karachi.",
      name: "Feed journey 3D",
      crumb: "Feed journey",
    },
    tools: {
      title: "Dairy farm tools: profit, feed and cow mat calculators",
      desc: "Free tools for cow and buffalo farms: profit, feed requirement, cow mat floor calculator and a bill maker, in Urdu and English.",
      name: "Dairy farm tools",
      crumb: "Tools",
    },
  },
};

// "How it works" and FAQ for the two feed balancing pages.
export const TOOL_GUIDE: Record<PublicLang, { balance: Guide; hf: Guide }> = {
  ur: {
    balance: {
      title: "یہ کیسے کام کرتا ہے",
      paras: [
        "فیڈ بیلنسنگ کا مطلب ہے جانور کی روزانہ خشک خوراک، توانائی، پروٹین اور ریشے کی ضرورت کو چارے اور دانے کے ایسے راشن سے پورا کرنا جو سب سے کم خرچ میں ہو۔",
        "اپنی بھینسوں اور گایوں کی تعداد، فی جانور دودھ اور کریم لکھیں۔ چکنائی کریم ÷ 0.63 سے نکلتی ہے۔ ہر جانور کی ضرورت اس کے اپنے فارمولے سے نکلتی ہے، پھر پورے باڑے کی اوسط اور کل خوراک۔",
        "بھینس (550 کلو): خشک خوراک دودھ کے ساتھ بڑھتی ہے: سندھ کی کنڈی بھینسوں کے 2023 کے تجربے میں 550 کلو اور 7.7 لیٹر پر 13.65 کلو، پھر ہر اضافی کلو (6% چکنائی کے برابر) دودھ پر 0.688 کلو زیادہ (Paul et al. 2002)۔ TDN اور پروٹین Paul، Mandal اور Pathak (2002) کے 33 بھارتی تجربات کے فارمولے سے، پروٹین کم از کم 12%۔",
        "دیسی گائے (500 کلو): خشک خوراک وزن کا 2.5% + 0.1 × دودھ، جو فیصل آباد کی ساہیوال گایوں کی 2.7–2.8% کھپت سے ملتی ہے۔ توانائی NRC فارمولے سے، پروٹین دودھ کے حساب سے 13 سے 17.5%۔",
        "پھر اپنے مال کے کلو لکھیں یا «سستا راشن تلاش کریں» دبائیں۔ نتیجہ ہر ضرورت کو ڈونٹ چارٹ میں اور راشن، خرچ اور چارے/دانے کو پائی چارٹ میں دکھاتا ہے۔ مال کی قیمتیں اور لیب اقدار abtrader.pk سے آتی ہیں۔",
      ],
      faqTitle: "عام سوالات",
      faq: [
        { q: "بھینس کو روزانہ کتنی خشک خوراک چاہیے؟", a: "دودھ کے حساب سے: 550 کلو کی دریائی بھینس 7.7 لیٹر پر تقریباً 13.65 کلو (سندھ، کنڈی بھینس تجربہ 2023)، اور 6% چکنائی والے ہر اضافی لیٹر پر 0.688 کلو زیادہ، مثلاً 12 لیٹر پر تقریباً 16.6 اور 16 لیٹر پر 19.4 کلو۔" },
        { q: "دیسی گائے کو کتنی خشک خوراک چاہیے؟", a: "وزن کا 2.5% + 0.1 × روزانہ دودھ۔ 500 کلو گائے اور 8.5 لیٹر دودھ پر تقریباً 13.35 کلو۔" },
        { q: "راشن میں کتنی پروٹین ہونی چاہیے؟", a: "گائے: دودھ کے حساب سے 13 سے 17.5%۔ بھینس: Paul et al. 2002 کے فارمولے سے، کم از کم 12%۔ 8 سے 9 لیٹر والی بھینس کے لیے عموماً 12%۔" },
        { q: "ریشہ اور چکنائی کی حد کیا ہے؟", a: "NDF کم از کم 28%، ADF کم از کم 19% اور کل چکنائی زیادہ سے زیادہ 6% (خشک خوراک کا)۔" },
        { q: "کیا یہ مفت ہے؟", a: "جی ہاں، مفت ہے، اردو اور انگریزی میں، فون پر چلتا ہے اور نتیجہ واٹس ایپ پر بھیجا جا سکتا ہے۔" },
        { q: "کیا یہ حتمی راشن ہے؟", a: "نہیں، یہ تحقیق پر مبنی اندازے ہیں۔ حتمی راشن کے لیے اپنے مال کی لیب رپورٹ اور ماہرِ غذائیت سے مشورہ کریں۔" },
      ],
      sourcesTitle: "حوالہ جات",
    },
    hf: {
      title: "یہ کیسے کام کرتا ہے",
      paras: [
        "ہولسٹین فریزین (HF) گائے زیادہ دودھ دیتی ہے اور اس کی خوراک دیسی گائے سے مختلف ہوتی ہے، اس لیے اس صفحے پر HF کا اپنا فارمولا ہے۔",
        "خشک خوراک NASEM 2021 کے فارمولے (de Souza et al. 2019) سے نکلتی ہے، جو 2,791 ہولسٹین گایوں کے 31,635 ہفتہ وار ریکارڈ سے بنا: وزن، دودھ کی توانائی (چکنائی اور پروٹین سے)، جسمانی حالت، پہلا بچہ یا نہیں، اور بچہ دینے کے بعد کے دن۔",
        "بچہ دینے کے فوراً بعد گائے کم کھاتی ہے، اس لیے دن لکھنا ضروری ہے۔ 600 کلو، 25 لیٹر، 3.6% چکنائی والی گائے 14ویں دن تقریباً 16.9 کلو اور 70ویں دن تقریباً 20.1 کلو خشک خوراک کھاتی ہے۔",
        "توانائی NRC 2001 سے (دیکھ بھال اور دودھ)، پروٹین دودھ کے حساب سے 15 سے 18%، اور NDF کم از کم 28%، ADF کم از کم 19%، چکنائی زیادہ سے زیادہ 6%۔",
      ],
      faqTitle: "عام سوالات",
      faq: [
        { q: "HF گائے روزانہ کتنی خشک خوراک کھاتی ہے؟", a: "600 کلو، 25 لیٹر دودھ والی گائے بچہ دینے کے 70 دن بعد تقریباً 20 کلو، یعنی وزن کا 3.3%۔ پہلے دو ہفتوں میں 16 سے 17 کلو۔" },
        { q: "بچہ دینے کے بعد کے دن کیوں پوچھے جاتے ہیں؟", a: "بچہ دینے کے بعد پہلے ہفتوں میں بھوک کم ہوتی ہے؛ NASEM 2021 کا فارمولا اسی کمی کا حساب رکھتا ہے۔" },
        { q: "HF گائے کو کتنی پروٹین چاہیے؟", a: "20 لیٹر تک 15%، 30 تک 16%، 40 تک 17% اور اس سے زیادہ پر 18% (خشک خوراک کا)۔" },
        { q: "پہلے بچے والی گائے کا حساب الگ کیوں ہے؟", a: "پہلی بار بچہ دینے والی گائے ابھی بڑھ رہی ہوتی ہے اور کم کھاتی ہے؛ فارمولا اس کے لیے الگ عدد استعمال کرتا ہے۔" },
        { q: "کیا یہ حتمی راشن ہے؟", a: "نہیں، یہ بین الاقوامی ہولسٹین معیار پر مبنی اندازے ہیں۔ حتمی راشن کے لیے ماہرِ غذائیت سے مشورہ کریں۔" },
      ],
      sourcesTitle: "حوالہ جات",
    },
  },
  ar: {
    balance: {
      title: "طريقة الحساب",
      paras: [
        "تهدف موازنة العليقة إلى تلبية الاحتياجات اليومية من المادة الجافة والطاقة والبروتين والألياف من الأعلاف الخشنة والمركزة بأقل تكلفة ممكنة.",
        "أدخل أعداد الأبقار والجاموس وكمية الحليب للرأس والقشدة. تقدّر الأداة الدهن بقسمة القشدة على 0.63، ثم تحسب احتياج كل نوع ومتوسط المزرعة والكميات الكلية.",
        "لجاموسة 550 كجم، يبدأ تقدير المادة الجافة من 13.65 كجم عند إنتاج 7.7 لتر وفق تجربة كوندي في السند 2023. تضاف 0.688 كجم لكل كجم إضافي من الحليب المصحح لدهن 6%. يُقدّر البروتين وTDN وفق بول وماندال وباثاك (2002) من 33 تجربة هندية وبحد أدنى للبروتين 12%.",
        "للبقرة المحلية بوزن 500 كجم يُقدّر الاستهلاك بنسبة 2.5% من الوزن + 0.1 × الحليب، وهو قريب من استهلاك الساهيوال في فيصل آباد البالغ 2.7–2.8%. تقدير الطاقة وفق NRC والبروتين 13–17.5% حسب الإنتاج.",
        "أدخل كميات المكونات بالكيلو أو اختر أقل عليقة تكلفة. تعرض الرسوم الاحتياجات ونسب المكونات والتكلفة وتوزيع العلف الخشن والمركز. مصدر الأسعار والقيم المخبرية abtrader.pk.",
      ],
      faqTitle: "أسئلة شائعة",
      faq: [
        { q: "كم تحتاج الجاموسة من المادة الجافة يوميًا؟", a: "يتغير التقدير مع إنتاج الحليب. لجاموسة نهرية 550 كجم يُقدّر بنحو 13.65 كجم عند 7.7 لتر حسب تجربة كوندي بالسند 2023، وتضاف 0.688 كجم لكل لتر إضافي بدهن 6%. أي نحو 16.6 كجم عند 12 لترًا و19.4 كجم عند 16 لترًا." },
        { q: "كم تحتاج البقرة المحلية من المادة الجافة؟", a: "نحسب 2.5% من الوزن + 0.1 × الحليب اليومي. البقرة بوزن 500 كجم وإنتاج 8.5 لتر تحتاج حسب التقدير 13.35 كجم." },
        { q: "ما نسبة البروتين في العليقة؟", a: "للأبقار 13–17.5% حسب الحليب. للجاموس وفق بول وآخرين 2002 بحد أدنى 12%، وهي النسبة المعتادة عند إنتاج 8–9 لترات." },
        { q: "ما حدود الألياف والدهون؟", a: "في هذه الحاسبة الحد الأدنى 28% لألياف NDF و19% لألياف ADF، والحد الأقصى للدهون 6% من المادة الجافة." },
        { q: "هل الأداة مجانية؟", a: "نعم، تعمل على الهاتف بالعربية والأردية والإنجليزية وتتيح مشاركة النتيجة عبر واتساب." },
        { q: "هل هذه عليقة نهائية؟", a: "هذه تقديرات بحثية. اعرض نتائج تحليل أعلافك على اختصاصي تغذية لاعتماد العليقة." },
      ],
      sourcesTitle: "المصادر",
    },
    hf: {
      title: "طريقة الحساب",
      paras: [
        "يختلف استهلاك أبقار هولشتاين فريزيان عالية الإنتاج عن الأبقار المحلية، لذلك نستخدم هنا معادلة مخصصة لهولشتاين.",
        "تستخدم معادلة NASEM 2021 (دي سوزا وآخرون 2019) المبنية على 31,635 سجلًا أسبوعيًا لـ2,791 بقرة هولشتاين، الوزن وطاقة الحليب من الدهن والبروتين وحالة الجسم وترتيب الولادة وعدد الأيام منذ الولادة.",
        "ينخفض الأكل بعد الولادة. لبقرة 600 كجم تنتج 25 لترًا بدهن 3.6%، يُقدّر الاستهلاك بنحو 16.9 كجم من المادة الجافة في اليوم 14 و20.1 كجم في اليوم 70.",
        "الطاقة وفق NRC 2001 للصيانة والحليب، والبروتين 15–18% حسب الإنتاج، مع 28% على الأقل من NDF و19% من ADF وبحد أقصى 6% للدهون.",
      ],
      faqTitle: "أسئلة شائعة",
      faq: [
        { q: "كم تستهلك بقرة هولشتاين يوميًا من المادة الجافة؟", a: "لبقرة 600 كجم تنتج 25 لترًا، التقدير 20 كجم بعد 70 يومًا من الولادة، أي 3.3% من الوزن، و16–17 كجم في الأسبوعين الأولين." },
        { q: "لماذا ندخل عدد الأيام منذ الولادة؟", a: "تنخفض الشهية في الأسابيع الأولى وتراعي معادلة NASEM 2021 هذا الانخفاض." },
        { q: "كم تحتاج هولشتاين من البروتين؟", a: "تقديرات الحاسبة كنسبة من المادة الجافة هي 15% حتى 20 لترًا و16% حتى 30 و17% حتى 40 و18% فوق ذلك." },
        { q: "ما الفرق عند أول ولادة؟", a: "تواصل البقرة نموها في موسم الإدرار الأول ويقل استهلاكها، فتستخدم المعادلة معاملات مختلفة." },
        { q: "هل هذه عليقة نهائية؟", a: "هذه تقديرات تستند إلى نموذج هولشتاين. استشر اختصاصي تغذية قبل اعتماد العليقة." },
      ],
      sourcesTitle: "المصادر",
    },
  },
  en: {
    balance: {
      title: "How it works",
      paras: [
        "Feed balancing means meeting an animal's daily need for dry matter, energy, protein and fibre with a ration of forage and concentrate that costs as little as possible.",
        "Enter how many buffaloes and cows you have, the milk per animal and the milk's cream; fat is cream ÷ 0.63. Each animal's need comes from its own formula, then the farm average and the total feed.",
        "Buffalo (550 kg): dry matter rises with milk: 13.65 kg at 550 kg and 7.7 litres in the 2023 Sindh trial on Kundi buffaloes, plus 0.688 kg per extra kg of 6% fat-corrected milk (Paul et al. 2002). TDN and protein from the formula of Paul, Mandal and Pathak (2002), built from 33 Indian feeding trials, with protein at least 12%.",
        "Desi cow (500 kg): dry matter is 2.5% of body weight + 0.1 × milk, which matches the 2.7–2.8% intake of Sahiwal cows in Faisalabad. Energy from the NRC formula, protein 13–17.5% by milk.",
        "Then enter kg for your feeds or tap “Find cheapest ration”. The result shows each need as a donut chart and the ration, cost and forage/concentrate split as pie charts. Feed prices and lab values come from abtrader.pk.",
      ],
      faqTitle: "Common questions",
      faq: [
        { q: "How much dry matter does a buffalo need a day?", a: "It depends on milk. A 550 kg riverine buffalo needs about 13.65 kg at 7.7 litres (Sindh Kundi buffalo trial, 2023), plus 0.688 kg for each extra litre at 6% fat: about 16.6 kg at 12 litres and 19.4 kg at 16 litres." },
        { q: "How much dry matter does a desi cow need?", a: "2.5% of body weight + 0.1 × daily milk. A 500 kg cow giving 8.5 litres needs about 13.35 kg." },
        { q: "How much protein should the ration have?", a: "Cows: 13–17.5% by milk. Buffaloes: from Paul et al. 2002, at least 12%; usually 12% for a buffalo giving 8–9 litres." },
        { q: "What are the fibre and fat limits?", a: "NDF at least 28%, ADF at least 19% and total fat at most 6% of dry matter." },
        { q: "Is it free?", a: "Yes. It's free, in Urdu and English, works on a phone and can share the result on WhatsApp." },
        { q: "Is this a final ration?", a: "No. These are research-based estimates; for a final ration use lab reports of your own feeds and ask a nutritionist." },
      ],
      sourcesTitle: "Sources",
    },
    hf: {
      title: "How it works",
      paras: [
        "Holstein Friesian (HF) cows give more milk and eat differently from desi cows, so this page uses an HF formula of its own.",
        "Dry matter comes from the NASEM 2021 equation (de Souza et al. 2019), built from 31,635 weekly records of 2,791 Holstein cows: body weight, milk energy (from fat and protein), body condition, first calver or not, and days since calving.",
        "Cows eat less right after calving, so days since calving matter. A 600 kg cow giving 25 litres at 3.6% fat eats about 16.9 kg of dry matter on day 14 and about 20.1 kg on day 70.",
        "Energy follows NRC 2001 (maintenance and milk), protein is 15–18% by milk, with NDF at least 28%, ADF at least 19% and fat at most 6%.",
      ],
      faqTitle: "Common questions",
      faq: [
        { q: "How much dry matter does an HF cow eat a day?", a: "A 600 kg cow giving 25 litres eats about 20 kg 70 days after calving, 3.3% of body weight; 16–17 kg in the first two weeks." },
        { q: "Why does it ask for days since calving?", a: "Appetite is lower in the first weeks after calving; the NASEM 2021 equation accounts for that drop." },
        { q: "How much protein does an HF cow need?", a: "15% up to 20 litres, 16% up to 30, 17% up to 40 and 18% above that, as % of dry matter." },
        { q: "Why is a first calver different?", a: "A cow in her first lactation is still growing and eats less; the equation uses separate numbers for her." },
        { q: "Is this a final ration?", a: "No. These are estimates from the international Holstein standard; ask a nutritionist for a final ration." },
      ],
      sourcesTitle: "Sources",
    },
  },
};

export const TOOL_SOURCES: Record<"balance" | "hf", { name: string; url: string }[]> = {
  balance: [
    { name: "Bypass fat in Kundi buffalo of Sindh (Biosight, 2023)", url: "https://biosight.org/index.php/bios/article/view/115" },
    { name: "Paul, Mandal & Pathak 2002, feeding standards for lactating riverine buffaloes (J Dairy Res 69:173)", url: "https://www.sciencegate.app/document/10.1017/s0022029902005423" },
    { name: "Sahiwal cows on mott grass and silage, Faisalabad (2008)", url: "https://agris.fao.org/search/es/records/64724b0408fd68d54600b1ae" },
    { name: "Systematic review of buffalo nutritional requirements 2000–2024 (Trop Anim Health Prod, 2026)", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13545050/" },
    { name: "Merck Veterinary Manual: nutritional requirements of dairy cattle", url: "https://www.merckvetmanual.com/veterinary/management-and-nutrition/nutrition-dairy-cattle/nutritional-requirements-of-dairy-cattle" },
  ],
  hf: [
    { name: "de Souza et al. 2019, updating predictions of dry matter intake (J Dairy Sci 102:7948)", url: "https://www.journalofdairyscience.org/article/S0022-0302(19)30617-4/pdf" },
    { name: "NASEM 2021, Nutrient Requirements of Dairy Cattle: dry matter intake", url: "https://www.ncbi.nlm.nih.gov/books/NBK600610/" },
    { name: "Merck Veterinary Manual: net energy for milk production", url: "https://www.msdvetmanual.com/multimedia/table/dietary-net-energy-requirement-for-milk-production" },
    { name: "Missouri Extension G3110: fibre and protein in dairy rations", url: "https://extension.missouri.edu/publications/g3110" },
  ],
};

/** Web app + breadcrumb (+ FAQ) structured data for a tool page. */
export function toolJsonLd(lang: PublicLang, key: ToolKey, withFaq = false) {
  const t = TOOL_SEO[lang][key];
  const url = `${SITE_URL}/${lang}${TOOL_PATH[key]}`;
  const guide = key === "balance" || key === "hf" ? TOOL_GUIDE[lang][key] : null;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": key === "lab" || key === "journey" ? "WebPage" : "WebApplication",
        "@id": `${url}#app`,
        name: t.name,
        description: t.desc,
        url,
        inLanguage: lang === "ar" ? "ar" : lang === "ur" ? "ur-PK" : "en-PK",
        isAccessibleForFree: true,
        publisher: { "@id": `${SITE_URL}/#organization` },
        ...(key === "lab" || key === "journey"
          ? {}
          : {
              applicationCategory: "BusinessApplication",
              operatingSystem: "Any (web browser)",
              offers: { "@type": "Offer", price: "0", priceCurrency: "PKR" },
            }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: TOOL_SEO[lang].home, item: `${SITE_URL}/${lang}` },
          { "@type": "ListItem", position: 2, name: t.crumb, item: url },
        ],
      },
      ...(withFaq && guide
        ? [
            {
              "@type": "FAQPage",
              "@id": `${url}#faq`,
              mainEntity: guide.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
            },
          ]
        : []),
    ],
  };
}
