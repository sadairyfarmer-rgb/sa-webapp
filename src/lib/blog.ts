import { researchPosts } from "./livestock-guides";
import type { PublicLang } from "./site";

export type BlogLink = {
  label: string;
  href: string;
  external?: boolean;
};

export type BlogParagraph = {
  text: string;
  link?: BlogLink;
  after?: string;
};

export type BlogSection = {
  heading: string;
  paragraphs?: BlogParagraph[];
  bullets?: {
    title: string;
    body: string;
    link?: BlogLink;
    after?: string;
  }[];
};

export type BlogPost = {
  slug: string;
  guide?: { tool: string; sources: { name: string; url: string }[] };
  publishedAt: string;
  readingTime: Record<PublicLang, string>;
  title: string;
  subtitle: Record<PublicLang, string>;
  description: string;
  intro: string;
  sections: BlogSection[];
  conclusion: string;
};

export const BLOG_TEXT: Record<
  PublicLang,
  { title: string; lead: string; back: string; readMore: string; ctaTitle: string; ctaLead: string; ctaTools: string; ctaFarmCost: string }
> = {
  ur: {
    title: "مویشیوں کی خوراک اور فیڈ بیلنسنگ",
    lead: "گائے، بھینس، بچھڑے اور بکریوں کا راشن، دودھ، فربہ کاری اور لاگت۔ پاکستانی اور بین الاقوامی تحقیق کے ساتھ عملی مثالیں اور مفت کیلکولیٹر۔",
    back: "تمام بلاگ دیکھیں",
    readMore: "مکمل پڑھیں",
    ctaTitle: "اپنے فارم کا حساب خود لگائیں",
    ctaLead: "ایس اے ڈیریز کے مفت ٹولز سے فیڈ بیلنسنگ، کاؤ میٹ اور باڑے کا روزانہ خرچ چیک کریں۔",
    ctaTools: "فیڈ بیلنسنگ اور ٹولز",
    ctaFarmCost: "باڑے کا حساب",
  },
  ar: {
    title: "دليل تغذية الماشية والماعز",
    lead: "خطط لتغذية الأبقار والجاموس والماعز بالاستعانة بأبحاث باكستانية وأمثلة عملية وحاسبات الأعلاف وأدلة سوق الحليب.",
    back: "كل المقالات",
    readMore: "اقرأ الدليل",
    ctaTitle: "احسب أرقام مزرعتك",
    ctaLead: "استخدم أدوات إس إيه المجانية لموازنة العليقة وتقدير العائد من حصائر الأبقار ومتابعة التكاليف اليومية.",
    ctaTools: "أدوات التغذية",
    ctaFarmCost: "تكاليف المزرعة",
  },
  en: {
    title: "Cattle and goat feeding guides",
    lead: "Plan cattle, buffalo and goat rations with Pakistani research, worked examples, feed calculators and milk market guides.",
    back: "All articles",
    readMore: "Read guide",
    ctaTitle: "Calculate Your Farm Numbers",
    ctaLead: "Use SA Dairies & Feeds free tools to balance rations, check cow mat ROI, and track daily farm cost.",
    ctaTools: "Open Feed Tools",
    ctaFarmCost: "Open Farm Cost",
  },
};

