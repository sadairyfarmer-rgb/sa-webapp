import type { PublicLang } from "./site";

// Where the business is, from the Google Maps listing "S.A Dairies & Feed's"
// (Feed manufacturer, Bhains Colony / Cattle Colony, Bin Qasim Town) and the
// address printed on the 40 kg bag. Used by the footer, the structured data
// for Google and the Bhains Colony page, so all three say the same thing.
// An address saved in Admin → Settings still wins where it is shown.
export const GOOGLE_MAPS = "https://maps.google.com/?cid=6220242626501124285";
export const GOOGLE_NAME = "S.A Dairies & Feed's";

export const ADDRESS: Record<PublicLang, string> = {
  ur: "پلاٹ 125، روڈ 7، بھینس کالونی (کیٹل کالونی)، بن قاسم ٹاؤن، کراچی",
  ar: "قطعة 125، طريق 7، بهينس كولوني (كاتل كولوني)، بلدة بن قاسم، كراتشي",
  en: "Plot 125, Road 7, Bhains Colony (Cattle Colony), Bin Qasim Town, Karachi",
};

/** The same address split up the way schema.org PostalAddress wants it. */
export const POSTAL_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "Plot 125, Road 7, Bhains Colony (Cattle Colony), Bin Qasim Town",
  addressLocality: "Karachi",
  addressRegion: "Sindh",
  addressCountry: "PK",
} as const;

/** Local names people search with, in both languages. */
export const LOCAL_NAMES = {
  ur: ["بھینس کالونی", "کیٹل کالونی", "بن قاسم ٹاؤن", "کراچی"],
  ar: ["بهينس كولوني", "كاتل كولوني", "بلدة بن قاسم", "كراتشي"],
  en: ["Bhains Colony", "Cattle Colony", "Bin Qasim Town", "Karachi"],
} as const;
