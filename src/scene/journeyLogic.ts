export type Language = 'en' | 'ur' | 'ar';
export type AtmosphereMode = 'noon' | 'golden' | 'monsoon' | 'dust' | 'night';
export type LandmarkId = 'godown' | 'lab' | 'mill' | 'bags' | 'barra';

export interface ClimatePresetMeta {
  id: AtmosphereMode;
  labelEn: string;
  labelUr: string;
  shortEn: string;
  shortUr: string;
  weatherEn: string;
  weatherUr: string;
}

export const CLIMATE_MODES: ClimatePresetMeta[] = [
  {
    id: 'noon',
    labelEn: 'Karachi Noon',
    labelUr: 'کراچی دوپہر',
    shortEn: 'Noon',
    shortUr: 'دوپہر',
    weatherEn: '36°C · Clear Coastal Sun',
    weatherUr: '36°C · صاف دھوپ',
  },
  {
    id: 'golden',
    labelEn: 'Golden Hour',
    labelUr: 'مغرب شام',
    shortEn: 'Dusk',
    shortUr: 'شام',
    weatherEn: '31°C · Warm Dusk',
    weatherUr: '31°C · سنہری شام',
  },
  {
    id: 'monsoon',
    labelEn: 'Monsoon Rain',
    labelUr: 'برسات بارش',
    shortEn: 'Rain',
    shortUr: 'بارش',
    weatherEn: '27°C · Karachi Barsaat',
    weatherUr: '27°C · مون سون بارش',
  },
  {
    id: 'dust',
    labelEn: 'Loo Dust Storm',
    labelUr: 'گرد و آندھی',
    shortEn: 'Dust',
    shortUr: 'آندھی',
    weatherEn: '41°C · Dry Sand Wind',
    weatherUr: '41°C · گرم گرد آندھی',
  },
  {
    id: 'night',
    labelEn: 'Night Shift',
    labelUr: 'رات شفٹ',
    shortEn: 'Night',
    shortUr: 'رات',
    weatherEn: '24°C · Moonlit Dispatch',
    weatherUr: '24°C · رات کی ترسیل',
  },
];

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface JourneyStep {
  index: number;
  id: LandmarkId;
  tStart: number;
  tEnd: number;
  tMid: number;
  ar: JourneyStep["en"];
  en: {
    stepLabel: string;
    landmark: string;
    title: string;
    description: string;
    detailLabel: string;
    detailValue: string;
  };
  ur: {
    stepLabel: string;
    landmark: string;
    title: string;
    description: string;
    detailLabel: string;
    detailValue: string;
  };
  cameraPos: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  labelAnchor: Vec3Tuple;
}

