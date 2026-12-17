import {
  Activity,
  ArrowUpRight,
  Clock,
  Cpu,
  Crosshair,
  Gauge,
  Video,
  Zap,
} from 'lucide-react';
import { QUESTION_BANK } from '../data/questionBank';
import { computeMasterySummary } from '../physics/quizEngine';
import type { ExperimentId, PlayerProgress } from '../physics/types';
import { hasLabVideo, type VideoExperimentId } from './LabVideoPlayer';

interface TitleOverlayProps {
  progress: PlayerProgress;
  onSelectExperiment: (id: ExperimentId) => void;
  onOpenLabVideo?: (id: VideoExperimentId) => void;
  onPrefetchBench?: () => void;
}

interface HubCardSpec {
  id: string;
  number: string;
  titleEn: string;
  titleAr: string;
  formula: string;
  primaryStation: ExperimentId;
  icon: typeof Crosshair;
  accentText: string;
  accentIconBg: string;
  accentHoverBorder: string;
}

const HUB_CARDS: HubCardSpec[] = [
  {
    id: 'exp-01a',
    number: '01-A',
    titleEn: 'Vernier Caliper',
    titleAr: 'القدمة ذات الورنية',
    formula: 'TR = MSR + (VSR × LC)',
    primaryStation: 'vernier',
    icon: Crosshair,
    accentText: 'text-blue-400',
    accentIconBg: 'bg-blue-500/12 text-blue-400 border-blue-500/25',
    accentHoverBorder: 'hover:border-blue-500/60',
  },
  {
    id: 'exp-01b',
    number: '01-B',
    titleEn: 'Micrometer Screw Gauge',
    titleAr: 'الميكرومتر الدقيق',
    formula: 'TR = Sleeve + (Thimble × 0.01)',
    primaryStation: 'micrometer',
    icon: Gauge,
    accentText: 'text-sky-400',
    accentIconBg: 'bg-sky-500/12 text-sky-400 border-sky-500/25',
    accentHoverBorder: 'hover:border-sky-500/60',
  },
  {
    id: 'exp-02',
    number: '02',
    titleEn: "Hooke's Law",
    titleAr: 'قانون هوك وثابت الزنبرك',
    formula: 'F = k · Δx',
    primaryStation: 'hooke',
    icon: Activity,
    accentText: 'text-emerald-400',
    accentIconBg: 'bg-emerald-500/12 text-emerald-400 border-emerald-500/25',
    accentHoverBorder: 'hover:border-emerald-500/60',
  },
  {
    id: 'exp-03',
    number: '03',
    titleEn: 'Simple Pendulum',
    titleAr: 'البندول البسيط وعجلة الجاذبية',
    formula: 'T = 2π √(L / g)',
    primaryStation: 'pendulum',
    icon: Clock,
    accentText: 'text-amber-400',
    accentIconBg: 'bg-amber-500/12 text-amber-400 border-amber-500/25',
    accentHoverBorder: 'hover:border-amber-500/60',
  },
  {
    id: 'exp-04',
    number: '04',
    titleEn: 'Dielectric Constant',
    titleAr: 'ثابت العزل الكهربائي للمكثف',
    formula: 'k = C / C₀',
    primaryStation: 'dielectric',
    icon: Cpu,
    accentText: 'text-violet-400',
    accentIconBg: 'bg-violet-500/12 text-violet-400 border-violet-500/25',
    accentHoverBorder: 'hover:border-violet-500/60',
  },
  {
    id: 'exp-05',
    number: '05',
    titleEn: "Ohm's Law & Circuits",
    titleAr: 'قانون أوم وتوصيل المقاومات',
    formula: 'V = I · R_eq',
    primaryStation: 'ohm',
    icon: Zap,
    accentText: 'text-cyan-400',
    accentIconBg: 'bg-cyan-500/12 text-cyan-400 border-cyan-500/25',
    accentHoverBorder: 'hover:border-cyan-500/60',
  },
];

