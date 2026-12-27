import Link from "next/link";
import { BUSINESS, DICT, whatsappLink, type PublicLang } from "@/lib/site";
import { getSettings } from "@/lib/catalog";
import { ADDRESS, GOOGLE_MAPS } from "@/lib/business";
import { TOOLS_TEXT } from "@/lib/tools-text";
import { FARM_TEXT } from "@/lib/farm-cost-text";
import { HOME_TEXT } from "@/lib/home-text";
import { PhoneIcon, WhatsAppIcon } from "./Icons";
import { Logo } from "./Logo";
import { LanguageMenu } from "./LanguageMenu";
import { MenuButton } from "./MenuButton";
import { NavDropdown } from "./NavDropdown";
import { InstallApp } from "./InstallApp";

// Slim header: logo, language, and either the links (wide screens) or a menu
// button (phones).
export async function SiteHeader({ lang, path = "" }: { lang: PublicLang; path?: string }) {
  const t = DICT[lang];
  const s = await getSettings();
  const wa = whatsappLink(undefined, s.whatsapp);
  const h = HOME_TEXT[lang];
  const links = [
    { href: `/${lang}`, label: h.menu.home },
    { href: `/${lang}#products`, label: t.nav.products },
    { href: `/${lang}/shop`, label: lang === "ar" ? "المتجر" : lang === "ur" ? "دکان" : "Shop" },
    { href: `/${lang}/order`, label: h.menu.order },
    { href: `/${lang}/rates`, label: t.nav.rates },
    { href: `/${lang}/livestock-calculators`, label: lang === "ar" ? "11 حاسبة للماشية" : lang==="ur"?"بڑے جانوروں کے 11 کیلکولیٹر":"11 cattle calculators" },
    { href: `/${lang}/tools`, label: TOOLS_TEXT[lang].nav },
    { href: `/${lang}/feed-balancing`, label: TOOLS_TEXT[lang].balance.title },
    { href: `/${lang}/hf-feed-balancing`, label: TOOLS_TEXT[lang].balance.hfTitle },
    { href: `/${lang}/calf-starter`, label: lang === "ar" ? "بادئ العجول" : lang === "ur" ? "بچھڑے کا سٹارٹر" : "Calf starter" },
    { href: `/${lang}/goat-kids`, label: lang === "ar" ? "الجداء" : lang === "ur" ? "بکری کے بچے" : "Goat kids" },
    { href: `/${lang}/goat-feed`, label: lang === "ar" ? "علف الماعز" : lang === "ur" ? "بکرے اور بکریاں" : "Goat feed" },
    { href: `/${lang}/qurbani-feed`, label: lang === "ar" ? "الأضاحي" : lang === "ur" ? "قربانی کا جانور" : "Qurbani animal" },
    { href: `/${lang}/farm-cost`, label: FARM_TEXT[lang].title },
    { href: `/${lang}/bill`, label: TOOLS_TEXT[lang].bill.title },
    { href: `/${lang}/lab-report`, label: lang === "ar" ? "تقرير المختبر" : lang === "ur" ? "لیب رپورٹ" : "Lab report" },
    { href: `/${lang}/feed-journey`, label: lang === "ar" ? "رحلة العلف" : lang === "ur" ? "فیڈ کا سفر" : "Feed journey" },
    { href: `/${lang}/blog`, label: lang === "ar" ? "المقالات" : lang === "ur" ? "بلاگ" : "Blog" },
    { href: `/${lang}/bhains-colony`, label: lang === "ar" ? "بهينس كولوني" : lang === "ur" ? "بھینس کالونی" : "Bhains Colony" },
    { href: `/${lang}#contact`, label: t.nav.contact },
  ];
  // Desktop: a short row (direct links + Tools ▾ / More ▾) so the header never
  // grows wider than the screen. The phone menu keeps the full list above.
  const L = (href: string) => links.find((l) => l.href === `/${lang}${href}`)!;
  const direct = [L("/shop"), L("/rates"), L("/order"), L("/feed-balancing"), L("/farm-cost")];
  const directEnd = [L("/bhains-colony")];
  const toolsMenu = [L("/livestock-calculators"), L("/feed-balancing"), L("/hf-feed-balancing"), L("/calf-starter"), L("/qurbani-feed"), L("/goat-kids"), L("/goat-feed"), L("/farm-cost"), L("/bill"), { href: `/${lang}/tools`, label: lang === "ar" ? "كل الأدوات" : lang === "ur" ? "تمام ٹولز" : "All tools" }];
  const moreMenu = [L("#products"), L("/feed-journey"), L("/lab-report"), L("/blog"), L("#contact")];
  const navLink = "whitespace-nowrap rounded-full px-2.5 py-1.5 font-semibold text-cc-green transition-colors hover:bg-cc-mint 2xl:px-3.5";
  return (
    <header className="no-print sticky top-0 z-30 bg-cc-cream/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6 md:h-[4.5rem] xl:max-w-7xl 2xl:max-w-[96rem]">
        <Link href={`/${lang}`} className="shrink-0 rounded-lg" aria-label={BUSINESS.name}>
          <Logo priority className="h-10 max-[359px]:h-8 md:h-11" />
        </Link>

        <nav className="ms-auto hidden min-w-0 items-center gap-0.5 rounded-full bg-white/70 p-1 text-[14px] xl:flex 2xl:gap-1 2xl:text-[15px]">
          {direct.map((l) => (
            <Link key={l.href} href={l.href} className={navLink}>
              {l.label}
            </Link>
          ))}
          <NavDropdown label={TOOLS_TEXT[lang].nav} links={toolsMenu} />
          {directEnd.map((l) => (
            <Link key={l.href} href={l.href} className={navLink}>
              {l.label}
            </Link>
          ))}
          <NavDropdown label={lang === "ar" ? "المزيد" : lang === "ur" ? "مزید" : "More"} links={moreMenu} />
        </nav>

        <LanguageMenu lang={lang} path={path} />
        <InstallApp
          lang={lang}
          className="no-print flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-cc-green px-3 text-sm font-semibold text-white hover:bg-cc-green-2"
          labelClassName="sr-only sm:not-sr-only xl:sr-only 2xl:not-sr-only"
        />
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.whatsappCta}
          className="hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-cc-green px-4 text-sm font-bold text-white hover:bg-cc-green-2 md:flex xl:px-2.5 2xl:px-4"
        >
          <WhatsAppIcon className="size-5" />
          {/* Icon only on laptop widths, where the menu row needs the room. */}
          <span className="xl:sr-only 2xl:not-sr-only">{t.whatsappCta}</span>
        </a>
        <MenuButton
          links={links}
          openLabel={h.menu.open}
          closeLabel={h.menu.close}
          whatsapp={{ href: wa, label: t.whatsappCta }}
        />
      </div>
    </header>
  );
}

