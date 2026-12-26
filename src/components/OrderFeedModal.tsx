'use client';

import { useState, type FormEvent } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { KARACHI_BARRA_ZONES, Language } from '../scene/journeyLogic';
import { PRODUCTS, formatRs, whatsappLink } from '@/lib/site';
import { useCatalog, useSettings } from './CatalogProvider';

// Order popup of the 3D feed journey (from Google AI Studio), connected to the
// site's own checkout: today's bag products and rates come from /admin, and
// "Send order" opens WhatsApp to the business number (Settings tab), just like
// the order slip. Nothing is stored and no payment is taken on the website.

export interface OrderFeedModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

export function OrderFeedModal({ open, language, onClose }: OrderFeedModalProps) {
  const { products } = useCatalog();
  const settings = useSettings();
  const bagProducts = products.filter((p) => p.kind === 'bag');
  const feeds = bagProducts.length ? bagProducts : PRODUCTS.filter((p) => p.kind === 'bag');

  const [productId, setProductId] = useState(feeds[0]?.id ?? '');
  const [zoneId, setZoneId] = useState(KARACHI_BARRA_ZONES[0].id);
  const [bagsInput, setBagsInput] = useState('40');
  const [barraName, setBarraName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [sentLink, setSentLink] = useState<string | null>(null);

  if (!open) return null;

  const isUr = language === 'ur';
  const product = feeds.find((p) => p.id === productId) ?? feeds[0];
  const zone = KARACHI_BARRA_ZONES.find((z) => z.id === zoneId) ?? KARACHI_BARRA_ZONES[0];
  const parsedBags = parseInt(bagsInput, 10);
  const validBags = Number.isFinite(parsedBags) && parsedBags >= 1 && parsedBags <= 1000;
  const bags = validBags ? parsedBags : 0;
  const kgPerBag = product?.kg ?? 40;
  const totalKg = bags * kgPerBag;
  const feedTotal = product ? bags * product.price : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!barraName.trim()) {
      setErrorMsg(language === "ar" ? "أدخل اسم المزرعة." : isUr ? 'براہ کرم اپنے باڑے کا نام درج کریں۔' : 'Please enter your dairy barra name.');
      return;
    }
    if (!/^03\d{2}-?\d{7}$/.test(phoneInput.trim())) {
      setErrorMsg(
        language === "ar" ? "أدخل رقم هاتف باكستانيًا صحيحًا مثل 0321-3751175." : isUr
          ? 'براہ کرم درست پاکستانی موبائل نمبر درج کریں (مثلاً 0321-3751175)۔'
          : 'Enter a valid Pakistan mobile number (e.g. 0321-3751175).'
      );
      return;
    }
    if (!validBags || !product) {
      setErrorMsg(language === "ar" ? "اختر بين 1 و1000 كيس." : isUr ? 'بوریوں کی تعداد 1 سے 1000 کے درمیان ہونی چاہیے۔' : 'Bag count must be between 1 and 1,000.');
      return;
    }

    setErrorMsg('');
    const lang = language;
    const message = [
      language === "ar" ? "السلام عليكم، أود طلب" : isUr ? 'السلام علیکم، مجھے یہ فیڈ چاہیے:' : 'Hello, I would like to order:',
      `• ${product.name[lang]} × ${bags} ${product.unit[lang]} (${formatRs(product.price)} / ${product.unit[lang]})`,
      `${language === "ar" ? "الوزن الإجمالي" : isUr ? 'کل وزن' : 'Total weight'}: ${totalKg.toLocaleString('en-PK')} kg`,
      `${language === "ar" ? "قيمة العلف" : isUr ? 'فیڈ کی رقم' : 'Feed amount'}: ${formatRs(feedTotal)}`,
      `${language === "ar" ? "الحظيرة" : isUr ? 'باڑہ' : 'Barra'}: ${barraName.trim()}`,
      `${language === "ar" ? "المنطقة" : isUr ? 'علاقہ' : 'Area'}: ${isUr ? zone.nameUr : zone.nameEn}`,
      `${language === "ar" ? "الجوال" : isUr ? 'موبائل' : 'Mobile'}: ${phoneInput.trim()}`,
      language === "ar" ? "يرجى تأكيد سعر اليوم ووقت التوصيل." : isUr ? 'براہ کرم آج کا ریٹ اور ترسیل کا وقت بتائیں۔' : "Please confirm today's rate and delivery time.",
    ].join('\n');
    const link = whatsappLink(message, settings.whatsapp);
    window.open(link, '_blank', 'noopener,noreferrer');
    setSentLink(link);
  };

  const resetAndClose = () => {
    setSentLink(null);
    setErrorMsg('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
    >
      <div
        dir={language !== 'en' ? 'rtl' : 'ltr'}
        className="w-full max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-xl bg-[#faf8f5] border border-[#ddd6c8] text-[#1c1917] shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5dfd3] bg-white">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/aistudio/image_d0d1b40c.png"
              alt="SA Dairies & Feeds"
              className="h-9 w-auto object-contain shrink-0"
            />
            <div>
              <h2
                id="order-modal-title"
                className={`text-base sm:text-lg font-bold text-[#1c1917] ${isUr ? 'font-urdu' : 'font-display'}`}
              >
                {language === "ar" ? "اطلب العلف عبر واتساب" : isUr ? 'فیڈ آرڈر (واٹس ایپ پر)' : 'Order feed on WhatsApp'}
              </h2>
              <p className="text-xs text-[#57534e] mt-0.5">
                {language === "ar" ? `قطعة 125، طريق 7، بهينس كولوني، كراتشي · ${settings.phoneDisplay}` : isUr
                  ? `پلاٹ 125، روڈ 7، بھینس کالونی کراچی · ${settings.phoneDisplay}`
                  : `Plot 125, Road 7, Bhains Colony, Karachi · ${settings.phoneDisplay}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            aria-label={language === "ar" ? "إغلاق" : isUr ? 'بند کریں' : 'Close order dialog'}
            className="w-9 h-9 rounded-lg bg-[#ede8de] hover:bg-[#e2dbd0] flex items-center justify-center text-[#1c1917] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {sentLink ? (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#134e31] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-[#1c1917]">
                  {language === "ar" ? "طلبك جاهز في واتساب" : isUr ? 'آرڈر واٹس ایپ پر تیار ہے' : 'Your order is ready in WhatsApp'}
                </h3>
                <p className="text-sm text-[#57534e] mt-1">
                  {language === "ar" ? "اضغط إرسال في واتساب لنؤكد السعر والتوصيل." : isUr
                    ? 'واٹس ایپ میں پیغام بھیج دیں۔ ہم آج کا ریٹ اور ترسیل کا وقت وہیں بتائیں گے۔'
                    : "Press send in WhatsApp. We confirm today's rate and delivery time there."}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 pt-1">
              <a
                href={sentLink}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[#ede8de] hover:bg-[#e2dbd0] text-[#1c1917] text-sm font-semibold flex items-center"
              >
                {language === "ar" ? "فتح واتساب مجددًا" : isUr ? 'واٹس ایپ دوبارہ کھولیں' : 'Open WhatsApp again'}
              </a>
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[#134e31] hover:bg-[#19643f] text-white text-sm font-semibold cursor-pointer"
              >
                {language === "ar" ? "عودة إلى الرحلة" : isUr ? 'واپس منظر پر جائیں' : 'Return to 3D Journey'}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            <div className="flex items-center gap-4 rounded-lg bg-white border border-[#e5dfd3] p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={product?.photo || '/assets/aistudio/image_c9a6c5af.png'}
                alt={product ? product.name[language] : 'SA Dairy Feed'}
                className="h-20 w-auto object-contain shrink-0"
              />
              <div className="min-w-0 text-xs sm:text-sm">
                <div className="font-bold text-[#134e31]">{product ? product.name[language] : ''}</div>
                <p className="text-[#57534e] mt-0.5 leading-snug">
                  {isUr
                    ? 'ایس اے ڈیریز اینڈ فیڈز · پلاٹ نمبر 125، روڈ نمبر 7، بھینس کالونی کراچی'
                    : `SA Dairies & Feeds · Plot 125, Road 7, Bhains Colony Karachi · Call ${settings.phoneDisplay}`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="barra-name" className="block text-xs font-medium text-[#44403c] mb-1">
                  {language === "ar" ? "اسم الحظيرة أو المزرعة" : isUr ? 'باڑہ / فارم کا نام' : 'Barra / Dairy Farm Name'}
                </label>
                <input
                  id="barra-name"
                  type="text"
                  placeholder={language === "ar" ? "مثل مزرعة المدينة" : isUr ? 'مثلاً الحبیب ڈیری باڑہ' : 'e.g. Al-Madina Dairy Barra'}
                  value={barraName}
                  onChange={(e) => setBarraName(e.target.value)}
                  className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#d6cfc2] text-sm text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#134e31]"
                />
              </div>

              <div>
                <label htmlFor="barra-phone" className="block text-xs font-medium text-[#44403c] mb-1">
                  {language === "ar" ? "رقم الهاتف أو واتساب" : isUr ? 'موبائل / واٹس ایپ نمبر' : 'Mobile / WhatsApp Number'}
                </label>
                <input
                  id="barra-phone"
                  type="tel"
                  placeholder="03XX-XXXXXXX"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#d6cfc2] text-sm text-[#1c1917] placeholder:text-[#a8a29e] focus:outline-none focus:border-[#134e31] tabular-nums"
                />
              </div>
            </div>

            <div>
              <label htmlFor="feed-grade" className="block text-xs font-medium text-[#44403c] mb-1">
                {language === "ar" ? "العلف" : isUr ? 'فیڈ' : 'Feed'}
              </label>
              <select
                id="feed-grade"
                value={product?.id ?? ''}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#d6cfc2] text-sm text-[#1c1917] focus:outline-none focus:border-[#134e31]"
              >
                {feeds.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name[language]} — {formatRs(p.price)} / {p.unit[language]}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="barra-zone" className="block text-xs font-medium text-[#44403c] mb-1">
                  {language === "ar" ? "منطقة كراتشي" : isUr ? 'کراچی علاقہ' : 'Karachi area'}
                </label>
                <select
                  id="barra-zone"
                  value={zoneId}
                  onChange={(e) => setZoneId(e.target.value)}
                  className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#d6cfc2] text-sm text-[#1c1917] focus:outline-none focus:border-[#134e31]"
                >
                  {KARACHI_BARRA_ZONES.map((z) => (
                    <option key={z.id} value={z.id}>
                      {isUr ? z.nameUr : z.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="bag-qty" className="block text-xs font-medium text-[#44403c] mb-1">
                  {language === "ar" ? "عدد الأكياس" : isUr ? 'بوریوں کی تعداد' : 'Number of bags'}
                </label>
                <input
                  id="bag-qty"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000}
                  value={bagsInput}
                  onChange={(e) => setBagsInput(e.target.value)}
                  className="w-full px-3 py-2 min-h-[40px] rounded-lg bg-white border border-[#d6cfc2] text-sm text-[#1c1917] tabular-nums focus:outline-none focus:border-[#134e31]"
                />
              </div>
            </div>

            <div className="rounded-lg bg-white border border-[#e5dfd3] p-3.5 text-xs sm:text-sm space-y-1.5 tabular-nums">
              <div className="flex justify-between text-[#57534e]">
                <span>{language === "ar" ? "وزن العلف الإجمالي" : isUr ? 'کل وزن' : 'Total feed weight'}</span>
                <span>{totalKg.toLocaleString('en-PK')} kg</span>
              </div>
              <div className="flex justify-between text-[#1c1917] font-bold pt-1.5 border-t border-[#e5dfd3]">
                <span>{language === "ar" ? "قيمة العلف بسعر اليوم" : isUr ? 'فیڈ کی رقم (آج کا ریٹ)' : "Feed amount (today's rate)"}</span>
                <span className="text-[#134e31]">{formatRs(feedTotal)}</span>
              </div>
              <p className="text-[11px] text-[#78716c]">
                {language === "ar" ? "نؤكد رسوم التوصيل والموعد عبر واتساب. لا يتم الدفع على الموقع." : isUr
                  ? 'ترسیل کا خرچ اور وقت واٹس ایپ پر بتایا جائے گا۔ ویب سائٹ پر کوئی ادائیگی نہیں۔'
                  : 'Delivery charge and time are confirmed on WhatsApp. No payment is taken on the website.'}
              </p>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-medium text-red-700">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2 min-h-[40px] rounded-lg bg-[#ede8de] hover:bg-[#e2dbd0] text-[#1c1917] text-sm font-medium cursor-pointer"
              >
                {language === "ar" ? "إلغاء" : isUr ? 'منسوخ کریں' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="px-5 py-2 min-h-[40px] rounded-lg bg-[#134e31] hover:bg-[#19643f] text-white text-sm font-semibold cursor-pointer"
              >
                {language === "ar" ? "أرسل الطلب عبر واتساب" : isUr ? 'واٹس ایپ پر آرڈر بھیجیں' : 'Send order on WhatsApp'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
