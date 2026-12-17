import type { ExperimentId } from '../physics/types';

export interface HubExperimentCard {
  id: string;
  code: string;
  titleEn: string;
  summaryEn: string;
  primaryStation: ExperimentId;
  stations: ExperimentId[];
}

export interface Callout3DPoint {
  id: string;
  labelEn: string;
  labelAr: string;
  /** 3D world position on the apparatus rig */
  worldPos: [number, number, number];
}

export interface GuidePartSpec {
  num: number;
  nameEn: string;
  descEn: string;
  descAr: string;
  worldPos: [number, number, number];
  cameraOffset?: [number, number, number];
}

export interface BilingualExperimentSupplement {
  shortNameEn: string;
  settingsSummaryEn: string;
  objectiveEn: string;
  procedureEn: string[];
  examTipsEn: string[];
  partsEn: GuidePartSpec[];
  callouts3D: Callout3DPoint[];
}

export interface BilingualExampleText {
  titleEn: string;
  descEn: string;
  liveActionEn: string;
  liveActionAr: string;
}

export interface BilingualExamText {
  promptEn: string;
  hintEn: string;
}

/**
 * 5 Experiment Hub Cards modeled after the First-Year CS Virtual Bench overview
 */
export const HUB_EXPERIMENT_CARDS: HubExperimentCard[] = [
  {
    id: 'exp-01',
    code: 'EXPERIMENT 01',
    titleEn: 'Basic measurement techniques',
    summaryEn:
      'Vernier caliper and micrometer screw gauge: surface area and volume of a cylinder and a cuboid, thickness of a wire and a metal plate.',
    primaryStation: 'vernier',
    stations: ['vernier', 'micrometer'],
  },
  {
    id: 'exp-02',
    code: 'EXPERIMENT 02',
    titleEn: "Hooke's Law",
    summaryEn:
      'Load a helical spring in 20 g steps, follow the extension with the sliding pointer, and determine the spring constant k from the F–Δx line.',
    primaryStation: 'hooke',
    stations: ['hooke'],
  },
  {
    id: 'exp-03',
    code: 'EXPERIMENT 03',
    titleEn: 'Simple pendulum',
    summaryEn:
      'Thread pendulum with 40 g / 80 g bob and 86 cm length. Time ten left-to-right oscillations, test mass invariance, and calculate g.',
    primaryStation: 'pendulum',
    stations: ['pendulum'],
  },
  {
    id: 'exp-04',
    code: 'EXPERIMENT 04',
    titleEn: 'Dielectric constant',
    summaryEn:
      'Parallel-plate capacitor with optical glass, paper, acrylic, mica, and ceramic sheets. Compare C and C₀ on the digital multimeter to find k.',
    primaryStation: 'dielectric',
    stations: ['dielectric'],
  },
  {
    id: 'exp-05',
    code: 'EXPERIMENT 05',
    titleEn: "Ohm's Law & resistor circuits",
    summaryEn:
      'Plug-in blue circuit trainer board with 0–12V DC supply, cylindrical R₁ & R₂ capsules, series ammeter (mA), and parallel voltmeter (V).',
    primaryStation: 'ohm',
    stations: ['ohm'],
  },
];