// About us + location (address and map link: src/lib/business.ts).
// Rating is as seen on Google in Dec 2026.
const ABOUT = {
  ur: {
    title: "ہمارے بارے میں",
    text: "ایس اے ڈیریز اینڈ فیڈز کراچی کے ڈیری فارمنگ کے مرکز، بھینس کالونی (کیٹل کالونی)، بن قاسم ٹاؤن میں ڈیری فیڈ تیار کرتے ہیں۔ ہماری 40 کلو ایس اے ڈیری فیڈ گائے اور بھینس کا دودھ بڑھانے کے لیے، فیٹی فیٹ وزن بڑھانے کے لیے، اور ربڑ کاؤ میٹ باڑے کے فرش پر جانوروں کے آرام کے لیے ہیں۔ ہم کراچی بھر کے باڑوں تک فیڈ پہنچاتے ہیں۔ ریٹ، آرڈر اور مشورہ بس ایک واٹس ایپ یا کال کی دوری پر ہے۔",
    address: ADDRESS.ur,
    location: "پتہ",
    directions: "گوگل میپس پر راستہ دیکھیں",
    reviews: "گوگل ریٹنگ",
    reviewsText: "4.9 ★ · 77 ریویوز",
    readReviews: "ریویوز پڑھیں",
  },
  ar: {
    title: "من نحن",
    text: "تصنع إس إيه للألبان والأعلاف علف الماشية في بهينس كولوني بمنطقة بن قاسم، قلب مزارع الألبان في كراتشي. نقدم علف إس إيه للأبقار والجاموس الحلوب في أكياس 40 كجم، وعلف فيتي فات للتسمين وحصائر مطاطية لراحة الأبقار. نوصّل إلى مزارع كراتشي ونستقبل طلباتكم واستفساراتكم عبر الهاتف وواتساب.",
    address: ADDRESS.ar,
    location: "الموقع",
    directions: "الاتجاهات على خرائط Google",
    reviews: "تقييم Google",
    reviewsText: "4.9 ★ · 77 مراجعة",
    readReviews: "قراءة المراجعات",
  },
  en: {
    title: "About us",
    text: "S.A Dairies & Feeds makes dairy feed in Bhains Colony (Cattle Colony), Bin Qasim Town, the heart of Karachi's dairy farming. Our 40 kg SA Dairy Feed is made to raise milk yield in cows and buffaloes, Fatty Fat builds weight, and our rubber Cow Mats keep animals comfortable on the barn floor. We deliver to dairy barras across Karachi, and rates, orders and advice are one WhatsApp or call away.",
    address: ADDRESS.en,
    location: "Location",
    directions: "Get directions on Google Maps",
    reviews: "Google rating",
    reviewsText: "4.9 ★ · 77 reviews",
    readReviews: "Read reviews",
  },
};