export function TitleOverlay({
  progress,
  onSelectExperiment,
  onOpenLabVideo,
  onPrefetchBench,
}: TitleOverlayProps) {
  const mastery = computeMasterySummary(QUESTION_BANK, {
    vernier: progress.stations.vernier.examPassedIds,
    micrometer: progress.stations.micrometer.examPassedIds,
    hooke: progress.stations.hooke.examPassedIds,
    pendulum: progress.stations.pendulum.examPassedIds,
    dielectric: progress.stations.dielectric.examPassedIds,
    ohm: progress.stations.ohm.examPassedIds,
  });

  return (
    <div className="fixed inset-0 z-20 w-full overflow-y-auto overflow-x-hidden lab-scroll bg-[#070b14]">
      {/* Subtle studio glow + engineering dot grid */}
      <div
        className="pointer-events-none fixed inset-0 lab-dot-grid opacity-50"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[400px] fx-ambient-breathe"
        style={{
          background:
            'radial-gradient(ellipse 65% 60% at 50% -10%, rgba(37, 99, 235, 0.28), rgba(6, 182, 212, 0.08) 45%, rgba(7, 11, 20, 0) 75%)',
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto flex min-h-full w-full max-w-5xl flex-col justify-center px-4 py-6 sm:px-8 sm:py-8">
        {/* Top University Logo + Creator Signature */}
        <header className="mb-6 sm:mb-8 flex flex-wrap items-center justify-between gap-4 fx-fade-up">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src="/assets/aistudio/IMG_20261217_214844_216d8683.jpg"
              alt="University of East Capital logo"
              width={64}
              height={64}
              decoding="async"
              fetchPriority="high"
              className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-full object-cover ring-2 ring-indigo-400/45 shadow-lg shadow-indigo-950/60"
            />
            <div className="min-w-0">
              <div className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.14em] text-cyan-400 uppercase truncate">
                University of East Capital
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                Physics Lab{' '}
                <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-blue-500 bg-clip-text text-transparent">
                  3D
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="font-mono text-xs sm:text-sm font-bold tracking-wide text-slate-200">
              made by shady as always
            </span>
            <img
              src="/assets/shady-sticker.webp"
              alt="Shady sticker"
              width={44}
              height={44}
              decoding="async"
              fetchPriority="high"
              className="h-11 w-11 shrink-0 rounded-xl border-2 border-white object-cover object-top shadow-lg shadow-black/60 -rotate-6 transition-transform duration-200 hover:rotate-0 hover:scale-110"
            />
          </div>
        </header>

        {/* 6 Clean Standalone Experiment Cards — 1 col mobile, 2 cols tablet, 3×2 Bento on desktop */}
        <div className="grid w-full grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {HUB_CARDS.map((card, idx) => {
            const Icon = card.icon;
            const stMastery = mastery.byExperiment[card.primaryStation];
            const cardTotal = stMastery.total;
            const cardPassed = stMastery.passed;
            const hasVideo = hasLabVideo(card.primaryStation);

            return (
              <div
                key={card.id}
                role="button"
                tabIndex={0}
                data-start={idx === 0 ? 'true' : undefined}
                onMouseEnter={onPrefetchBench}
                onTouchStart={onPrefetchBench}
                onFocus={onPrefetchBench}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
                  e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
                }}
                onClick={() => onSelectExperiment(card.primaryStation)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectExperiment(card.primaryStation);
                  }
                }}
                style={{ animationDelay: `${25 + idx * 25}ms` }}
                className={`fx-fade-up fx-spotlight-card group relative flex min-w-0 flex-col justify-between rounded-2xl border border-slate-800/90 bg-[#0c1322] p-5 transition-all duration-200 hover:-translate-y-1 hover:bg-[#10192d] hover:shadow-xl hover:shadow-blue-950/35 active:scale-[0.985] ${card.accentHoverBorder} cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500`}
              >
                <div className="min-w-0">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${card.accentIconBg}`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <span
                        className={`font-mono text-xs font-bold tracking-wider ${card.accentText}`}
                      >
                        LAB {card.number}
                      </span>
                    </div>

                    <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-600 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-slate-200" />
                  </div>

                  <h2 className="text-lg font-bold tracking-tight text-white">
                    {card.titleEn}
                  </h2>
                  <p dir="rtl" className="mt-0.5 font-ar text-xs text-slate-400 text-right">
                    {card.titleAr}
                  </p>

                  {hasVideo && onOpenLabVideo && (
                    <div className="mt-3.5 flex flex-wrap gap-2">
                      <button
                        type="button"
                        aria-label={`Watch ${card.titleEn} Lab Video`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (hasLabVideo(card.primaryStation)) {
                            onOpenLabVideo(card.primaryStation);
                          }
                        }}
                        className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/12 px-3 font-mono text-xs font-bold text-emerald-300 transition-colors hover:border-emerald-400 hover:bg-emerald-500 hover:text-slate-950 cursor-pointer"
                      >
                        <Video className="w-3.5 h-3.5 shrink-0" />
                        <span>Lab Video</span>
                        <span dir="rtl" className="font-ar font-semibold">
                          · فيديو شرح
                        </span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 font-mono text-xs tabular-nums">
                  <span className="font-semibold text-slate-300 truncate">
                    {card.formula}
                  </span>
                  <span
                    className={`shrink-0 ${
                      cardPassed === cardTotal
                        ? 'text-emerald-400 font-bold'
                        : 'text-slate-400'
                    }`}
                  >
                    {cardPassed}/{cardTotal} Qs
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Creator Signature + Sticker */}
        <footer className="mt-8 flex items-center justify-center gap-3.5">
          <span className="font-mono text-sm font-bold tracking-wide text-slate-200">
            made by shady as always
          </span>
          <img
            src="/assets/shady-sticker.webp"
            alt="Shady sticker"
            width={56}
            height={56}
            loading="lazy"
            decoding="async"
            className="h-14 w-14 shrink-0 rounded-2xl border-[3px] border-white object-cover object-top shadow-lg shadow-black/60 -rotate-6 transition-transform duration-200 hover:rotate-0 hover:scale-105"
          />
        </footer>
      </div>
    </div>
  );
}