export const BILINGUAL_GUIDE: Record<ExperimentId, BilingualExperimentSupplement> = {
  vernier: {
    shortNameEn: 'Vernier Caliper',
    settingsSummaryEn: '0.05 mm LC · SI (0–160 mm) · Zero error: Off',
    objectiveEn:
      'Determine the surface area and volume of a metallic cylinder and cuboid with 0.05 mm resolution using the Vernier caliper.',
    procedureEn: [
      'Close the jaws gently and verify zero alignment (Zero Error = 0.00 mm).',
      'Clamp the cylinder or cuboid lightly between the outside jaws and engage the locking screw.',
      'Read the Main Scale Reading (MSR): the last full millimeter tick immediately left of the vernier zero.',
      'Find the Vernier division (VSR) that aligns perfectly with a main scale tick and multiply by 0.05 mm.',
      'Add MSR + (VSR × 0.05 mm), then compute radius r = D/2, surface area, and volume.',
    ],
    examTipsEn: [
      'Classic exam trap: divide Diameter D by 2 to get radius r before computing 2πr or πr²h.',
      'Watch units: measurements in mm give area in mm² and volume in mm³ (divide by 1000 for cm³).',
      'For the manual sheet cylinder (h = 55.90 mm, D = 30.10 mm), circumference 2πr = 94.56 mm.',
    ],
    partsEn: [
      { num: 1, nameEn: 'Outside (External) Jaws', descEn: 'Measure external diameter or length', descAr: 'الفكان الخارجيان لقياس القطر أو الطول الخارجي', worldPos: [-2.15, 0.72, 0.16], cameraOffset: [0.2, 0.45, 3.8] },
      { num: 2, nameEn: 'Inside (Internal) Jaws', descEn: 'Measure inner bore diameter of rings & tubes', descAr: 'الفكان الداخليان لقياس القطر الداخلي للحلقات', worldPos: [-2.15, 2.25, 0.16], cameraOffset: [0.2, 0.45, 3.8] },
      { num: 3, nameEn: 'Main Scale Beam', descEn: 'Fixed precision metric scale in mm and cm', descAr: 'التدريج الرئيسي الثابت بالمليمتر والسنتيمتر', worldPos: [1.15, 1.62, 0.16], cameraOffset: [0.0, 0.45, 4.4] },
      { num: 4, nameEn: 'Vernier Sliding Scale', descEn: '20-division scale providing 0.05 mm least count', descAr: 'تدريج الورنية المتحرك بدقة 0.05 mm', worldPos: [-0.85, 1.2, 0.22], cameraOffset: [0.0, 0.35, 3.4] },
      { num: 5, nameEn: 'Locking Screw', descEn: 'Secures the sliding jaw before reading', descAr: 'مسمار التثبيت لتأمين الفك قبل القراءة', worldPos: [-0.95, 2.1, 0.16], cameraOffset: [0.1, 0.45, 3.5] },
      { num: 6, nameEn: 'Depth Probe', descEn: 'Extends from the tail to measure hole depths', descAr: 'قضيب قياس العمق يتحرك مع الفك المتحرك', worldPos: [3.95, 1.56, 0.08], cameraOffset: [-0.4, 0.45, 4.2] },
    ],
    callouts3D: [
      { id: 'v_out', labelEn: 'Outside Jaws', labelAr: 'الفكان الخارجيان', worldPos: [-2.6, 0.35, 0.2] },
      { id: 'v_in', labelEn: 'Inside Jaws', labelAr: 'الفكان الداخليان', worldPos: [-2.35, 2.35, 0.2] },
      { id: 'v_scale', labelEn: 'Main Scale', labelAr: 'التدريج الرئيسي', worldPos: [1.5, 1.85, 0.2] },
      { id: 'v_vernier', labelEn: 'Vernier Scale', labelAr: 'الورنية 0.05mm', worldPos: [-0.8, 1.05, 0.3] },
      { id: 'v_lock', labelEn: 'Lock Screw', labelAr: 'مسمار التثبيت', worldPos: [-1.4, 2.15, 0.2] },
    ],
  },

  micrometer: {
    shortNameEn: 'Micrometer',
    settingsSummaryEn: 'Outside · SI · 0–25 mm · 0.5 mm × 50 (0.01 mm)',
    objectiveEn:
      'Measure ultra-fine diameters and thicknesses of iron wire, thin plates, and steel balls down to 0.01 mm using the micrometer screw gauge.',
    procedureEn: [
      'Place the wire or plate cleanly between the fixed Anvil and movable Spindle.',
      'Rotate the Ratchet Knob — never the thimble directly — until you hear 3 consistent clicks.',
      'Engage the Lock Lever, then read the last visible whole millimeter on the upper Sleeve scale.',
      'Inspect below the datum line: if a lower 0.50 mm half-tick is visible past the whole mm, add 0.50 mm!',
      'Read the Thimble division aligned with the horizontal datum line and multiply by 0.01 mm.',
    ],
    examTipsEn: [
      'Biggest exam trap: forgetting the lower 0.5 mm half-tick! Compare 7.38 mm (7.0 + 0.38) vs 7.72 mm (7.5 + 0.22).',
      'Oral exam favorite: the Ratchet Knob uses a friction clutch to ensure constant measuring pressure without damaging the screw.',
    ],
    partsEn: [
      { num: 1, nameEn: 'C-Frame', descEn: 'Rigid insulated frame stamped with 0–25 mm / 0.01 mm', descAr: 'الإطار المعدني الثابت ويحمل بيانات الدقة', worldPos: [-1.0, 0.45, 0.25], cameraOffset: [0.2, 0.8, 4.6] },
      { num: 2, nameEn: 'Anvil & Spindle', descEn: 'Carbide measuring faces that hold the specimen', descAr: 'السندان الثابت وعمود القياس المتحرك', worldPos: [-1.55, 1.9, 0.18], cameraOffset: [0.1, 0.35, 3.6] },
      { num: 3, nameEn: 'Lock Lever', descEn: 'Clamps the spindle to preserve the reading', descAr: 'ذراع القفل لتثبيت القراءة ومنع الدوران', worldPos: [0.45, 2.22, 0.22], cameraOffset: [0.0, 0.35, 3.4] },
      { num: 4, nameEn: 'Sleeve (Main Scale)', descEn: 'Upper 1.0 mm ticks and lower 0.5 mm half-ticks', descAr: 'الكم الثابت: تدريج علوي 1mm وسفلي 0.5mm', worldPos: [1.35, 1.95, 0.24], cameraOffset: [0.0, 0.25, 3.1] },
      { num: 5, nameEn: 'Rotating Thimble', descEn: '50 circular divisions (0.01 mm per division)', descAr: 'الجلبة الدوارة: 50 شرطة بدقة 0.01mm', worldPos: [2.25, 1.95, 0.28], cameraOffset: [0.1, 0.25, 3.4] },
      { num: 6, nameEn: 'Ratchet Knob', descEn: 'Torque-limiting clutch for repeatable contact (3 clicks)', descAr: 'مقبض السقاطة لضمان ضغط منتظم بدون تلف', worldPos: [3.35, 1.9, 0.16], cameraOffset: [0.2, 0.35, 3.8] },
    ],
    callouts3D: [
      { id: 'm_anvil', labelEn: 'Anvil', labelAr: 'السندان', worldPos: [-2.15, 1.85, 0.15] },
      { id: 'm_spindle', labelEn: 'Spindle', labelAr: 'عمود القياس', worldPos: [-0.95, 1.85, 0.15] },
      { id: 'm_lock', labelEn: 'Lock', labelAr: 'القفل', worldPos: [-0.05, 1.85, 0.25] },
      { id: 'm_sleeve', labelEn: 'Sleeve', labelAr: 'الكم الثابت', worldPos: [1.05, 2.3, 0.2] },
      { id: 'm_thimble', labelEn: 'Thimble', labelAr: 'الجلبة الدوارة', worldPos: [2.25, 2.25, 0.2] },
      { id: 'm_ratchet', labelEn: 'Ratchet', labelAr: 'السقاطة', worldPos: [3.2, 1.85, 0.15] },
    ],
  },

  hooke: {
    shortNameEn: "Hooke's Law",
    settingsSummaryEn: 'Helical Spring · Slotted Weights 0–160 g · g = 9.8 m/s²',
    objectiveEn:
      "Verify Hooke's Law experimentally and determine the spring constant k (N/m) from the slope of Weight Force F_W versus Extension Δx.",
    procedureEn: [
      'Hang the unloaded helical spring and record the initial pointer position x₀ on the vertical scale.',
      'Add slotted weights in 20 g increments (20 g to 160 g) and let the spring settle into equilibrium.',
      'Record the new pointer position x_n and compute extension Δx = |x_n − x₀| in meters.',
      'Calculate the gravitational force F_W = m · g (converting mass from g to kg by ÷ 1000).',
      'Plot F_W (N) on the Y-axis against Δx (m) on the X-axis; the straight-line slope equals k (N/m).',
    ],
    examTipsEn: [
      'Always convert grams → kg (÷ 1000) and cm → meters (÷ 100) before computing k = ΔF / Δx.',
      'Plot extension Δx = x_n − x₀ rather than raw ruler position x_n so the line passes cleanly through the origin.',
    ],
    partsEn: [
      { num: 1, nameEn: 'Support Stand & Rod', descEn: 'Rigid vertical retort stand anchoring the spring', descAr: 'القاعدة والحامل الرأسي لتثبيت الزنبرك', worldPos: [-0.72, 2.75, 0.12], cameraOffset: [0.8, 0.4, 5.4] },
      { num: 2, nameEn: 'Helical Spring', descEn: 'Elastic coil stretching linearly within elastic limit', descAr: 'الزنبرك الحلزوني يستطيل خطياً مع الوزن', worldPos: [0.56, 4.05, 0.16], cameraOffset: [0.45, 0.15, 4.4] },
      { num: 3, nameEn: 'Vertical Meter Scale', descEn: 'Graduated cm ruler for reading x₀ and x_n', descAr: 'المسطرة الرأسية المدرجة بالسنتيمتر', worldPos: [-0.22, 2.85, 0.12], cameraOffset: [0.35, 0.15, 4.4] },
      { num: 4, nameEn: 'Sliding Pointer', descEn: 'Red reference tip indicating exact extension', descAr: 'مؤشر القراءة الأحمر لتحديد الاستطالة بدقة', worldPos: [0.05, 3.05, 0.14], cameraOffset: [0.3, 0.15, 3.8] },
      { num: 5, nameEn: 'Slotted Mass Hanger', descEn: 'Calibrated brass weights stacked in 20 g steps', descAr: 'حامل الأثقال المشقوقة (خطوات 20 جرام)', worldPos: [0.56, 2.0, 0.2], cameraOffset: [0.5, 0.2, 4.2] },
    ],
    callouts3D: [
      { id: 'h_spring', labelEn: 'Helical Spring', labelAr: 'الزنبرك الحلزوني', worldPos: [0.35, 3.6, 0.2] },
      { id: 'h_ruler', labelEn: 'cm Scale', labelAr: 'المسطرة المدرجة', worldPos: [-0.85, 2.9, 0.2] },
      { id: 'h_pointer', labelEn: 'Pointer', labelAr: 'مؤشر القراءة', worldPos: [-0.1, 2.35, 0.2] },
      { id: 'h_weights', labelEn: 'Slotted Weights', labelAr: 'الأثقال المعلّقة', worldPos: [0.35, 1.25, 0.2] },
    ],
  },

  pendulum: {
    shortNameEn: 'Simple Pendulum',
    settingsSummaryEn: 'Thread L = 40–100 cm · Small Angle · g = 9.81 m/s²',
    objectiveEn:
      'Measure the oscillation period T of a simple pendulum across different lengths and masses, verify mass independence, and compute gravity g.',
    procedureEn: [
      'Adjust thread length L from the suspension eyelet to the center of the brass bob (e.g., L = 86 cm).',
      'Displace the bob sideways by a small angle (≤ 22°) and release smoothly without pushing.',
      'Start the stopwatch and measure the total time t₁₀ for 10 complete left-to-right oscillations, then compute T = t₁₀ / 10.',
      'Double the mass from 40 g to 80 g at the same length L and observe that T stays identical.',
      'Repeat for 4 lengths, plot T² vs L (meters), and compute g = 4π² / Slope ≈ 9.81 m/s².',
    ],
    examTipsEn: [
      'Guaranteed oral question: why time 10 oscillations instead of 1? To reduce human reaction-time error by a factor of 10.',
      'Changing mass from 40 g to 80 g does NOT change T because T = 2π√(L/g) is independent of mass m.',
    ],
    partsEn: [
      { num: 1, nameEn: 'Suspension Pin & Eyelet', descEn: 'Forward-mounted pivot ensuring pure left–right swing', descAr: 'دبوس وحلقة التعليق لحركة حرة يميناً ويساراً', worldPos: [0.0, 5.15, 0.2], cameraOffset: [0.0, -0.1, 4.6] },
      { num: 2, nameEn: '100 cm Meter Scale', descEn: 'Background reference scale for measuring length L', descAr: 'مسطرة قياس طول الخيط حتى مركز الثقل', worldPos: [-0.95, 3.25, -0.35], cameraOffset: [0.6, 0.15, 5.8] },
      { num: 3, nameEn: 'Inextensible Thread', descEn: 'Lightweight fishing line of adjustable length L', descAr: 'خيط صيد خفيف غير قابل للتمدد', worldPos: [0.0, 3.35, 0.18], cameraOffset: [0.0, 0.1, 5.2] },
      { num: 4, nameEn: 'Brass Bob & Masses', descEn: 'Stackable 40 g / 80 g / 120 g slotted bob assembly', descAr: 'ثقل البندول النحاسي مع كتل إضافية', worldPos: [0.0, 1.55, 0.22], cameraOffset: [0.0, 0.2, 4.4] },
    ],
    callouts3D: [
      { id: 'p_pivot', labelEn: 'Pivot Eyelet', labelAr: 'نقطة التعليق', worldPos: [0.0, 5.25, 0.2] },
      { id: 'p_scale', labelEn: '100 cm Scale', labelAr: 'مسطرة 100cm', worldPos: [-0.95, 3.3, -0.5] },
      { id: 'p_thread', labelEn: 'Thread (L)', labelAr: 'طول الخيط L', worldPos: [0.22, 3.4, 0.15] },
      { id: 'p_bob', labelEn: 'Brass Bob', labelAr: 'كتلة البندول', worldPos: [0.0, 1.5, 0.25] },
    ],
  },

  dielectric: {
    shortNameEn: 'Dielectric Constant',
    settingsSummaryEn: 'Parallel Plates · D = 150–240 mm · ε₀ = 8.854×10⁻¹² F/m',
    objectiveEn:
      'Determine the relative dielectric constant k of insulating materials using a circular parallel-plate capacitor and digital capacitance meter.',
    procedureEn: [
      'Measure dielectric sheet thickness d (mm) and circular plate diameter D (mm), then convert both to meters.',
      'Calculate plate area A = π(D/2)² in m² and record air-gap baseline capacitance C₀.',
      'Slide the dielectric slab cleanly between the two aluminum capacitor plates until seated flush.',
      'Read the elevated capacitance C (nF / pF) on the connected digital multimeter.',
      'Compute the dimensionless dielectric constant k = (C · d) / (ε₀ · A) = C / C₀.',
    ],
    examTipsEn: [
      'Critical unit conversion: multiply nF by 10⁻⁹ for Farads, and multiply mm by 10⁻³ for meters.',
      'Dielectric constant k is dimensionless (no units) and always ≥ 1; inserting a dielectric multiplies capacitance by k.',
    ],
    partsEn: [
      { num: 1, nameEn: 'Circular Aluminum Plates', descEn: 'Parallel conductive plates of area A = πr²', descAr: 'لوحا المكثف الدائريان بمساحة A = πr²', worldPos: [-1.05, 2.25, 0.25], cameraOffset: [0.6, 0.5, 4.6] },
      { num: 2, nameEn: 'Dielectric Slab', descEn: 'Interchangeable Glass, Paper, Acrylic, Mica, or Ceramic', descAr: 'شريحة المادة العازلة (زجاج، ورق، ميكا...)', worldPos: [-1.05, 1.95, 0.78], cameraOffset: [0.85, 0.55, 4.4] },
      { num: 3, nameEn: 'Electric Field Lines (E)', descEn: 'Visualized field vectors weakened by factor 1/k inside slab', descAr: 'خطوط المجال الكهربائي بين اللوحين', worldPos: [-1.05, 1.9, 0.14], cameraOffset: [0.4, 0.35, 3.8] },
      { num: 4, nameEn: 'Digital Capacitance Meter', descEn: 'Live multimeter displaying capacitance C in nF / pF', descAr: 'الأفوميتر الرقمي لقراءة السعة اللحظية', worldPos: [2.35, 1.35, 0.65], cameraOffset: [-0.25, 0.75, 3.4] },
    ],
    callouts3D: [
      { id: 'd_plates', labelEn: 'Capacitor Plates', labelAr: 'لوحا المكثف', worldPos: [-1.15, 2.25, 0.15] },
      { id: 'd_slab', labelEn: 'Dielectric Sheet', labelAr: 'المادة العازلة', worldPos: [-0.85, 1.25, 0.7] },
      { id: 'd_meter', labelEn: 'Capacitance Meter', labelAr: 'الأفوميتر الرقمي', worldPos: [2.15, 1.75, 0.4] },
    ],
  },

  ohm: {
    shortNameEn: "Ohm's Law & Circuits",
    settingsSummaryEn: '0–12V / 2A DC Board · Series Ammeter · Parallel Voltmeter',
    objectiveEn:
      "Verify Ohm's Law (V = I·R) on the plug-in circuit trainer board and determine equivalent resistance R_eq for Single, Series, and Parallel resistor connections.",
    procedureEn: [
      'Mount plug-in resistor capsules R₁ and R₂ onto the white 9-hole socket pads of the blue trainer board.',
      'Select Single, Series (R_s = R₁ + R₂), or Parallel (1/R_p = 1/R₁ + 1/R₂) wiring with red/black banana jumpers.',
      'Connect the left yellow Ammeter in SERIES to measure current I (mA) and the right yellow Voltmeter in PARALLEL for V (V).',
      'Switch AC Power ON, sweep DC voltage (2V, 4V, 6V, 8V, 10V), and record (V, I) pairs in the table.',
      'Plot V (V) versus I (converted to Amperes ÷ 1000); the straight-line slope gives R_eq in Ohms (Ω).',
    ],
    examTipsEn: [
      'Oral exam essential: Ammeter is ALWAYS connected in SERIES (tiny internal R); Voltmeter is ALWAYS in PARALLEL (huge internal R).',
      'Always convert mA to Amperes (÷ 1000) before calculating R = V / I — e.g. 6 V ÷ 0.090 A = 66.67 Ω.',
    ],
    partsEn: [
      { num: 1, nameEn: '0–12V / 2A DC Supply', descEn: 'Variable voltage dial, fuse holder, DC +/- posts & AC switch', descAr: 'مصدر الجهد المتغير وبكرة التحكم والفيوز ومفتاح التشغيل', worldPos: [-0.68, 0.72, 1.62], cameraOffset: [0.3, 2.2, 3.2] },
      { num: 2, nameEn: '9-Hole Socket Matrix', descEn: 'Each white square pad links 9 banana sockets as one node', descAr: 'مربعات التوصيل البيضاء (كل مربع عقدة كهربية واحدة)', worldPos: [0.55, 0.66, 0.18], cameraOffset: [0.2, 2.5, 3.2] },
      { num: 3, nameEn: 'R₁ & R₂ Capsules', descEn: 'Clear cylindrical plug-in housings with color-coded resistors', descAr: 'كبسولتا المقاومات الشفافتان بحلقات الألوان القياسية', worldPos: [-0.55, 1.02, 0.25], cameraOffset: [0.15, 2.2, 3.1] },
      { num: 4, nameEn: 'Digital Ammeter (mA)', descEn: 'Left yellow meter wired in SERIES with the circuit', descAr: 'الأميتر الأصفر (يسار) موصل على التوالي لقياس التيار', worldPos: [-3.25, 1.05, 0.42], cameraOffset: [0.35, 2.2, 3.4] },
      { num: 5, nameEn: 'Digital Voltmeter (V)', descEn: 'Upper-right yellow meter wired in PARALLEL across R_eq', descAr: 'الفولتميتر الأصفر (يمين) موصل على التوازي لقياس الجهد', worldPos: [2.95, 1.85, -0.55], cameraOffset: [-0.25, 1.8, 3.6] },
    ],
    callouts3D: [
      { id: 'o_amm', labelEn: 'Ammeter (Series)', labelAr: 'أميتر (توالي)', worldPos: [-3.25, 1.88, -0.1] },
      { id: 'o_r1', labelEn: 'Resistor R₁', labelAr: 'المقاومة R₁', worldPos: [-1.0, 1.15, -0.05] },
      { id: 'o_r2', labelEn: 'Resistor R₂', labelAr: 'المقاومة R₂', worldPos: [0.0, 1.15, 0.65] },
      { id: 'o_knob', labelEn: '0–12V DC Dial', labelAr: 'بكرة الجهد', worldPos: [-0.68, 0.35, 1.72] },
      { id: 'o_volt', labelEn: 'Voltmeter (Parallel)', labelAr: 'فولتميتر (توازي)', worldPos: [2.95, 2.3, -0.7] },
    ],
  },
};