const originalPosts: BlogPost[] = [
  {
    slug: "track-feed-costs-with-daily-milk-mandi-rates",
    publishedAt: "2026-12-21",
    readingTime: { ur: "4 منٹ", ar: "4 دقائق", en: "4 min read" },
    title: "How Karachi Dairy Farmers Can Track Feed Costs Alongside Daily Milk Mandi Rates",
    subtitle: {
      ur: "انگلش اور رومن اردو میں ڈیری فارمرز کے لیے مکمل عملی گائیڈ",
      ar: "دليل عملي لأصحاب مزارع الألبان في باكستان",
      en: "A practical guide in English & Roman Urdu for Pakistani dairy farm owners",
    },
    description:
      "Learn how Karachi dairy farmers can track feed cost per animal alongside daily subah & shaam Karachi Mushtarika Committee milk mandi rates, balance SA Dairy Feed (40 kg), and calculate cow mat ROI.",
    intro:
      "Karachi ke dairy farmers ke liye sab se bada challenge sirf doodh ki paidawar barhana nahi, balkay daily feed cost aur doodh ke rate ke darmiyan balance rakhna hai. Bhains (buffalo) aur gaye (cow) ke baare mein 65% se 75% tak kharcha khurak (wanda, bhusa, chara, aur supplements) par aata hai. Agar aap rozana ka kharcha aur mandi ka rate sath-sath track nahi karte, to baarish, garmi, ya mandi ki qeemat mein utaar-charhao aap ka poora munafa kha sakta hai.",
    sections: [
      {
        heading: "1. Feed Cost Per Animal Hi Aap Ka Daily Profit Tay Karti Hai",
        paragraphs: [
          {
            text: "Har janwar ka rozana ka kharcha — feed cost per animal per day — seedha aap ke daily margin ko decide karta hai. Misal ke taur par, agar ek bhains rozana 10 litre doodh deti hai aur us ki khurak par Rs 1,100 kharch ho rahe hain, to aap ki khurak ki lagat Rs 110 per litre par rahi hai. Lekin agar wahi ration sahi balance na ho (protein kam ho ya energy zaya ho rahi ho), to janwar kam doodh dega aur per-litre cost barh jayegi.",
          },
          {
            text: "Is hisab ko asaan banane ke liye aap SA Dairies & Feeds ke muft online tools istemal kar sakte hain:",
          },
        ],
        bullets: [
          {
            title: "Feed Balancing aur Calculators",
            body: "Yahan aap apne janwar ke wazan, doodh ki miqdar, aur fat percentage ke hisab se exact ration balance kar sakte hain. Sath hi aap Cow Mat ROI, feed requirement, aur rozana ka profit/loss bhi secondon mein nikal sakte hain — ",
            link: { label: "SA Dairies Tools kholein", href: "/ur/tools" },
          },
          {
            title: "Baare Ka Mukammal Hisab",
            body: "Is tool mein aap poore baare (herd) ki total khurak, bori ki qeemat, aur rozana ya mahana kharch darj karke dekh sakte hain ke har litre doodh par kitni lagat aa rahi hai — ",
            link: { label: "Farm Cost Tracker kholein", href: "/ur/farm-cost" },
          },
          {
            title: "Live Feed Ingredient Rates (abtrader.pk)",
            body: "Feed Balancer mein khurak ke ajzaa (makai, khal, chokar, waghaira) ke taza bazaar rates aur lab values ",
            link: { label: "abtrader.pk", href: "https://abtrader.pk", external: true },
            after: " se aati hain, jahan se aap raw feed ingredients ki rozana qeematein bhi check kar sakte hain.",
          },
        ],
      },
      {
        heading: "2. Subah Aur Shaam Ka Karachi Milk Mandi Rate Track Karna Kyun Zaroori Hai",
        paragraphs: [
          {
            text: "Karachi ki dairy market mein doodh ki qeemat ek jagah nahi rehti — Karachi Mushtarika Committee ke mutabiq subah aur shaam ke mandi rates aksar badalte rehte hain. Bohat se farm owners sirf mahine ke aakhir mein hisab lagate hain, jis se unhein pata hi nahi chalta ke kis din un ka doodh kam rate par gaya ya kis din margin behtar tha.",
          },
          {
            text: "Rozana subah aur shaam ka taza mandi rate check karne ke liye aap ",
            link: {
              label: "Gujjar Milk Wholesalers Mandi Rate Tracker",
              href: "https://gujjarmilkwholesalers.com/mandi-rate",
              external: true,
            },
            after:
              " dekh sakte hain. Yahan rozana ka Karachi milk mandi rate update hota hai, jis se aap apne buyers ke sath sahi rate par baat kar sakte hain, apne Farm Cost aur Mandi Rate ko aamne-saamne rakh kar daily net profit calculate kar sakte hain, aur rate kam hone par foran ration adjust kar sakte hain.",
          },
        ],
      },
      {
        heading: "3. SA Dairy Feed (40 kg) Aur Cow Mats Se Yield Aur Munafa Barhane Ke Practical Tips",
        paragraphs: [
          {
            text: "Sirf sasti khurak khilana kafi nahi — quality feed aur janwar ke aaram (comfort) dono mil kar doodh barhate hain:",
          },
        ],
        bullets: [
          {
            title: "SA Dairy Feed (40 kg) ko ration mein balance karein:",
            body: "SA Dairy Feed ki 40 kg bori khas taur par doodh ki paidawar barhane ke liye tayar ki gayi hai. Isay dry matter (bhusa/silage) aur sabz chare ke sath sahi miqdar mein dein — overfeeding se paisa zaya hota hai aur underfeeding se doodh ghat-ta hai. ",
            link: { label: "Feed Balancer", href: "/ur/tools" },
            after: " use karke apne janwaron ke hisab se exact kilo set karein.",
          },
          {
            title: "Baare ke farsh par Cow Mats lagayein:",
            body: "Pakke ya geelay farsh par kharay rehne se janwar ke khuron (hooves) mein zakhm, garmi ka stress, aur thakan barhti hai — jis se doodh 10%–15% tak gir sakta hai. 44–46 mm motai aur 800 kg load capacity wale rubber cow mats janwar ko naram aur sukha farsh dete hain, mastitis aur lameness kam karte hain, aur safai ka kharcha bhi ghatate hain. Tools page par maujood Mat Calculator se exact mats ki ginti aur ROI nikal sakte hain.",
          },
          {
            title: "Rozana ek 2-minute routine banayein:",
            body: "Subah aur shaam ",
            link: {
              label: "Karachi Milk Mandi Rate",
              href: "https://gujjarmilkwholesalers.com/mandi-rate",
              external: true,
            },
            after: " dekhein, apne Farm Cost se compare karein, aur har haftay milk yield record karein.",
          },
        ],
      },
    ],
    conclusion:
      "Natija: Jab aap apni feed cost par qabu rakhte hain, sahi ration aur cow mats se janwar ki sehat behtar banate hain, aur rozana Karachi mandi rate track karte hain — to aap ka dairy farm andazon par nahi, balkay pakke munafe par chalta hai.",
  },
  {
    slug: "karachi-milk-mandi-rate-daily-guide",
    publishedAt: "2026-12-26",
    readingTime: { ur: "4 منٹ", ar: "4 دقائق", en: "4 min read" },
    title: "Karachi Milk Mandi Rate Today: How to Check Subah-Shaam Rates and Work Out Your Profit",
    subtitle: {
      ur: "روزانہ کا منڈی ریٹ، فی لیٹر لاگت اور منافع: رومن اردو اور انگلش میں آسان گائیڈ",
      ar: "سعر السوق اليومي وتكلفة اللتر والأرباح",
      en: "Daily mandi rate, cost per litre and profit: a simple guide in Roman Urdu & English",
    },
    description:
      "How Karachi dairy farmers can check the daily subah and shaam milk mandi rate, compare it with their own cost per litre, and see their real daily profit using free SA Dairies tools.",
    intro:
      "Karachi mein doodh ka rate roz ek jaisa nahi rehta. Subah ka rate aur shaam ka rate aksar alag hota hai, aur mausam, eid aur demand ke saath badalta rehta hai. Jo farmer sirf mahine ke aakhir mein hisab lagata hai, use pata hi nahi chalta ke kis din us ka doodh ghaate mein gaya. Is guide mein hum dekhenge ke rozana ka mandi rate kahan se dekhein, apni fi litre lagat kaise nikalein, aur dono ko mila kar asal munafa kaise pata karein.",
    sections: [
      {
        heading: "1. Rozana Ka Mandi Rate Kahan Dekhein",
        paragraphs: [
          {
            text: "Subah aur shaam ka taza Karachi milk mandi rate dekhne ke liye ",
            link: { label: "Gujjar Milk Wholesalers Mandi Rate", href: "https://gujjarmilkwholesalers.com/mandi-rate", external: true },
            after: " kholein. Yahan rozana ka rate update hota hai. Is rate ko apne buyer ke rate se milayein: agar farq zyada hai to aap ke paas baat karne ki wajah hai.",
          },
          {
            text: "Achhi aadat: har subah aur shaam rate ek copy ya phone notes mein likh lein. Ek mahine baad aap ke paas apna record hoga ke rate kab upar gaya aur kab neeche.",
          },
        ],
      },
      {
        heading: "2. Apni Fi Litre Lagat Nikalein",
        paragraphs: [
          {
            text: "Mandi rate tab hi kaam ka hai jab aap ko apni lagat pata ho. Fi litre lagat = rozana ka kul kharcha ÷ rozana ka kul doodh. Kharche mein wanda, chara, bhusa, mazdoori, bijli, dawai aur janwar badalne ka kharcha sab shamil karein.",
          },
          {
            text: "Yeh hisab asaan banane ke liye ",
            link: { label: "Baare Ka Hisab (Farm Cost)", href: "/ur/farm-cost" },
            after: " kholein: wanda ki boriyan, chara aur baqi kharche likhein, aur aap ko fi janwar kharcha, fi kilo aur fi man doodh ki lagat aur rozana munafa foran mil jayega.",
          },
          {
            text: "Khaam maal (makai, khal, chokar aur oil cakes) ke rozana bazaar rates check karne ke liye ",
            link: { label: "AB Trader ke taza feed rates", href: "https://abtrader.pk/rates", external: true },
            after: " dekhein, taake aap ka cost calculation hamesha current market price par ho.",
          },
        ],
      },
      {
        heading: "3. Rate Aur Lagat Ko Aamne-Saamne Rakhein",
        bullets: [
          {
            title: "Rozana munafa:",
            body: "(mandi rate − fi litre lagat) × rozana ka doodh. Agar yeh minus mein jaye to foran dekhein ke kharcha kahan barh raha hai.",
          },
          {
            title: "Ration theek karein:",
            body: "Aksar sab se bada kharcha khurak hota hai. ",
            link: { label: "Feed Balancing", href: "/ur/feed-balancing" },
            after: " mein apni bhainson aur gayon ki ginti, doodh aur cream likh kar dekhein ke ration zaroorat ke mutabiq hai ya zaya ho raha hai, aur sab se sasta ration bhi nikal sakte hain.",
          },
          {
            title: "Rate kam ho to:",
            body: "Pehle apna record dekhein, phir ration aur kharche check karein. Jaldbazi mein khurak kam karna doodh bhi kam kar sakta hai.",
          },
        ],
      },
    ],
    conclusion:
      "Natija: Rozana subah-shaam mandi rate dekhein, apni fi litre lagat jaanein, aur dono ka farq hi aap ka asal munafa hai. Jo farmer yeh teen cheezein roz dekhta hai, woh andazon par nahi, hisab par farm chalata hai.",
  },
  {
    slug: "qurbani-janwar-eid-tak-tayar-karein",
    publishedAt: "2026-12-26",
    readingTime: { ur: "5 منٹ", ar: "5 دقائق", en: "5 min read" },
    title: "How to Prepare a Qurbani Animal for Eid: Feed, Daily Weight Gain and Cost",
    subtitle: {
      ur: "دیسی بیل اور گائے (150 کلو سے اوپر): روزانہ بڑھوتری، خوراک اور خرچہ",
      ar: "الأبقار والثيران المحلية التي يزيد وزنها عن 150 كجم وتكلفة نموها اليومي",
      en: "Desi bulls and cows above 150 kg: daily gain, feed and cost",
    },
    description:
      "Prepare a desi Qurbani animal for Eid: daily weight gain needed, dry matter, energy and protein (NRC 2000), wanda, fodder and total cost, with a free calculator.",
    intro:
      "Qurbani ke janwar ko Eid tak achhe wazan par lana sirf zyada khilane ka naam nahi. Pehle yeh pata hona chahiye ke aaj janwar ka wazan kitna hai, Eid par kitna chahiye, aur kitne din baqi hain. Inhi teen cheezon se pata chalta hai ke rozana kitna wazan barhna chahiye aur us ke liye kitni aur kaisi khurak chahiye.",
    sections: [
      {
        heading: "1. Rozana Kitna Wazan Barhna Chahiye",
        paragraphs: [
          {
            text: "Rozana barhotri = (Eid par hadaf wazan − aaj ka wazan) ÷ baqi din. Misal: 250 kilo ka bail 90 din mein 320 kilo karna hai, to rozana 0.78 kilo barhna chahiye. Desi janwar aam taur par rozana 0.5 se 1.0 kilo tak barhta hai; is se zyada ka hadaf rakhna mushkil hai, is liye din pehle se ginein.",
          },
        ],
      },
      {
        heading: "2. Khurak Ki Zaroorat",
        bullets: [
          { title: "Khushk khurak (dry matter):", body: "wazan ka 2.5% rozana. 250 kilo ke janwar ke liye takreeban 6.25 kilo khushk khurak." },
          {
            title: "Taqat (energy):",
            body: "jism qaim rakhne aur wazan barhane, dono ke liye alag taqat chahiye (NRC 2000 beef formula). Jitni zyada barhotri, utna taqatwar ration chahiye. Misal wale bail ke liye ration mein takreeban 65.6% TDN chahiye.",
          },
          { title: "Protein:", body: "250 kilo se kam wazan par khushk khurak ka 14%, 250 kilo aur us se upar 12%." },
          {
            title: "Wanda aur chara:",
            body: "wanda wazan ka 1 se 1.5% (jaise di jaye), baqi khushk khurak sabz chare ya toori se. Wazan barhane ke liye SA ki Fatty Fat bori khas taur par banayi gayi hai.",
          },
        ],
        paragraphs: [
          {
            text: "Fattening ration ki asli lagat market rates se badalti rehti hai — khurak ke ajzaa (makai, khal, chokar, rice polish) ke taza rates ",
            link: { label: "abtrader.pk", href: "https://abtrader.pk", external: true },
            after: " par check karke apna Eid budget pehle se plan karein.",
          },
        ],
      },
      {
        heading: "3. Muft Calculator Se Poora Hisab",
        paragraphs: [
          {
            text: "Yeh sab hisab ek jagah dekhne ke liye ",
            link: { label: "Qurbani ke janwar ka calculator", href: "/ur/qurbani-feed" },
            after: " kholein: aaj ka wazan, hadaf wazan aur baqi din likhein. Aap ko rozana barhotri, khushk khurak, taqat, protein, wanda, chara, rozana kharcha aur Eid tak ka kul kharcha mil jayega. Agar hadaf mumkin na ho to calculator bata dega.",
          },
          {
            text: "Agar aap ke baare mein doodh wale janwar bhi hain to unka hisab bhi saath rakhein: rozana ka ",
            link: { label: "Karachi milk mandi rate", href: "https://gujjarmilkwholesalers.com/mandi-rate", external: true },
            after: " dekhein aur Farm Cost mein apni lagat se milayein.",
          },
        ],
      },
    ],
    conclusion:
      "Natija: Pehle din ginein, phir rozana barhotri ka hadaf rakhein, aur us hisab se khurak dein. Calculator se aap ko pata rahega ke janwar Eid tak hadaf par pohanchega ya nahi, aur us par kitna kharcha aayega.",
  },
  {
    slug: "bachhre-ki-parwarish-doodh-starter-weaning",
    publishedAt: "2026-12-26",
    readingTime: { ur: "4 منٹ", ar: "4 دقائق", en: "4 min read" },
    title: "Calf Rearing: How Much Milk and Starter, and When to Wean",
    subtitle: {
      ur: "بچھڑے اور کٹے کی پرورش: دودھ، سٹارٹر، پانی اور دودھ چھڑانا",
      ar: "تغذية العجول بالحليب والعلف البادئ والماء والفطام",
      en: "Raising calves: milk, starter, water and weaning",
    },
    description:
      "A simple calf rearing guide for Pakistani dairy farmers: milk at 10% of body weight to week 8, starter by week, weaning at 1 kg of starter a day, and what a good calf starter contains (CP 18–20%, TDN 75–80%).",
    intro:
      "Aaj ka bachhra ya katta kal ki doodh dene wali gaye ya bhains hai. Pehle chaar mahine ki khurak us ki poori zindagi ki sehat aur paidawar par asar daalti hai. Is guide mein hum dekhenge ke bachhre ko kitna doodh, kitna starter aur kab doodh chhurana chahiye.",
    sections: [
      {
        heading: "1. Doodh Kitna Dein",
        paragraphs: [
          {
            text: "Pehle 8 hafton tak rozana doodh bachhre ke wazan ka 10% (litre mein). Misal: 40 kilo ka bachhra = rozana 4 litre doodh, do ya teen hisson mein.",
          },
          {
            text: "Jo doodh bachhra peeta hai woh bechne wala doodh hai, is liye us ki qeemat bhi ginein. Rozana ka ",
            link: { label: "Karachi milk mandi rate", href: "https://gujjarmilkwholesalers.com/mandi-rate", external: true },
            after: " dekh kar andaza lagayein ke bachhre ko doodh pilane ka rozana kharcha kitna hai. Isi liye waqt par doodh chhurana munafe ki baat bhi hai.",
          },
        ],
      },
      {
        heading: "2. Starter Aur Pani",
        bullets: [
          { title: "Starter (rozana, jitna khaye):", body: "hafta 1–2: 0.1 kilo, hafta 3–4: 0.3 kilo, hafta 5–6: 0.6 kilo, hafta 7–8: 1.0 kilo." },
          { title: "Pani:", body: "teesre din se saaf pani har waqt saamne rakhein." },
          { title: "Achha starter:", body: "lab values mein protein (CP) 18–20%, TDN 75–80%, NDF 15–25% aur fat 3–5%." },
        ],
      },
      {
        heading: "3. Doodh Kab Chhurayein",
        paragraphs: [
          {
            text: "Jab bachhra lagataar 3 din rozana 1 kilo starter khaye, tab doodh band karein (aam taur par 8 hafte par). Doodh chhurane ke baad starter wazan ka 2% aur saath achha chara (barseem ya khushk ghaas) jitna khaye.",
          },
          {
            text: "Apne bachhre ki umar aur wazan likh kar rozana doodh aur starter dekhne ke liye ",
            link: { label: "Bachhre ka starter calculator", href: "/ur/calf-starter" },
            after: " kholein. Wahan aap apna ghar ka bana starter mixture bhi jaanch sakte hain ke protein aur TDN sahi hain ya nahi.",
          },
        ],
      },
    ],
    conclusion:
      "Natija: Sahi miqdar mein doodh, pehle hafte se starter, saaf pani aur waqt par doodh chhurana: yeh chaar kaam bachhre ko mazboot banate hain aur doodh ka kharcha bhi bachate hain.",
  },
];