export async function SiteFooter({ lang }: { lang: PublicLang }) {
  const t = DICT[lang];
  const a = ABOUT[lang];
  const s = await getSettings();
  // An address saved in Admin → Settings wins over the built-in one.
  const address = s.address[lang] || a.address;
  const hours = s.hours[lang];
  return (
    <footer id="contact" className="scroll-mt-24 bg-ink text-white">
      <div className="wall-stripe" aria-hidden />
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t.contact.title}</h2>
          <p className="mt-3 max-w-[48ch] text-white/75">{t.contact.lead}</p>
          <h3 className="mt-8 text-lg font-bold text-orange-hi">{a.title}</h3>
          <p className="mt-2 max-w-[60ch] leading-relaxed text-white/75 [html[lang=ur]_&]:leading-[2.1]">{a.text}</p>
          <div className="no-print mt-8 flex flex-wrap gap-3">
            <a
              href={whatsappLink(undefined, s.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-14 items-center gap-2 rounded-xl bg-green px-6 text-lg font-bold text-white hover:bg-green-deep"
            >
              <WhatsAppIcon className="size-6" />
              {t.whatsappCta}
            </a>
            <a
              href={`tel:${s.phoneTel}`}
              className="flex h-14 items-center gap-2 rounded-xl border-[1.5px] border-white/30 px-6 text-lg font-bold text-white hover:border-orange hover:text-orange-hi"
            >
              <PhoneIcon className="size-5" />
              {t.hero.call}
            </a>
            <InstallApp
              lang={lang}
              className="flex h-14 items-center gap-2 rounded-xl border-[1.5px] border-white/30 px-6 text-lg font-bold text-white hover:border-orange hover:text-orange-hi"
            />
          </div>
        </div>
        <dl className="grid content-start gap-6 md:border-s md:border-white/10 md:ps-10">
          <div>
            <dt className="text-sm text-white/60">{t.contact.phone}</dt>
            <dd className="latin mt-1 text-2xl font-extrabold">
              <a href={`tel:${s.phoneTel}`} className="hover:text-orange-hi">
                {s.phoneDisplay}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-white/60">{a.location}</dt>
            <dd className="mt-1 whitespace-pre-line text-lg font-semibold">{address}</dd>
            <dd className="no-print mt-2">
              <a href={GOOGLE_MAPS} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-orange-hi underline underline-offset-4 hover:text-white">
                {a.directions}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-sm text-white/60">{a.reviews}</dt>
            <dd className="latin mt-1 text-lg font-extrabold">
              {a.reviewsText}{" "}
              <a href={GOOGLE_MAPS} target="_blank" rel="noopener noreferrer" className="ms-2 text-sm font-semibold text-orange-hi underline underline-offset-4 hover:text-white [html[lang=ur]_&]:font-[family-name:var(--font-urdu)]">
                {a.readReviews}
              </a>
            </dd>
          </div>
          {hours && (
            <div>
              <dt className="text-sm text-white/60">{lang === "ar" ? "ساعات العمل" : lang === "ur" ? "اوقات" : "Opening hours"}</dt>
              <dd className="mt-1 whitespace-pre-line text-lg font-semibold">{hours}</dd>
            </div>
          )}
        </dl>
      </div>
      <p
        aria-hidden
        dir="ltr"
        className="outline-type latin select-none overflow-hidden whitespace-nowrap px-4 text-center text-[19vw] font-black leading-[0.85] tracking-[-0.06em] lg:text-[15rem]"
      >
        SA Dairies
      </p>
      <div className="border-t border-white/10">
        {/* Phones: extra room at the bottom (dark, inside the footer) so the floating
            WhatsApp button never sits on the last line. */}
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 pb-24 pt-6 sm:px-6 lg:pb-6">
          <Logo full dark className="h-14" />
          <p className="latin text-sm text-white/55">
            © {new Date().getFullYear()} {BUSINESS.name} ·{" "}
            <span className="font-[family-name:var(--font-urdu)]">{t.footer.rights}</span>
            {" · "}
            <Link href={`/${lang}/terms`} className="[html[lang=ur]_&]:font-[family-name:var(--font-urdu)] underline underline-offset-4 hover:text-orange-hi">
              {lang === "ar" ? "الشروط والأحكام" : lang === "ur" ? "شرائط و ضوابط" : "Terms & conditions"}
            </Link>
            {" · "}
            <a
              href="https://abtrader.pk"
              target="_blank"
              rel="noopener noreferrer"
              className="[html[lang=ur]_&]:font-[family-name:var(--font-urdu)] underline underline-offset-4 hover:text-orange-hi"
            >
              {lang === "ar" ? "خامات الأعلاف: AB Trader" : lang === "ur" ? "خام مال ریٹ: abtrader.pk" : "Raw materials: abtrader.pk"}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