export const OVERVIEW_CAMERA = {
  position: { x: 8, y: 29, z: 52 } as Vec3Tuple,
  target: { x: 7, y: 1.8, z: 2 } as Vec3Tuple,
};

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    index: 0,
    id: 'godown',
    tStart: 0.0,
    tEnd: 0.2,
    tMid: 0.1,
    ar: {
      stepLabel: "المرحلة 1 من 5",
      landmark: "المستودع",
      title: "وصول المواد الخام",
      description:
        "تصل المواد النظيفة والجافة بشاحنة بيدفورد إلى القطعة 125 في طريق 7 ببهينس كولوني، ونزنها ونخزّنها منفصلة.",
      detailLabel: "الميزان والاستلام",
      detailValue: "وزن المواد وتخزينها منفصلة",
    },
    en: {
      stepLabel: 'Step 1 of 5',
      landmark: 'Godown',
      title: 'Raw material arrives',
      description:
        'Clean, dry raw materials arrive by Bedford truck at Plot 125, Road 7, Bhains Colony and are weighed and stored apart in the godown.',
      detailLabel: 'Weighbridge & intake',
      detailValue: 'Weighed and stored apart',
    },
    ur: {
      stepLabel: 'مرحلہ 1 از 5',
      landmark: 'گودام',
      title: 'خام مال کی آمد',
      description:
        'صاف اور خشک خام مال پلاٹ 125، روڈ 7، بھینس کالونی کراچی پر ٹرک سے آتا ہے اور کانٹے کے بعد گودام میں الگ رکھا جاتا ہے۔',
      detailLabel: 'کانٹا اور گودام',
      detailValue: 'کانٹے کے بعد الگ اسٹوریج',
    },
    cameraPos: { x: -23.5, y: 10.5, z: 17.5 },
    cameraTarget: { x: -12.5, y: 2.0, z: 0.5 },
    labelAnchor: { x: -14, y: 6.4, z: -3 },
  },
  {
    index: 1,
    id: 'lab',
    tStart: 0.2,
    tEnd: 0.4,
    tMid: 0.3,
    ar: {
      stepLabel: "المرحلة 2 من 5",
      landmark: "المختبر",
      title: "التحليل المخبري",
      description:
        "قبل اعتماد الدفعة للإنتاج يفحص مختبر الجودة عينة منها لقياس البروتين الخام والرطوبة والأفلاتوكسين.",
      detailLabel: "اعتماد مختبر الجودة",
      detailValue: "فحص كل دفعة قبل استخدامها",
    },
    en: {
      stepLabel: 'Step 2 of 5',
      landmark: 'Lab',
      title: 'Lab test',
      description:
        'A probe sample from every incoming lot is tested in our quality control lab for crude protein, moisture and aflatoxin before production clearance.',
      detailLabel: 'QC lab clearance',
      detailValue: 'Every lot tested before use',
    },
    ur: {
      stepLabel: 'مرحلہ 2 از 5',
      landmark: 'لیب',
      title: 'لیب ٹیسٹ',
      description:
        'آنے والے ہر بیچ کا نمونہ کوالٹی کنٹرول لیب میں پروٹین، نمی اور افلاٹاکسن کے لیے ٹیسٹ ہوتا ہے۔ صرف پاس مال آگے جاتا ہے۔',
      detailLabel: 'کوالٹی لیب کلیئرنس',
      detailValue: 'ہر بیچ استعمال سے پہلے ٹیسٹ',
    },
    cameraPos: { x: -10.8, y: 7.5, z: 3.5 },
    cameraTarget: { x: -4.5, y: 2.0, z: -9.5 },
    labelAnchor: { x: -4.5, y: 5.5, z: -9.5 },
  },
  {
    index: 2,
    id: 'mill',
    tStart: 0.4,
    tEnd: 0.6,
    tMid: 0.5,
    ar: {
      stepLabel: "المرحلة 3 من 5",
      landmark: "المصنع",
      title: "صنع العلف",
      description:
        "تنقل النواقل الحلزونية المواد المعتمدة من صومعتين مجلفنتين لطحنها ومزجها في علف إس إيه المتوازن للأبقار الحلوب.",
      detailLabel: "المطحنة والصوامع",
      detailValue: "علف متوازن خضع للفحص",
    },
    en: {
      stepLabel: 'Step 3 of 5',
      landmark: 'Mill',
      title: 'Made at the mill',
      description:
        'Approved raw materials are augered from the twin galvanized silos, ground and blended into SA Dairies’ balanced, milk-boosting feed.',
      detailLabel: 'Hammer mill & silos',
      detailValue: 'Balanced, lab-tested feed',
    },
    ur: {
      stepLabel: 'مرحلہ 3 از 5',
      landmark: 'مل',
      title: 'مل میں تیاری',
      description:
        'منظور شدہ خام مال سائیلوز سے مل میں پہنچتا ہے جہاں پیس کر ایس اے ڈیریز کی دودھ بڑھانے والی متوازن فیڈ تیار ہوتی ہے۔',
      detailLabel: 'ہیمر مل اور سائیلوز',
      detailValue: 'متوازن اور لیب سے ٹیسٹ شدہ فیڈ',
    },
    cameraPos: { x: 16.0, y: 11.5, z: 7.5 },
    cameraTarget: { x: 4.5, y: 4.2, z: -7.5 },
    labelAnchor: { x: 4.0, y: 10.6, z: -7.5 },
  },
  {
    index: 3,
    id: 'bags',
    tStart: 0.6,
    tEnd: 0.8,
    tMid: 0.7,
    ar: {
      stepLabel: "المرحلة 4 من 5",
      landmark: "الأكياس",
      title: "التعبئة في أكياس 40 كجم",
      description:
        "ينتقل العلف عبر السير إلى أكياس منسوجة ذات جوانب خضراء سعة 40 كجم، ثم تُغلق بالخياطة وتُرص على منصات للشحن.",
      detailLabel: "كيس إس إيه 40 كجم",
      detailValue: "كيس منسوج 40 كجم · 0321-3751175",
    },
    en: {
      stepLabel: 'Step 4 of 5',
      landmark: 'Bags',
      title: 'Bagged in 40 kg SA bori',
      description:
        'Finished SA Dairy Feed flows down the belt conveyor into 40 kg stitched green-gusset woven bags, sealed and loaded onto pallets for dispatch.',
      detailLabel: 'SA Dairy Feed 40 kg bori',
      detailValue: '40 kg stitched PP bori · 0321-3751175',
    },
    ur: {
      stepLabel: 'مرحلہ 4 از 5',
      landmark: 'بوریاں',
      title: '40 کلو ایس اے بوری میں پیکنگ',
      description:
        'تیار شدہ ایس اے ڈیری فیڈ کنویئر بیلٹ سے اتر کر 40 کلو کی سبز پٹی والی بوریوں میں سلائی ہو کر پیلیٹس پر لوڈنگ کے لیے رکھی جاتی ہے۔',
      detailLabel: 'ایس اے ڈیری فیڈ 40 کلو بوری',
      detailValue: '40 کلو سلائی شدہ بوری · 0321-3751175',
    },
    cameraPos: { x: 13.0, y: 5.8, z: 8.6 },
    cameraTarget: { x: 6.2, y: 1.4, z: 1.4 },
    labelAnchor: { x: 6.5, y: 4.2, z: 1.5 },
  },
  {
    index: 4,
    id: 'barra',
    tStart: 0.8,
    tEnd: 1.0,
    tMid: 0.9,
    ar: {
      stepLabel: "المرحلة 5 من 5",
      landmark: "حظيرتك",
      title: "التوصيل إلى حظيرتك",
      description:
        "ننقل العلف من طريق 7 في بهينس كولوني إلى حظيرتك في كراتشي لدعم صحة وإنتاجية جاموس نيلي رافي وكوندي.",
      detailLabel: "التوصيل إلى مزارع كراتشي",
      detailValue: "قطعة 125، طريق 7، بهينس كولوني · 0321-3751175",
    },
    en: {
      stepLabel: 'Step 5 of 5',
      landmark: 'Your barra',
      title: 'To your barra',
      description:
        'Dispatched from Bhains Colony Road 7 straight to your Karachi dairy barra, keeping Nili-Ravi & Kundi buffaloes healthy and high-yielding.',
      detailLabel: 'Karachi barra delivery',
      detailValue: 'Plot 125, Road 7, Bhains Colony · 0321-3751175',
    },
    ur: {
      stepLabel: 'مرحلہ 5 از 5',
      landmark: 'آپ کا باڑہ',
      title: 'آپ کے باڑے تک ترسیل',
      description:
        'بھینس کالونی روڈ 7 سے تازہ بوری براہ راست آپ کے کراچی ڈیری باڑے تک پہنچتی ہے، تاکہ بھینسیں صحت مند رہیں اور دودھ بڑھائیں۔',
      detailLabel: 'کراچی باڑہ ڈلیوری',
      detailValue: 'پلاٹ 125، روڈ 7، بھینس کالونی · 0321-3751175',
    },
    cameraPos: { x: 22.8, y: 7.5, z: 26.0 },
    cameraTarget: { x: 33.8, y: 1.5, z: 13.5 },
    labelAnchor: { x: 35, y: 5.8, z: 12 },
  },
];