// Urdu pages of the original posts: Urdu-script title and description (the
// body stays Roman Urdu), so the Urdu and English pages are not duplicates.
const URDU_META: Record<string, { title: string; description: string }> = {
  "track-feed-costs-with-daily-milk-mandi-rates": {
    title: "کراچی کے ڈیری فارمر روزانہ منڈی ریٹ کے ساتھ فیڈ کا خرچہ کیسے دیکھیں",
    description: "فی جانور فیڈ کا خرچہ، صبح اور شام کا کراچی دودھ منڈی ریٹ، ایس اے ڈیری فیڈ (40 کلو) کا درست استعمال اور کاؤ میٹ کا حساب: عملی گائیڈ۔",
  },
  "karachi-milk-mandi-rate-daily-guide": {
    title: "کراچی دودھ منڈی کا آج کا ریٹ: صبح شام ریٹ اور اپنا منافع",
    description: "روزانہ صبح اور شام کا کراچی دودھ منڈی ریٹ کہاں دیکھیں، فی لیٹر لاگت کیسے نکالیں اور دونوں سے اصل روزانہ منافع کیسے معلوم کریں۔",
  },
  "qurbani-janwar-eid-tak-tayar-karein": {
    title: "قربانی کا جانور عید تک کیسے تیار کریں: خوراک، وزن اور خرچہ",
    description: "دیسی بیل اور گائے (150 کلو سے اوپر): عید تک ہدف وزن کے لیے روزانہ بڑھوتری، خشک خوراک، توانائی، پروٹین، ونڈا، چارہ اور کل خرچہ۔",
  },
  "bachhre-ki-parwarish-doodh-starter-weaning": {
    title: "بچھڑے کی پرورش: کتنا دودھ، کتنا سٹارٹر اور دودھ کب چھڑائیں",
    description: "8 ہفتے تک وزن کا 10% دودھ، ہفتہ وار سٹارٹر، 1 کلو سٹارٹر پر دودھ چھڑانا اور اچھا سٹارٹر (CP 18–20%، TDN 75–80%) کیسا ہو۔",
  },
};

