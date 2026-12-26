export const hub = "/livestock-calculators";
export const directory = [
  ["qurbani-feed","قربانی کے جانور","Qurbani cattle","عید تک وزن، ونڈا اور چارہ","Weight, concentrate and fodder to Eid","qurbani-feed"],
  ["brahman","برہمن اور برہمن کراس","Brahman & crosses","روزانہ بڑھوتری اور فی کلو خرچ","Daily gain and feed cost per kg","qurbani-feed"],
  ["desi","ساہیوال، سبی اور دیسی بیل","Desi bulls","سبی بھاگناڑی، چولستانی اور مقامی نسلیں","Sahiwal, Sibi Bhagnari and Cholistani","qurbani-feed"],
  ["heifer","ہیفر اور بچھڑی","Heifers","بالغ وزن کا تناسب اور ہدف","Mature size and growth checkpoints","farm-cost"],
  ["calf-starter","کاف سٹارٹر","Calf starter","بچھڑے اور کٹے کا دودھ اور سٹارٹر","Milk and starter for young calves","calf-starter"],
  ["calf-grower","کاف گروور","Calf grower","دودھ چھڑانے کے بعد خوراک اور وزن","Growth after weaning","calf-starter"],
  ["dairy-cow","دودھ والی گائے","Dairy cows","دودھ، فیٹ اور روزانہ راشن","Milk, fat and daily ration","feed-balancing"],
  ["buffalo","دودھ والی بھینس","Dairy buffaloes","نیلی راوی اور کنڈی کا خشک مادہ","Nili-Ravi and Kundi intake","feed-balancing"],
  ["hf-jersey","ایچ ایف اور جرسی","Holstein & Jersey","دورِ شیر، پروٹین اور جسمانی حالت","Lactation, protein and body condition","hf-feed-balancing"],
  ["dry-pregnant","خشک اور حاملہ جانور","Dry & pregnant stock","بچہ دینے تک خوراک اور بجٹ","Feed and budget up to calving","farm-cost"],
  ["feed-mill","فیڈ مل اور ونڈا فارمولیشن","Feed mill & wanda","مکسچر، فی بوری خرچ اور فروخت","Blend, cost per bag and selling price","feed-balancing"],
] as const;

export type Kind = (typeof directory)[number][0];
export const isNew = (id: Kind) => id !== "calf-starter" && id !== "qurbani-feed";
export const route = (id: Kind) => (isNew(id) ? hub : "") + "/" + id;