export interface TruckPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  steerAngle: number;
  bodyRoll: number;
  bodyPitch: number;
  distanceTraveled: number;
  carryingRawSacks: boolean;
  carryingFeedBags: boolean;
  loadedBagFraction: number;
  wheelSpinSpeed: number;
}

function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function normalizeAngleDiff(a: number, b: number): number {
  let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function timelineToStepIndex(t: number): number {
  const clamped = clamp01(t);
  if (clamped < 0.2) return 0;
  if (clamped < 0.4) return 1;
  if (clamped < 0.6) return 2;
  if (clamped < 0.8) return 3;
  return 4;
}

export function stepIndexToTimeline(stepIndex: number): number {
  const safe = Math.max(0, Math.min(JOURNEY_STEPS.length - 1, Math.round(stepIndex)));
  return JOURNEY_STEPS[safe].tMid;
}

interface PathPt {
  x: number;
  z: number;
}

// Continuous road -> IN Gate -> Weighbridge -> Compound Bay -> OUT Gate -> Link Road -> Barra Courtyard
const TRUCK_PATH_POINTS: PathPt[] = [
  { x: -30.0, z: 10.2 }, // 0: Approach east on Bhains Colony Road 7
  { x: -21.0, z: 10.2 }, // 1: Highway straight before entrance turn
  { x: -14.2, z: 9.4 },  // 2: Sweeping left turn onto IN Gate apron
  { x: -11.6, z: 6.4 },  // 3: Dead-center passing IN Gate pillars
  { x: -10.8, z: 4.3 },  // 4: Kanta weighbridge / Godown intake stop
  { x: -7.6, z: 3.7 },   // 5: Smooth right turn onto compound drive lane
  { x: -2.5, z: 4.15 },  // 6: Passing QC Lab
  { x: 1.8, z: 4.55 },   // 7: Bagging Dispatch Loading Bay stop
  { x: 7.4, z: 4.7 },    // 8: Pulling forward toward Dispatch OUT Gate
  { x: 9.4, z: 6.4 },    // 9: Dead-center exiting Dispatch OUT Gate pillars
  { x: 11.8, z: 9.5 },   // 10: Merging cleanly back onto Road 7
  { x: 18.2, z: 10.4 },  // 11: Cruising east past Road 7 sign
  { x: 24.0, z: 13.0 },  // 12: Bending onto Karachi Barra link road
  { x: 28.4, z: 15.1 },  // 13: Dead-center entering wide Barra Gate
  { x: 32.6, z: 15.4 },  // 14: Parked cleanly inside open Barra courtyard
];

function sampleCatmullRom(p0: PathPt, p1: PathPt, p2: PathPt, p3: PathPt, u: number): PathPt {
  const u2 = u * u;
  const u3 = u2 * u;
  return {
    x:
      0.5 *
      (2 * p1.x +
        (-p0.x + p2.x) * u +
        (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * u2 +
        (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * u3),
    z:
      0.5 *
      (2 * p1.z +
        (-p0.z + p2.z) * u +
        (2 * p0.z - 5 * p1.z + 4 * p2.z - p3.z) * u2 +
        (-p0.z + 3 * p1.z - 3 * p2.z + p3.z) * u3),
  };
}

interface ArcSample {
  s: number;
  x: number;
  z: number;
}

const ARC_SAMPLES: ArcSample[] = (() => {
  const samples: ArcSample[] = [];
  const segCount = TRUCK_PATH_POINTS.length - 1;
  const stepsPerSeg = 16;
  let totalS = 0;
  let prevX = TRUCK_PATH_POINTS[0].x;
  let prevZ = TRUCK_PATH_POINTS[0].z;

  for (let seg = 0; seg < segCount; seg++) {
    const p0 = TRUCK_PATH_POINTS[Math.max(0, seg - 1)];
    const p1 = TRUCK_PATH_POINTS[seg];
    const p2 = TRUCK_PATH_POINTS[seg + 1];
    const p3 = TRUCK_PATH_POINTS[Math.min(segCount, seg + 2)];

    const startStep = seg === 0 ? 0 : 1;
    for (let k = startStep; k <= stepsPerSeg; k++) {
      const u = k / stepsPerSeg;
      const pt = sampleCatmullRom(p0, p1, p2, p3, u);
      totalS += Math.hypot(pt.x - prevX, pt.z - prevZ);
      samples.push({ s: totalS, x: pt.x, z: pt.z });
      prevX = pt.x;
      prevZ = pt.z;
    }
  }
  return samples;
})();

const TOTAL_PATH_LENGTH = ARC_SAMPLES[ARC_SAMPLES.length - 1].s;

function samplePointAtDistance(targetS: number): PathPt {
  const s = clamp(targetS, 0, TOTAL_PATH_LENGTH);
  let lo = 0;
  let hi = ARC_SAMPLES.length - 1;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (ARC_SAMPLES[mid].s <= s) lo = mid;
    else hi = mid;
  }
  const a = ARC_SAMPLES[lo];
  const b = ARC_SAMPLES[hi];
  const span = Math.max(1e-5, b.s - a.s);
  const f = clamp01((s - a.s) / span);
  return {
    x: lerp(a.x, b.x, f),
    z: lerp(a.z, b.z, f),
  };
}

// Compute exact arc-length fraction where the truck reaches key operational bays
function findClosestFractionForPoint(targetX: number, targetZ: number): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < ARC_SAMPLES.length; i++) {
    const d = Math.hypot(ARC_SAMPLES[i].x - targetX, ARC_SAMPLES[i].z - targetZ);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return ARC_SAMPLES[bestIdx].s / TOTAL_PATH_LENGTH;
}

const FRAC_WEIGHBRIDGE = findClosestFractionForPoint(-10.8, 4.3);
const FRAC_LAB_PASS = findClosestFractionForPoint(-2.5, 4.15);
const FRAC_BAGGING_BAY = findClosestFractionForPoint(1.8, 4.55);

interface TimelineKey {
  t: number;
  frac: number;
}

const TIMELINE_TO_FRAC_KEYS: TimelineKey[] = [
  { t: 0.0, frac: 0.0 },
  { t: 0.14, frac: FRAC_WEIGHBRIDGE }, // Smooth deceleration to Kanta weighbridge / Godown
  { t: 0.21, frac: FRAC_WEIGHBRIDGE }, // Pause briefly for grain intake & weight ticket
  { t: 0.36, frac: FRAC_LAB_PASS },    // Pull smoothly past QC Lab
  { t: 0.56, frac: FRAC_BAGGING_BAY }, // Arrive smoothly at Bagging Dispatch Bay
  { t: 0.73, frac: FRAC_BAGGING_BAY }, // Hold cleanly while 40kg SA boris load onto bed
  { t: 0.96, frac: 1.0 },              // Drive through OUT Gate -> Road 7 -> Barra courtyard
  { t: 1.0, frac: 1.0 },               // Parked at Barra
];

function evaluatePathFractionAndRate(t: number): { frac: number; rate: number; accel: number } {
  const c = clamp01(t);
  let i = 0;
  while (i < TIMELINE_TO_FRAC_KEYS.length - 2 && c > TIMELINE_TO_FRAC_KEYS[i + 1].t) {
    i++;
  }
  const k0 = TIMELINE_TO_FRAC_KEYS[i];
  const k1 = TIMELINE_TO_FRAC_KEYS[i + 1];
  const span = Math.max(0.0001, k1.t - k0.t);
  const u = clamp01((c - k0.t) / span);
  const df = k1.frac - k0.frac;

  // Smooth cubic ease-in-out when starting/stopping
  const s = smoothstep(u);
  const dsdu = 6 * u * (1 - u);
  const d2sdu2 = 6 * (1 - 2 * u);

  return {
    frac: k0.frac + df * s,
    rate: (df * dsdu) / span,
    accel: (df * d2sdu2) / (span * span),
  };
}

export function evaluateTruckPose(t: number): TruckPose {
  const c = clamp01(t);
  const { frac, rate, accel } = evaluatePathFractionAndRate(c);
  const dist = frac * TOTAL_PATH_LENGTH;

  // Exact instantaneous tangent & local curvature (zero corner-cutting / crabbing)
  const dsTan = 0.16;
  const dsCurv = 0.75;
  const pt = samplePointAtDistance(dist);
  const pBack = samplePointAtDistance(Math.max(0, dist - dsTan));
  const pFwd = samplePointAtDistance(Math.min(TOTAL_PATH_LENGTH, dist + dsTan));

  // Forward heading (+X at yaw=0; +yaw rotates toward -Z)
  const yaw = Math.atan2(-(pFwd.z - pBack.z), pFwd.x - pBack.x);

  // Curvature from tangent change across +/-dsCurv
  const pFarBack = samplePointAtDistance(Math.max(0, dist - dsCurv));
  const pFarFwd = samplePointAtDistance(Math.min(TOTAL_PATH_LENGTH, dist + dsCurv));
  const yawBack = Math.atan2(-(pt.z - pFarBack.z), pt.x - pFarBack.x);
  const yawFwd = Math.atan2(-(pFarFwd.z - pt.z), pFarFwd.x - pt.x);
  const dYaw = normalizeAngleDiff(yawBack, yawFwd);
  const actualSpan = Math.max(
    0.2,
    Math.min(TOTAL_PATH_LENGTH, dist + dsCurv) - Math.max(0, dist - dsCurv)
  );
  const curvature = dYaw / actualSpan; // rad/m (+ = turning left/-Z)

  // Ackermann front wheel steering angle (wheelbase ≈ 3.45m)
  const steerAngle = clamp(Math.atan(3.45 * curvature), -0.52, 0.52);

  // World linear speed during auto-play (timeline advances at 0.036/s)
  const linearSpeed = rate * TOTAL_PATH_LENGTH * 0.036;
  const linearAccel = accel * TOTAL_PATH_LENGTH * 0.036 * 0.036;
  const isMoving = linearSpeed > 0.08;

  // Realistic leaf-spring body roll (leaning outward in corners) & pitch (nose-down braking)
  const speedNorm = clamp01(linearSpeed / 2.8);
  const bodyRoll = clamp(-curvature * speedNorm * 0.095, -0.045, 0.045);
  const bodyPitch = clamp(-linearAccel * 0.022, -0.03, 0.03);

  const carryingRawSacks = c < 0.38;
  const carryingFeedBags = c >= 0.62;
  const loadedBagFraction =
    c < 0.62 ? 0 : c < 0.78 ? clamp01((c - 0.62) / 0.16) : 1;

  return {
    x: pt.x,
    y: 0.02,
    z: pt.z,
    yaw,
    steerAngle,
    bodyRoll,
    bodyPitch,
    distanceTraveled: dist,
    carryingRawSacks,
    carryingFeedBags,
    loadedBagFraction,
    wheelSpinSpeed: isMoving ? linearSpeed / 0.48 : 0,
  };
}

export interface KarachiBarraZone {
  id: string;
  nameEn: string;
  nameUr: string;
  deliveryPerBagPkr: number;
  etaHours: string;
}

export const KARACHI_BARRA_ZONES: KarachiBarraZone[] = [
  {
    id: 'bhains-colony',
    nameEn: 'Landhi Bhains Colony (Road 1–12)',
    nameUr: 'لانڈھی بھینس کالونی (روڈ 1 تا 12)',
    deliveryPerBagPkr: 45,
    etaHours: '2–3 hrs',
  },
  {
    id: 'nagori',
    nameEn: 'Nagori Dairy Hub / Super Highway',
    nameUr: 'ناگوری ڈیری ہب / سپر ہائی وے',
    deliveryPerBagPkr: 60,
    etaHours: '3–4 hrs',
  },
  {
    id: 'surjani',
    nameEn: 'Surjani / New Karachi Cattle Belt',
    nameUr: 'سرجانی / نیو کراچی کیٹل بیلٹ',
    deliveryPerBagPkr: 75,
    etaHours: '4–5 hrs',
  },
  {
    id: 'malir',
    nameEn: 'Malir / Memon Goth Farms',
    nameUr: 'ملیر / میمن گوٹھ فارمز',
    deliveryPerBagPkr: 55,
    etaHours: '2–4 hrs',
  },
];