function dairyFeeding(lang: PublicLang): BlogPost {
  const pick = (ur: string, en: string, ar: string) => ({ ur, en, ar })[lang];
  const section = (heading: string, ...lines: string[]): BlogSection => ({
    heading, paragraphs: lines.map(text => ({ text })),
  });
  const intro = pick(
    "دو بوریاں 60، 60 کلو کی ہیں اور دونوں کی قیمت بھی ایک ہے۔ پھر ایک بوری سے جانور کو دوسری کے مقابلے میں 6 کلو زیادہ خشک خوراک کیسے مل سکتی ہے؟ فرق سائلج میں موجود پانی کا ہے۔",
    "Two 60 kg bags of silage cost the same. How can one supply 6 kg more dry matter? The difference is the amount of water in each bag.",
    "كيسان من السيلاج يزن كل منهما 60 كغ ولهما السعر نفسه. كيف يوفر أحدهما 6 كغ إضافية من المادة الجافة؟ الفرق في كمية الماء."
  );
  return {
    slug: "silage-wheat-straw-dairy-feeding", publishedAt: "2027-01-02",
    title: pick("گائے اور بھینس کے لیے سائلج اور بھوسہ کیسے چنیں؟", "Choosing silage and wheat straw for cows and buffaloes", "كيف تختار السيلاج وتبن القمح للأبقار والجاموس؟"),
    subtitle: { ur: "ہفتہ وار ڈیری تحقیق • 1 جنوری 2027", en: "Dairy research • 1 January 2027", ar: "أبحاث الألبان • 1 يناير 2027" },
    readingTime: { ur: "4 منٹ", en: "2 min read", ar: "دقيقتان" },
    intro, description: intro,
    sections: lang === "ur" ? [
      section("بوری کی قیمت سے اصل خوراک کا حساب کیسے نکالیں؟",
        "چارہ خشک کرنے کے بعد جو حصہ باقی رہتا ہے اسے خشک مادہ کہتے ہیں۔ لیب کی رپورٹ میں اسے DM لکھتے ہیں۔ اسی حصے میں پروٹین، نشاستہ، ریشہ اور معدنیات ہوتے ہیں۔",
        "فرض کریں ہر بوری 1,200 روپے کی ہے۔ پہلی بوری میں خشک مادہ 25 فیصد ہے۔ 60 کلو کو 25 سے ضرب دے کر 100 پر تقسیم کریں تو 15 کلو خشک مادہ نکلتا ہے۔ اس طرح ایک کلو خشک مادہ 80 روپے کا پڑا۔",
        "دوسری بوری میں خشک مادہ 35 فیصد ہے۔ اسی حساب سے 21 کلو خشک مادہ ملا، یعنی تقریباً 57 روپے فی کلو۔ یہ صرف حساب سمجھانے کی مثال ہے۔ خریدنے سے پہلے دونوں کی ہضم پذیری، نشاستہ اور پھپھوندی بھی چیک کریں۔"),
      section("کیا تھیلی والا سائلج دودھ بڑھاتا ہے؟",
        "پاکستانی محققین نے مکئی کا سائلج کھائی، بنکر اور بند تھیلی میں محفوظ کر کے جانچا۔ اس تجربے میں تھیلی والے سائلج کے نمونوں کا خشک مادہ لیبارٹری میں 72.4 فیصد ہضم ہوا۔ یہ ہضم ہونے کی شرح ہے۔ بوری میں خشک مادے کی مقدار الگ ٹیسٹ سے معلوم ہوتی ہے۔",
        "اسی تحقیق میں کراس بریڈ گایوں کو 16 ہفتے تک سائلج کی مختلف مقداریں دی گئیں۔ سب سے بہتر کارکردگی والے گروپ کا دودھ 16ویں ہفتے میں اوسطاً 13.9 لیٹر فی گائے روزانہ تھا۔ یہ اس گروپ کا کل روزانہ دودھ تھا۔ صرف تھیلی بدلنے سے اتنا اضافی دودھ ملنے کا دعویٰ درست نہیں۔"),
      section("ونڈے میں پروٹین برابر ہو تو بھوسہ الگ رفتار سے کیوں ٹوٹتا ہے؟",
        "پروٹین کا ایک حصہ پہلے معدے میں موجود باریک جاندار استعمال کرتے ہیں۔ اسے RDP کہتے ہیں۔ دوسرا حصہ پہلے معدے سے آگے نکل جاتا ہے اور اس کا قابلِ ہضم حصہ آنت میں کام آتا ہے۔ اسے RUP کہتے ہیں۔",
        "بہاولپور میں نیلی راوی کے 4 نر جانوروں کو 16 فیصد پروٹین والے 4 طرح کے راشن دیے گئے۔ پروٹین کی دونوں قسموں کا تناسب بدلا گیا۔ 48 گھنٹوں میں بھوسے کے ریشے کا ٹوٹنے والا حصہ ایک راشن میں 45.4 فیصد اور دوسرے میں 55.8 فیصد تھا۔",
        "آزمائے گئے راشنوں میں دونوں قسم کی پروٹین برابر رکھنے پر ریشہ سب سے زیادہ ٹوٹا۔ محققین نے دودھ نہیں ناپا۔ اس لیے دودھ دینے والی ہر بھینس کے ونڈے میں یہ تناسب مقرر کرنے سے پہلے مکمل راشن کا تجزیہ کرائیں۔"),
      section("کیا گائے اور بھینس کو برابر خوراک دیں؟",
        "2026 میں شائع ہونے والے 58 مطالعات کے جائزے سے ہر بھینس کے لیے خشک خوراک کی ایک مقررہ مقدار ثابت نہیں ہوئی۔ جانور کا وزن، دودھ، دودھ کی چکنائی اور بچہ دیے کتنا وقت گزرا ہے، یہ سب دیکھیں۔",
        "بھارت میں 18 جانوروں کو 90 دن ایک جیسی خوراک دی گئی۔ بھینسوں کا وزن روزانہ اوسطاً 375 گرام، کراس بریڈ گایوں کا 278 گرام اور دیسی گایوں کا 288 گرام بڑھا۔ شروع میں جانوروں کے وزن مختلف تھے۔ ریشہ ہضم کرنے میں کسی گروپ کی واضح برتری ثابت نہیں ہوئی۔ یہ تجربہ وزن بڑھنے کا تھا۔"),
      section("یوریا سے تیار کیے گئے بھوسے کی تحقیق کیا بتاتی ہے؟",
        "بھارت کی 2014 کی ایک چھوٹی تحقیق میں 8 دودھ دینے والی بھینسیں شامل تھیں۔ عام بھوسے والے گروپ میں روزانہ اوسط دودھ 4.47 کلو اور باقاعدہ عمل سے تیار کیے گئے بھوسے والے گروپ میں 5.47 کلو تھا۔ ہر فارم پر ایک کلو اضافی دودھ کی ضمانت نہیں دی جا سکتی۔",
        "خشک یوریا براہِ راست بھوسے پر ڈال کر نہ کھلائیں۔ غلط استعمال سے جانور کو زہر لگ سکتا ہے۔ اس طریقے کے لیے تربیت یافتہ ماہر سے رہنمائی لیں۔"),
      section("اپنے باڑے میں آج سے کیا لکھیں؟",
        "صبح خوراک ڈالنے سے پہلے پچھلی بچی ہوئی خوراک تولیں۔ پھر دن بھر ڈالی گئی خوراک اور صبح شام کا دودھ لکھیں۔ گائے اور بھینس الگ کھاتی ہیں تو دونوں کا الگ حساب رکھیں۔",
        "اصل کھایا ہوا خشک مادہ معلوم کرنے کے لیے دی گئی خوراک کا خشک مادہ نکالیں اور اس میں سے بچی ہوئی خوراک کا خشک مادہ منہا کریں۔ اگر جانور ونڈا چن کر کھا لیتے ہیں تو بچی ہوئی خوراک میں نمی اور ریشے کی مقدار بدل سکتی ہے۔",
        "دودھ کی خوراکی لاگت جاننے کے لیے اسی گروپ کی روزانہ خوراک کا خرچ اس کے پورے دن کے دودھ کے کلو پر تقسیم کریں۔ مثلاً 12,000 روپے کی خوراک اور 100 کلو دودھ کا مطلب ہے 120 روپے فی کلو دودھ صرف خوراک پر خرچ ہوئے۔")
    ] : lang === "en" ? [
      section("Compare the price per kilogram of dry matter", "Dry matter is what remains after removing water. At Rs 1,200 per 60 kg bag, 25% dry matter gives 15 kg at Rs 80 per kg. At 35%, you get 21 kg at about Rs 57 per kg. These are examples. Compare starch, digestibility and mould as well."),
      section("What the silage trial measured", "Bagged maize silage reached 72.4% dry matter digestibility in the lab. This is different from the dry matter content printed on a feed analysis. In a 16-week feeding trial, the best performing group of crossbred cows produced 13.9 litres per cow daily in week 16. That was total yield, not extra milk from bagging."),
      section("Protein and wheat straw", "Four Nili-Ravi bulls received diets with 16% crude protein. Changing the balance between protein broken down in the rumen and protein passing through it changed 48-hour straw fibre breakdown from 45.4% to 55.8% across the extremes. Milk was not measured."),
      section("Cows and buffaloes", "A review of 58 studies did not establish one intake target for every buffalo. In a 90-day trial with 18 animals, buffaloes gained more weight, but fibre digestibility did not differ significantly. Account for weight, milk fat, yield and lactation stage."),
      section("Treated straw", "A 2014 study of eight buffaloes reported 4.47 versus 5.47 kg milk per day with untreated and treated straw. Never sprinkle dry urea onto straw for feeding. Improper use can cause poisoning. Seek professional guidance."),
      section("Measure what animals eat", "Subtract dry matter in leftovers from dry matter offered. Divide daily feed costs by the same group's daily milk weight. Rs 12,000 for 100 kg means Rs 120 in feed per kg of milk.")
    ] : [
      section("احسب تكلفة المادة الجافة", "المادة الجافة هي ما يبقى بعد إزالة الماء. إذا كان سعر الكيس 1,200 روبية، فإن نسبة 25% تعطي 15 كغ بتكلفة 80 روبية للكيلوغرام. وعند 35% تحصل على 21 كغ بتكلفة تقارب 57 روبية للكيلوغرام. هذه أمثلة حسابية. افحص النشا وقابلية الهضم والعفن أيضاً."),
      section("ماذا أظهرت تجربة السيلاج؟", "بلغت قابلية هضم المادة الجافة في سيلاج الأكياس 72.4% في المختبر. وهي تختلف عن نسبة المادة الجافة في الكيس. بلغ إجمالي إنتاج أفضل مجموعة من الأبقار الهجينة 13.9 لتر يومياً للبقرة في الأسبوع 16. هذا الرقم يمثل الإنتاج الكلي."),
      section("البروتين وتبن القمح", "في تجربة على 4 ذكور من جاموس نيلي رافي احتوت العلائق على 16% بروتين خام. ومع تغيير نسبة البروتين المتحلل في الكرش إلى البروتين العابر له، تراوح تحلل ألياف التبن خلال 48 ساعة بين 45.4% و55.8%. لم تقِس التجربة إنتاج الحليب."),
      section("الأبقار والجاموس", "لم تحدد مراجعة شملت 58 دراسة كمية واحدة تناسب كل الجاموس. وفي تجربة على 18 حيواناً لمدة 90 يوماً زاد وزن الجاموس أكثر من الأبقار دون فرق معنوي في هضم الألياف. راعِ وزن الحيوان وإنتاج الحليب ودهنه ومرحلة الإدرار."),
      section("التبن المعالج", "في دراسة عام 2014 على 8 جاموسات بلغ متوسط إنتاج الحليب 4.47 كغ يومياً مع التبن العادي و5.47 كغ مع التبن المعالج. لا ترش اليوريا الجافة مباشرة على التبن لتقديمه للحيوان. الاستخدام الخاطئ قد يسبب التسمم. استعن بمختص."),
      section("سجل الاستهلاك الفعلي", "اطرح المادة الجافة المتبقية من المادة الجافة المقدمة. اقسم تكلفة العلف اليومية على وزن حليب المجموعة نفسها. إذا بلغت التكلفة 12,000 روبية والإنتاج 100 كغ فتكلفة العلف 120 روبية لكل كيلوغرام حليب.")
    ],
    conclusion: pick("اگلی بار سائلج خریدتے وقت پہلے خشک مادے کی رپورٹ مانگیں۔ پھر فی کلو خشک مادے کی قیمت اور چارے کا معیار ساتھ دیکھیں۔ راشن بدلنے کے بعد دودھ، چکنائی اور فی کلو دودھ کی خوراکی لاگت کا پچھلے ریکارڈ سے موازنہ کریں۔", "Ask for a dry matter analysis before buying silage. Compare quality and cost, then track milk yield, fat and feed cost per kg of milk.", "اطلب تحليل المادة الجافة قبل الشراء. قارن الجودة والتكلفة ثم تابع الإنتاج ودهن الحليب وتكلفة العلف لكل كيلوغرام حليب."),
    guide: { tool: "feed-balancing", sources: [
      { name: pick("مکئی کا سائلج اور دودھ", "Maize silage and milk", "سيلاج الذرة والحليب") + " · 2026", url: "https://pubmed.ncbi.nlm.nih.gov/41636878/" },
      { name: pick("نیلی راوی اور بھوسے کا ریشہ", "Straw breakdown in Nili-Ravi bulls", "تحلل التبن في جاموس نيلي رافي") + " · 2026", url: "https://rootspress.org/journals/agrivet/article/view/2034" },
      { name: pick("بھینس کی غذائی ضروریات", "Buffalo nutrition review", "احتياجات الجاموس الغذائية") + " · 2026", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13545050/" },
      { name: pick("گائے اور بھینس کی بڑھوتری", "Growth in cattle and buffaloes", "نمو الأبقار والجاموس") + " · 2026", url: "https://epubs.icar.org.in/index.php/IJAnS/article/view/177751" },
      { name: pick("بھینسوں میں ٹریٹڈ بھوسے کا تجربہ", "Treated straw trial", "تجربة التبن المعالج") + " · 2014", url: "https://www.rmaj.in/rma/article/download/394/365" },
    ] },
  };
}

export const BLOG_POSTS = [dairyFeeding("ur"), ...researchPosts("ur"), ...originalPosts.map((p) => ({ ...p, ...(URDU_META[p.slug] ?? {}) }))];
const englishPosts = [dairyFeeding("en"), ...researchPosts("en"), ...originalPosts];

const arabicPosts: BlogPost[] = [dairyFeeding("ar"), ...researchPosts("ar"), ...[
  ["تكلفة الأعلاف وسعر الحليب في كراتشي","راقب ما تنفقه على القطيع وما تتقاضاه فعلياً عن كل حلبة.",
   "تكلفة الرأس","اضرب كمية كل مكوّن في سعر وحدته. اجمع التكاليف ثم اقسمها على عدد الحيوانات التي تناولت العليقة. أضف تكلفة النقل والهدر مرة واحدة.",
   "إيراد الحلبتين","احسب إيراد الصباح والمساء كلّاً بسعره، ثم اطرح تكلفة الأعلاف. المبلغ المتبقي يسبق خصم الأجور والإيجار وبقية النفقات.",
   "مراجعة العليقة","عند مقارنة أكياس العلف بوزن 40 كغ، راجع تركيب العليقة وتكلفتها لكل كيلوغرام. تابع نظافة الأرضية وحالة فرش الأبقار وسجّل أي تغير في الإنتاج.",
   "قارن الهامش على مدار أسبوع لتفصل أثر تغيّر سعر السوق عن أثر تغيّر الإنتاج.","tools"],
  ["أسعار الحليب الصباحية والمسائية في كراتشي","كيف تعرف إن كان سعر المشتري يغطي تكلفة الحليب في مزرعتك؟",
   "سعر السوق","راجع تاريخ النشرة ووقت الحلبة ووحدة البيع. دوّن السعر المتفق عليه مع المشتري بعد الخصومات، فقد يختلف عن السعر المعلن.",
   "تكلفة الوحدة","اجمع تكلفة العلف والعمالة والإيجار والعلاج والكهرباء للفترة نفسها واقسمها على كمية الحليب المبيعة. وحّد وحدات الوزن أو الحجم قبل المقارنة.",
   "حساب الهامش","إذا بعت 100 لتراً بسعر 200 روبية للتر وبلغت تكلفته 180 روبية، فالهامش 2000 روبية. هذا مثال حسابي فقط.",
   "طابق سجل الحلب مع فاتورة المشتري قبل تغيير ميزانية العلف.","farm-cost"],
  ["تجهيز الأضحية للعيد وحساب تكلفة التغذية","ابدأ بالوزن الحالي والوزن المستهدف وعدد الأيام المتبقية.",
   "الزيادة اليومية","اقسم فرق الوزن على عدد الأيام. إذا كان الفرق 30 كغ والمدة 60 يوماً فالهدف الحسابي 0.5 كغ يومياً، وقد يختلف النمو الفعلي.",
   "مكونات العليقة","ميّز بين وزن العلف الطازج ووزن المادة الجافة. أدخل نسب الرطوبة والقيم الغذائية المتاحة لكل مكوّن، وراجع ملاءمة الخطة مع المختص.",
   "تكلفة الفترة","اضرب الكمية اليومية لكل علف بسعر الكيلوغرام ثم بعدد الأيام. أضف سعر شراء الحيوان وتكاليف الرعاية والنقل.",
   "زِن الحيوان بانتظام في ظروف متشابهة وعدّل تقدير التكلفة حسب النمو الفعلي.","qurbani-feed"],
  ["تربية العجول من الرضاعة إلى الفطام","سجّل استهلاك كل عجل من الحليب والعلف البادئ لتقييم استعداده للفطام.",
   "الحليب","سجّل عمر العجل ووزنه وكمية الحليب التي يشربها فعلياً يومياً. احسب تكلفة الحليب على أساس الكمية المستهلكة وسعر الوحدة.",
   "البادئ والماء","وفّر ماءً نظيفاً وعلفاً بادئاً طازجاً وقِس المتبقي يومياً. راجع نتائج تحليل البروتين والطاقة والألياف عند المقارنة بين الأعلاف.",
   "الاستعداد للفطام","راقب ثبات استهلاك البادئ وحالة العجل ونموه مع الطبيب البيطري. لا تعتمد على العمر وحده لتحديد موعد خفض الحليب تدريجياً.",
   "استخدم سجل كل عجل لمتابعة استهلاكه وتكاليفه خلال الانتقال إلى العلف الصلب.","calf-starter"]
].map(([title,intro,h1,p1,h2,p2,h3,p3,conclusion,tool],i)=>({
  ...originalPosts[i],title,intro,description:intro,conclusion,
  sections:[{heading:h1,paragraphs:[{text:p1}]},{heading:h2,paragraphs:[{text:p2}]},{heading:h3,paragraphs:[{text:p3,link:{label:" افتح الحاسبة",href:"/ar/"+tool}}]}]
}))];

export function blogPosts(lang: PublicLang) {
  return lang === "ar" ? arabicPosts : lang === "ur" ? BLOG_POSTS : englishPosts;
}

export function getBlogPost(slug: string, lang: PublicLang = "ur") {
  return blogPosts(lang).find((p) => p.slug === slug);
}
