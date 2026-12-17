import { DIELECTRIC_MATERIALS, HOOKE_SPRINGS } from '../data/experiments';
import {
  calculateCapacitorMetrics,
  calculateCylinderMetrics,
  calculateHookePoint,
  calculateMicrometerReading,
  calculateOhmCircuit,
  calculatePendulumPeriod,
  calculateVernierReading,
} from '../physics/calculations';
import type { ExperimentId, LabSimState } from '../physics/types';

interface LiveFormulaIntuitionProps {
  experimentId: ExperimentId;
  simState: LabSimState;
}

/**
 * Live Substituted Equation + Physical Cause-and-Effect Intuition Card.
 * Updates instantaneously as the student manipulates the 3D apparatus so they SEE
 * the math and the underlying physics react together in real time.
 */
export function LiveFormulaIntuition({
  experimentId,
  simState,
}: LiveFormulaIntuitionProps) {
  if (experimentId === 'vernier') {
    const v = calculateVernierReading(simState.vernierMm, 0.05);
    const liveCyl = calculateCylinderMetrics(Math.max(0.1, v.totalMm), 55.9);
    return (
      <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">Live Equation · المعادلة اللحظية</span>
          <span className="font-mono text-[11px] text-cyan-400 tabular-nums">
            r = {(v.totalMm / 2).toFixed(2)} mm
          </span>
        </div>

        <div className="rounded-lg bg-[#070b14] border border-slate-800/80 px-3 py-2 font-mono text-xs tabular-nums leading-relaxed">
          <span className="text-slate-400">TR = </span>
          <span className="text-cyan-400 font-bold">{v.mainScaleMm}.00</span>
          <span className="text-slate-400"> + (</span>
          <span className="text-emerald-400 font-bold">{v.vernierDivision}</span>
          <span className="text-slate-400"> × 0.05) = </span>
          <span className="text-white font-extrabold">{v.totalMm.toFixed(2)} mm</span>
        </div>

        <div className="text-xs text-slate-300 leading-relaxed">
          {v.vernierDivision === 0
            ? 'Vernier zero aligns directly on a whole millimeter tick — fractional reading is 0.00 mm.'
            : `Jaw moved ${v.vernierFractionMm.toFixed(2)} mm past ${v.mainScaleMm} mm, bringing tick #${v.vernierDivision} into perfect alignment.`}
        </div>
        <div dir="rtl" className="font-ar text-xs text-cyan-200/90 leading-relaxed">
          {v.vernierDivision === 0
            ? `صفر الورنية منطبق تماماً على شرطة ${v.mainScaleMm} mm — إذن الكسر العشري يساوي صفر.`
            : `الفك تخطى ${v.mainScaleMm} mm بمقدار ${v.vernierFractionMm.toFixed(2)} mm فانطبقت الشرطة رقم ${v.vernierDivision}. (محيط القاعدة لو D=${v.totalMm.toFixed(1)}mm هو ${liveCyl.circumferenceMm.toFixed(1)} mm)`}
        </div>
      </div>
    );
  }

  if (experimentId === 'micrometer') {
    const m = calculateMicrometerReading(simState.micrometerMm);
    return (
      <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">Live Equation · كاشف النصف مليمتر</span>
          <span
            className={`font-mono text-[11px] font-bold tabular-nums ${
              m.hasHalfMm ? 'text-amber-400' : 'text-slate-400'
            }`}
          >
            {m.hasHalfMm ? '0.50 mm Tick: VISIBLE' : '0.50 mm Tick: Hidden'}
          </span>
        </div>

        <div className="rounded-lg bg-[#070b14] border border-slate-800/80 px-3 py-2 font-mono text-xs tabular-nums leading-relaxed">
          <span className="text-cyan-400 font-bold">{m.sleeveWholeMm}.00</span>
          <span className="text-slate-400"> + </span>
          <span className={m.hasHalfMm ? 'text-amber-400 font-bold' : 'text-slate-500'}>
            {m.hasHalfMm ? '0.50' : '0.00'}
          </span>
          <span className="text-slate-400"> + (</span>
          <span className="text-emerald-400 font-bold">
            {String(m.thimbleDivision).padStart(2, '0')}
          </span>
          <span className="text-slate-400"> × 0.01) = </span>
          <span className="text-white font-extrabold">{m.totalMm.toFixed(2)} mm</span>
        </div>

        <div className="text-xs text-slate-300 leading-relaxed">
          {m.hasHalfMm
            ? `Second half-turn (${m.revolutions.toFixed(2)} revs): lower 0.50 mm tick is exposed past ${m.sleeveWholeMm} mm — do NOT forget +0.50!`
            : `First half-turn (${m.revolutions.toFixed(2)} revs): lower 0.50 mm tick is still covered by the thimble edge.`}
        </div>
        <div dir="rtl" className="font-ar text-xs text-cyan-200/90 leading-relaxed">
          {m.hasHalfMm
            ? `انتبه! الشرطة السفلية (0.50 mm) ظاهرة بعد ${m.sleeveWholeMm} mm — لازم نجمع 0.50 قبل إضافة شرطة الجلبة (${m.thimbleDivision}).`
            : `الشرطة السفلية لسه مختفية تحت الجلبة — اجمع ${m.sleeveWholeMm}.00 + 0.${String(m.thimbleDivision).padStart(2, '0')} مباشرة.`}
        </div>
      </div>
    );
  }

  if (experimentId === 'hooke') {
    const sp = HOOKE_SPRINGS.find((s) => s.id === simState.hookeSpringId) ?? HOOKE_SPRINGS[0];
    const pt = calculateHookePoint(simState.hookeMassGrams, sp.x0Cm, sp.kNPerM);
    const energyMj = 0.5 * sp.kNPerM * pt.deltaXMeters * pt.deltaXMeters * 1000;
    const stretchPct = Math.min(100, (pt.deltaXCm / 10.5) * 100);

    return (
      <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">Live Equilibrium · اتزان الزنبرك</span>
          <span className="font-mono text-[11px] text-amber-400 tabular-nums">
            U = {energyMj.toFixed(1)} mJ
          </span>
        </div>

        <div className="rounded-lg bg-[#070b14] border border-slate-800/80 px-3 py-2 font-mono text-xs tabular-nums leading-relaxed">
          <span className="text-cyan-400 font-bold">{pt.forceN.toFixed(3)} N</span>
          <span className="text-slate-400"> = </span>
          <span className="text-amber-400 font-bold">{sp.kNPerM.toFixed(1)} N/m</span>
          <span className="text-slate-400"> × </span>
          <span className="text-emerald-400 font-bold">{pt.deltaXMeters.toFixed(4)} m</span>
        </div>

        {/* Visual elastic stretch meter */}
        <div className="space-y-1">
          <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
            <span>Δx = {pt.positionCm.toFixed(2)} − {sp.x0Cm.toFixed(1)} = {pt.deltaXCm.toFixed(2)} cm</span>
            <span>Elastic Energy ½kΔx²</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all duration-200"
              style={{ width: `${stretchPct}%` }}
            />
          </div>
        </div>

        <div dir="rtl" className="font-ar text-xs text-cyan-200/90 leading-relaxed">
          {simState.hookeMassGrams === 0
            ? `بدون أثقال: الزنبرك عند موضعه الابتدائي x₀ = ${sp.x0Cm.toFixed(1)} cm والاستطالة Δx = 0.`
            : `الوزن ${pt.forceN.toFixed(3)} N يتزن مع قوة إرجاع الزنبرك، ويخزّن طاقة وضع مرنة ${energyMj.toFixed(1)} mJ داخل اللفات.`}
        </div>
      </div>
    );
  }

  if (experimentId === 'pendulum') {
    const p = calculatePendulumPeriod(simState.pendulumLengthCm);
    return (
      <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">Live Harmonic Law · معادلة البندول</span>
          <span className="font-mono text-[11px] text-emerald-400 tabular-nums">
            t₁₀ = {p.tenOscillationsS.toFixed(2)} s
          </span>
        </div>

        <div className="rounded-lg bg-[#070b14] border border-slate-800/80 px-3 py-2 font-mono text-xs tabular-nums leading-relaxed">
          <span className="text-slate-400">T = 2π √(</span>
          <span className="text-cyan-400 font-bold">{p.lengthM.toFixed(2)}</span>
          <span className="text-slate-400"> / 9.81) = </span>
          <span className="text-white font-extrabold">{p.periodS.toFixed(3)} s</span>
          <span className="text-slate-500"> · T² = {p.tSquaredS2.toFixed(2)}</span>
        </div>

        <div className="text-xs text-slate-300 leading-relaxed">
          Bob mass ({simState.pendulumMassGrams} g) cancels out completely! Only √L and gravity g set the rhythm ({p.frequencyHz.toFixed(2)} Hz).
        </div>
        <div dir="rtl" className="font-ar text-xs text-cyan-200/90 leading-relaxed">
          لاحظ أن الكتلة ({simState.pendulumMassGrams} g) لا تظهر في المعادلة أصلاً! غيّرها بين 40g و 80g و 120g وستجد T ثابتاً عند {p.periodS.toFixed(3)} s.
        </div>
      </div>
    );
  }

  if (experimentId === 'dielectric') {
    const mat =
      DIELECTRIC_MATERIALS.find((m) => m.id === simState.dielectricMaterialId) ??
      DIELECTRIC_MATERIALS[2];
    const c = calculateCapacitorMetrics(
      simState.capacitorDiameterMm,
      simState.capacitorSeparationMm,
      mat.k,
      simState.dielectricInserted
    );
    const fieldStrengthPct = Math.round((1 / c.effectiveK) * 100);

    return (
      <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-200">Live Field &amp; Capacitance · تأثير العازل</span>
          <span className="font-mono text-[11px] text-amber-400 tabular-nums">
            E = {fieldStrengthPct}% of E₀
          </span>
        </div>

        <div className="rounded-lg bg-[#070b14] border border-slate-800/80 px-3 py-2 font-mono text-xs tabular-nums leading-relaxed">
          <span className="text-slate-400">C = </span>
          <span className="text-amber-400 font-bold">{c.computedK.toFixed(1)}</span>
          <span className="text-slate-400"> × </span>
          <span className="text-cyan-400 font-bold">{c.c0NanoF.toFixed(4)} nF</span>
          <span className="text-slate-400"> = </span>
          <span className="text-emerald-400 font-extrabold">{c.cNanoF.toFixed(4)} nF</span>
        </div>

        <div className="text-xs text-slate-300 leading-relaxed">
          {simState.dielectricInserted
            ? `${mat.nameEn} dipoles weaken internal E-field to 1/${c.computedK.toFixed(1)} of air, multiplying charge storage ${c.computedK.toFixed(1)}×.`
            : 'Air gap only (k = 1.00) — baseline capacitance C₀. Insert a slab to watch C jump!'}
        </div>
        <div dir="rtl" className="font-ar text-xs text-cyan-200/90 leading-relaxed">
          {simState.dielectricInserted
            ? `استقطاب جزيئات ${mat.nameAr} يضعف المجال الداخلي إلى ${fieldStrengthPct}% فيرفع السعة ${c.computedK.toFixed(1)} أضعاف الهواء!`
            : `الهواء فقط بين اللوحين (C₀ = ${c.c0NanoF.toFixed(4)} nF). أدخل الشريحة لمشاهدة القفزة اللحظية!`}
        </div>
      </div>
    );
  }

  // Ohm's Law & Series/Parallel
  const ohm = calculateOhmCircuit(
    simState.ohmVoltageV,
    simState.ohmR1Ohm,
    simState.ohmR2Ohm,
    simState.ohmMode,
    simState.ohmPowerOn
  );
  const share1Pct =
    simState.ohmMode === 'parallel' && ohm.totalCurrentMa > 0
      ? Math.round((ohm.i1Ma / ohm.totalCurrentMa) * 100)
      : simState.ohmMode === 'series' && ohm.voltageV > 0
      ? Math.round((ohm.v1 / ohm.voltageV) * 100)
      : 100;

  return (
    <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-bold text-slate-200">Live Circuit Intuition · تحليل الدائرة</span>
        <span className="font-mono text-[11px] text-amber-400 tabular-nums">
          P = {ohm.powerMw.toFixed(0)} mW
        </span>
      </div>

      <div className="rounded-lg bg-[#070b14] border border-slate-800/80 px-3 py-2 font-mono text-xs tabular-nums leading-relaxed">
        <span className="text-slate-400">I = </span>
        <span className="text-cyan-400 font-bold">{ohm.voltageV.toFixed(2)} V</span>
        <span className="text-slate-400"> / </span>
        <span className="text-amber-400 font-bold">{ohm.rEqOhm.toFixed(2)} Ω</span>
        <span className="text-slate-400"> = </span>
        <span className="text-emerald-400 font-extrabold">{ohm.totalCurrentMa.toFixed(1)} mA</span>
      </div>

      {simState.ohmMode !== 'single' && ohm.powerOn && ohm.voltageV > 0 && (
        <div className="space-y-1">
          <div className="flex justify-between font-mono text-[11px] text-slate-400 tabular-nums">
            <span>
              {simState.ohmMode === 'parallel'
                ? `Current Split: I₁ ${ohm.i1Ma.toFixed(0)}mA (${share1Pct}%)`
                : `Voltage Split: V₁ ${ohm.v1.toFixed(2)}V (${share1Pct}%)`}
            </span>
            <span>
              {simState.ohmMode === 'parallel'
                ? `I₂ ${ohm.i2Ma.toFixed(0)}mA (${100 - share1Pct}%)`
                : `V₂ ${ohm.v2.toFixed(2)}V (${100 - share1Pct}%)`}
            </span>
          </div>
          <div className="flex h-2 w-full rounded-full overflow-hidden bg-slate-800">
            <div
              className="bg-blue-500 transition-all duration-200"
              style={{ width: `${share1Pct}%` }}
            />
            <div
              className="bg-cyan-400 transition-all duration-200"
              style={{ width: `${100 - share1Pct}%` }}
            />
          </div>
        </div>
      )}

      <div dir="rtl" className="font-ar text-xs text-cyan-200/90 leading-relaxed">
        {!ohm.powerOn
          ? 'مفتاح الطاقة مغلق (AC OFF) — لا يمر تيار في الدائرة.'
          : simState.ohmMode === 'parallel'
          ? `توازي: الجهد ثابت (${ohm.voltageV.toFixed(1)} V) والتيار يتجزأ عكسياً مع المقاومة (${ohm.i1Ma.toFixed(0)} + ${ohm.i2Ma.toFixed(0)} = ${ohm.totalCurrentMa.toFixed(0)} mA).`
          : simState.ohmMode === 'series'
          ? `توالي: التيار ثابت (${ohm.totalCurrentMa.toFixed(1)} mA) والجهد يتوزع طردياً (${ohm.v1.toFixed(2)} V + ${ohm.v2.toFixed(2)} V = ${ohm.voltageV.toFixed(2)} V).`
          : `مقاومة منفردة R₁ = ${ohm.r1Ohm} Ω: العلاقة خطية مباشرة بين الجهد والتيار.`}
      </div>
    </div>
  );
}
