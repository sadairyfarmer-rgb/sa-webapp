import type { Lang } from "./site";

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
  publishedAt: string;
  readingTime: Record<Lang, string>;
  title: string;
  subtitle: Record<Lang, string>;
  description: string;
  intro: string;
  sections: BlogSection[];
  conclusion: string;
};

export const BLOG_TEXT: Record<
  Lang,
  { title: string; lead: string; back: string; readMore: string; ctaTitle: string; ctaLead: string; ctaTools: string; ctaFarmCost: string }
> = {
  ur: {
    title: "بلاگ اور رہنمائی",
    lead: "کراچی کے ڈیری فارمرز کے لیے خوراک، منڈی ریٹ اور منافع بڑھانے کے عملی مشورے۔",
    back: "تمام بلاگ دیکھیں",
    readMore: "مکمل پڑھیں",
    ctaTitle: "اپنے فارم کا حساب خود لگائیں",
    ctaLead: "ایس اے ڈیریز کے مفت ٹولز سے فیڈ بیلنسنگ، کاؤ میٹ اور باڑے کا روزانہ خرچ چیک کریں۔",
    ctaTools: "فیڈ بیلنسنگ اور ٹولز",
    ctaFarmCost: "باڑے کا حساب",
  },
  en: {
    title: "Dairy Farming Blog",
    lead: "Practical guides for Karachi dairy farmers on feed costs, daily milk mandi rates, and farm profit.",
    back: "All articles",
    readMore: "Read guide",
    ctaTitle: "Calculate Your Farm Numbers",
    ctaLead: "Use SA Dairies & Feeds free tools to balance rations, check cow mat ROI, and track daily farm cost.",
    ctaTools: "Open Feed Tools",
    ctaFarmCost: "Open Farm Cost",
  },
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: "track-feed-costs-with-daily-milk-mandi-rates",
    publishedAt: "2026-12-21",
    readingTime: { ur: "4 منٹ", en: "4 min read" },
    title: "How Karachi Dairy Farmers Can Track Feed Costs Alongside Daily Milk Mandi Rates",
    subtitle: {
      ur: "انگلش اور رومن اردو میں ڈیری فارمرز کے لیے مکمل عملی گائیڈ",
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
];

export function getBlogPost(slug: string) {
  return BLOG_POSTS.find((p) => p.slug === slug);
}