export const BILINGUAL_EXAMPLES: Record<string, BilingualExampleText> = {
  v_fig1: {
    titleEn: 'Manual Figure 01 — Reading 2.47 cm (24.70 mm)',
    descEn: 'Vernier zero sits past 24 mm and the 14th vernier division coincides with the main scale.',
    liveActionEn: 'The 3D jaws moved to 24.70 mm. Check the highlighted blue coincidence ring on the 2D magnifier!',
    liveActionAr: 'تم تحريك الفك المتحرك في الـ 3D إلى 24.70 mm — لاحظ الدائرة الزرقاء على الشرطة المنطبقة رقم 14 في العدسة المكبرة!',
  },
  v_fig2_3746: {
    titleEn: 'Manual Figure 02 (a) — 37.46 mm',
    descEn: 'Vernier zero passes 37 mm with a fractional reading of 0.46 mm.',
    liveActionEn: '3D Vernier caliper locked at 37.46 mm (3.746 cm) with zoom focused on the scale.',
    liveActionAr: 'القدمة مضبوطة الآن على 37.46 mm مع تقريب الكاميرا على منطقة التطابق.',
  },
  v_fig2_4000: {
    titleEn: 'Manual Figure 02 (b) — Exact 40.00 mm (Cuboid)',
    descEn: 'Vernier zero aligns directly on the 4.0 cm mark, giving zero fractional offset.',
    liveActionEn: 'Cuboid clamped at exactly 40.00 mm — notice VSR = 0 div!',
    liveActionAr: 'تم وضع متوازي المستطيلات بين الفكين بطول 40.00 mm بالضبط وصفر الورنية منطبق تماماً على 4 cm.',
  },
  v_fig2_3460: {
    titleEn: 'Manual Figure 02 (c) — 34.60 mm',
    descEn: 'Main scale reads 34 mm plus 12th vernier tick (12 × 0.05 = 0.60 mm).',
    liveActionEn: 'Watch the 12th vernier division line up cleanly at 34.60 mm.',
    liveActionAr: 'شاهد انطباق الشرطة رقم 12 على الورنية لإعطاء 34.00 + 0.60 = 34.60 mm.',
  },
  v_sheet_cyl: {
    titleEn: 'Lab Sheet Cylinder — D = 30.10 mm, h = 55.90 mm',
    descEn: 'Full lab sheet geometry: compute radius r = 15.05 mm, lateral area, and volume.',
    liveActionEn: 'Brass cylinder placed inside outside jaws at D = 30.10 mm.',
    liveActionAr: 'الأسطوانة المعدنية الآن بين الفكين الخارجيين بقطر 30.10 mm — قارن الحسابات الصحيحة مع جدول الشيت.',
  },
  m_fig4_738: {
    titleEn: 'Manual Figure 04 (a) — 7.38 mm (No half-tick)',
    descEn: 'Upper 7 mm tick is visible, lower 0.5 mm mark is hidden, thimble aligns at 38.',
    liveActionEn: 'Micrometer rotated to 7.38 mm. Notice the lower 7.5 mm mark is NOT visible yet!',
    liveActionAr: 'تم تدوير الميكرومتر إلى 7.38 mm — لاحظ أن شرطة النصف السفلية بعد الـ 7 غير ظاهرة.',
  },
  m_fig4_772: {
    titleEn: 'Manual Figure 04 (b) — 7.72 mm (0.5 mm Trap!)',
    descEn: 'Critical exam case: the lower 7.5 mm half-tick IS visible before the thimble bevel.',
    liveActionEn: 'Look below the datum line on the 3D sleeve & magnifier: 7.50 mm + 0.22 mm = 7.72 mm!',
    liveActionAr: 'أهم فخ في الامتحان: انظر أسفل الخط المرجعي ستجد شرطة 7.5 mm ظاهرة بوضوح + 22 على الجلبة = 7.72 mm!',
  },
  m_fig4_309: {
    titleEn: 'Manual Figure 04 (c) — 3.09 mm',
    descEn: 'Sleeve shows 3.00 mm (no half-tick) and thimble reads 09 divisions.',
    liveActionEn: 'Metal plate held at 3.09 mm between anvil and spindle.',
    liveActionAr: 'الصفيحة المعدنية بين السندان والعمود بسمك 3.09 mm.',
  },
  m_fig4_029: {
    titleEn: 'Manual Figure 04 (d) — 0.29 mm (Thin Iron Wire)',
    descEn: 'Fine iron wire under half a millimeter: sleeve = 0.00 mm, thimble = 29.',
    liveActionEn: 'Thin iron wire clamped cleanly at 0.29 mm.',
    liveActionAr: 'سلك حديدي رفيع بقطر 0.29 mm — يظهر الصفر فقط على الكم و 29 على الجلبة.',
  },
  h_table1_full: {
    titleEn: 'Full Lab Sheet Table 1 (20 g → 160 g)',
    descEn: 'Loads all 8 manual measurements, plots the F–Δx regression line, and computes k ≈ 16.0 N/m.',
    liveActionEn: '160 g stacked on the 3D helical spring and all 8 points plotted in the Data & Graph tab!',
    liveActionAr: 'تم تعليق 160 g على الزنبرك 3D وتحميل القراءات الثمانية في الجدول والرسم البياني لحساب الميل k ≈ 16 N/m.',
  },
  h_stiff_compare: {
    titleEn: 'Stiff Brass Spring Comparison (k = 40 N/m)',
    descEn: 'Same 100 g load produces much smaller extension Δx = 2.45 cm on a stiffer spring.',
    liveActionEn: 'Switched to the golden brass stiff spring (k = 40 N/m) with 100 g — notice how short Δx is!',
    liveActionAr: 'تم التبديل للزنبرك النحاسي الصلب (k = 40) بنفس الوزن 100 g — لاحظ قصر الاستطالة مقارنة بالزنبرك اللين.',
  },
  p_sheet_86_40g: {
    titleEn: 'Lab Sheet Setup — L = 86 cm, m = 40 g',
    descEn: 'Exact handwritten lab sheet length (86 cm) swinging left-to-right with T = 1.86 s.',
    liveActionEn: 'Pendulum set to L = 86 cm, 40 g brass bob oscillating smoothly left ↔ right!',
    liveActionAr: 'البندول مضبوط على L = 86 cm وكتلة 40 g ويتأرجح يميناً ويساراً بزمن دوري T = 1.86 s.',
  },
  p_mass_invariance: {
    titleEn: 'Mass Invariance Proof — Double Mass (80 g)',
    descEn: 'Doubling bob mass to 80 g at L = 86 cm keeps period T locked at 1.86 s.',
    liveActionEn: 'Extra slotted mass ring added to the 3D bob (80 g) — watch the period remain 1.86 s!',
    liveActionAr: 'تمت إضافة قرص كتلة إضافي للبندول ليصبح 80 g — لاحظ أن الزمن الدوري T بقي 1.86 s بدون أي تغيير!',
  },
  p_full_table: {
    titleEn: 'Gravity Determination Table (4 Lengths → g = 9.81)',
    descEn: 'Populates L = 50, 65, 86, 100 cm to plot T² vs L and recover g = 9.81 m/s².',
    liveActionEn: 'Thread extended to 100 cm and T² vs L regression line plotted to verify g = 9.81 m/s².',
    liveActionAr: 'تم ضبط الخيط على 100 cm وتعبئة جدول الـ 4 أطوال لرسم T² مقابل L واستنتاج g = 9.81 m/s².',
  },
  d_glass_200: {
    titleEn: 'Optical Glass Sheet (k = 6.0, D = 200 mm)',
    descEn: 'Inserting 2.5 mm optical glass multiplies air capacitance C₀ by 6×.',
    liveActionEn: 'Translucent glass sheet seated between the 3D plates — multimeter jumps to 0.668 nF!',
    liveActionAr: 'لوح الزجاج البصري داخل المكثف الآن — لاحظ قفزة شاشة الأفوميتر 3D إلى 0.668 nF (6 أضعاف الهواء).',
  },
  d_paper_180: {
    titleEn: 'Insulating Paper Sheet (k = 3.5, D = 180 mm)',
    descEn: 'Direct application of k = (C·d)/(ε₀·A) using 2.0 mm insulating paper.',
    liveActionEn: 'Paper dielectric inserted with D = 180 mm and d = 2.0 mm → C = 0.394 nF.',
    liveActionAr: 'تم إدخال شريحة الورق العازل بسمك 2.0 mm وقطر لوح 180 mm لإعطاء k = 3.50.',
  },
  d_air_vs_ceramic: {
    titleEn: 'High-k Ceramic Comparison (k = 12.0)',
    descEn: 'Ceramic boosts charge storage 12× higher than air at d = 4.0 mm.',
    liveActionEn: 'Ceramic slab loaded and camera zoomed onto the multimeter LCD showing 0.835 nF!',
    liveActionAr: 'شريحة السيراميك داخل المكثف مع تقريب الكاميرا على الأفوميتر لقراءة السعة المضاعفة 12 مرة!',
  },
  o_parallel_sheet: {
    titleEn: 'Parallel Resistors (100 Ω ∥ 200 Ω at 6 V)',
    descEn: 'Matches your lab notebook schematic: voltage is shared (6 V) while current splits (60 mA + 30 mA = 90 mA).',
    liveActionEn: '3D board wired in PARALLEL with live blue current pulses splitting across R₁ & R₂! Ammeter reads 90.0 mA.',
    liveActionAr: 'تم توصيل اللوحة الزرقاء على التوازي مثل الكشكول — شاهد تفرع التيار في الأسلاك وقراءة الأميتر 90.0 mA والفولتميتر 6.00 V!',
  },
  o_series_compare: {
    titleEn: 'Series Resistors (100 Ω + 200 Ω at 6 V)',
    descEn: 'Same 6 V supply, but resistances add to 300 Ω so total current drops to 20.0 mA.',
    liveActionEn: '3D board rewired in SERIES with the amber bridge jumper! Ammeter drops to 20.0 mA while Voltmeter stays 6.00 V.',
    liveActionAr: 'تم إعادة توصيل الأسلاك على التوالي بالسلك البرتقالي — انخفض التيار على الأميتر إلى 20.0 mA لأن المقاومة أصبحت 300 Ω!',
  },
  o_single_ohm: {
    titleEn: "Single Resistor Ohm's Law (R₁ = 150 Ω)",
    descEn: 'Direct V = I·R verification with R₂ disconnected and V–I slope = 150 Ω.',
    liveActionEn: 'R₂ lifted off the active circuit; single-loop current flows through R₁ = 150 Ω.',
    liveActionAr: 'تم فصل المقاومة الثانية وقياس مقاومة واحدة R₁ = 150 Ω لتحقيق العلاقة الخطية V = I·R.',
  },
};

