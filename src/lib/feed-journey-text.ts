import type { PublicLang } from "./site";

// Text for the 3D feed journey page. Steps name no ingredients or amounts:
// the SA Pala recipe stays private.
export const JOURNEY_TEXT: Record<
  PublicLang,
  {
    title: string;
    lead: string;
    steps: { t: string; x: string; lbl: string }[];
    stepOf: string;
    all: string;
    order: string;
    prev: string;
    next: string;
    play: string;
    hint: string;
    loading: string;
    noGl: string;
    menu: string;
  }
> = {
  ur: {
    title: "فیڈ کا سفر",
    lead: "خام مال سے آپ کے باڑے تک: ایس اے پالا کیسے بنتا ہے، 3D میں دیکھیں۔",
    steps: [
      { t: "خام مال آتا ہے", x: "صاف اور خشک خام مال ٹرک سے مل پہنچتا ہے اور گودام میں الگ رکھا جاتا ہے۔", lbl: "گودام" },
      { t: "لیب میں جانچ", x: "خام مال کا نمونہ لیب میں جانچا جاتا ہے۔ ٹھیک نکلے تو ہی مال آگے جاتا ہے۔", lbl: "لیب" },
      { t: "مل میں تیاری", x: "منظور شدہ مال پیس کر ایس اے کے اپنے فارمولے کے مطابق ملایا جاتا ہے۔", lbl: "مل" },
      { t: "بوری بند", x: "تیار پالا سلائی شدہ بوریوں میں بند ہو کر گودام میں ترتیب سے رکھا جاتا ہے۔", lbl: "بوریاں" },
      { t: "آپ کے باڑے تک", x: "واٹس ایپ پر آرڈر کریں — بوریاں ٹرک سے سیدھی آپ کے باڑے پہنچتی ہیں اور بھینسیں کھاتی ہیں۔", lbl: "آپ کا باڑا" },
    ],
    stepOf: "مرحلہ {n} از 5",
    all: "پورا سفر دیکھیں",
    order: "آرڈر کریں",
    prev: "پچھلا مرحلہ",
    next: "اگلا مرحلہ",
    play: "چلائیں / روکیں",
    hint: "عمارت پر ٹیپ کریں یا انگلی سے گھما کر دیکھیں۔",
    loading: "فیڈ کا سفر لوڈ ہو رہا ہے…",
    noGl: "آپ کے فون پر 3D نہیں چل سکا، اس لیے مراحل یہاں لکھے ہیں:",
    menu: "فیڈ کا سفر",
  },
  ar: {
    title: "رحلة العلف",
    lead: "من المواد الخام إلى حظيرتك. شاهد مراحل صنع علف إس إيه بتقنية ثلاثية الأبعاد.",
    steps: [
      { t: "وصول المواد الخام", x: "تصل المواد النظيفة والجافة بالشاحنة وتُخزن كل مادة على حدة.", lbl: "المستودع" },
      { t: "الفحص المخبري", x: "نفحص عينة من المواد الخام في المختبر، ونستخدم فقط ما يجتاز الفحص.", lbl: "المختبر" },
      { t: "التصنيع", x: "نطحن المواد المعتمدة ونمزجها بحسب تركيبتنا الخاصة.", lbl: "المصنع" },
      { t: "التعبئة", x: "نعبئ العلف في أكياس مخيطة ونرصّها في المستودع.", lbl: "الأكياس" },
      { t: "إلى حظيرتك", x: "اطلب عبر واتساب لتصلك أكياس العلف بالشاحنة مباشرة إلى حظيرة الجاموس.", lbl: "حظيرتك" },
    ],
    stepOf: "المرحلة {n} من 5",
    all: "شاهد الرحلة كاملة",
    order: "اطلب الآن",
    prev: "السابق",
    next: "التالي",
    play: "تشغيل أو إيقاف",
    hint: "اضغط على مبنى أو اسحب لتدوير المشهد.",
    loading: "جارٍ تحميل رحلة العلف…",
    noGl: "تعذر عرض المشهد ثلاثي الأبعاد. إليك خطوات التصنيع.",
    menu: "رحلة العلف",
  },
  en: {
    title: "Feed journey",
    lead: "From raw material to your barra: see how SA Pala is made, in 3D.",
    steps: [
      { t: "Raw material arrives", x: "Clean, dry raw material comes to the mill by truck and is stored apart in the godown.", lbl: "Godown" },
      { t: "Lab test", x: "A sample of the raw material is tested in the lab. Only material that passes goes ahead.", lbl: "Lab" },
      { t: "Made at the mill", x: "Approved material is ground and mixed to SA's own formula.", lbl: "Mill" },
      { t: "Bagged", x: "The finished Pala is sealed in stitched bags and stacked in the godown.", lbl: "Bags" },
      { t: "To your barra", x: "Order on WhatsApp: the bags come by truck straight to your barra, and your buffaloes eat.", lbl: "Your barra" },
    ],
    stepOf: "Step {n} of 5",
    all: "See the whole journey",
    order: "Order now",
    prev: "Previous step",
    next: "Next step",
    play: "Play / pause",
    hint: "Tap a building, or drag to turn the view.",
    loading: "Loading the feed journey…",
    noGl: "3D could not run on your phone, so here are the steps:",
    menu: "Feed journey",
  },
};