export const BILINGUAL_EXAMS: Record<string, BilingualExamText> = {
  exam_v_1: {
    promptEn: 'Read the cylinder diameter shown on the 3D Vernier Caliper (in mm):',
    hintEn: 'Read whole millimeters left of the vernier zero, then add (coinciding division × 0.05 mm).',
  },
  exam_v_2: {
    promptEn: 'Calculate the cylinder RADIUS (r = D / 2) in mm from the current caliper reading:',
    hintEn: 'Read total diameter D first, then divide by 2!',
  },
  exam_m_1: {
    promptEn: 'Read the specimen thickness on the Micrometer (in mm) — check the lower 0.5 mm mark!',
    hintEn: 'Look right below the horizontal datum line before the thimble edge.',
  },
  exam_m_2: {
    promptEn: 'Read the iron wire diameter clamped in the Micrometer (in mm):',
    hintEn: 'Notice there is NO lower 0.5 mm tick visible after 4 mm.',
  },
  exam_h_1: {
    promptEn: 'A 100 g mass stretches the spring from x₀ = 8.50 cm to x = 12.42 cm. Calculate spring constant k (N/m):',
    hintEn: 'F_W = 0.100 × 9.8 = 0.98 N; convert Δx = 3.92 cm to 0.0392 m; k = F_W / Δx.',
  },
  exam_p_1: {
    promptEn: 'The simple pendulum is set to L = 86 cm. Calculate the oscillation period T (in seconds):',
    hintEn: 'Use T = 2π√(L/g) with L = 0.86 m and g = 9.81 m/s².',
  },
  exam_d_1: {
    promptEn: 'Plates have D = 200 mm, separation d = 2.5 mm, and meter reading C = 0.668 nF. Calculate dielectric constant k:',
    hintEn: 'A = π(0.10)² = 0.031416 m²; k = (C × 10⁻⁹ × d × 10⁻³) / (8.854 × 10⁻¹² × A).',
  },
  exam_o_1: {
    promptEn: 'R₁ = 100 Ω and R₂ = 200 Ω are wired in PARALLEL at V = 6.00 V with Ammeter I = 90.0 mA. Find R_eq (Ω):',
    hintEn: 'Convert 90.0 mA to 0.090 A, then R_eq = V / I (or use R₁·R₂ / (R₁+R₂)).',
  },
  exam_o_2: {
    promptEn: 'R₁ = 150 Ω and R₂ = 220 Ω are wired in SERIES at V = 7.40 V. Calculate Ammeter current I (in mA):',
    hintEn: 'Find R_s = R₁ + R₂, compute I = V / R_s in Amperes, then multiply by 1000 for mA.',
  },
};
