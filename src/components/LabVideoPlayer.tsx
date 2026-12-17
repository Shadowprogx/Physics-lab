import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Clapperboard,
  ExternalLink,
  Gauge,
  LineChart,
  Play,
  RotateCw,
  SlidersHorizontal,
  Youtube,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { BOOK_EXAMPLES, EXPERIMENT_YOUTUBE_LINKS } from '../data/experiments';
import type { CameraPreset, ExperimentId, LabSimState } from '../physics/types';

export type VideoExperimentId = 'hooke' | 'ohm';

export function hasLabVideo(id: ExperimentId): id is VideoExperimentId {
  return id === 'hooke' || id === 'ohm';
}

interface VideoChapter {
  id: string;
  sec: number;
  timeLabel: string;
  titleEn: string;
  titleAr: string;
  noteAr: string;
  demoLabel?: string;
  demoState?: Partial<LabSimState>;
  demoCamera?: CameraPreset;
  openGraphAfter?: boolean;
}

interface LabVideoConfig {
  badgeEn: string;
  titleEn: string;
  subtitleAr: string;
  defaultDurationLabel: string;
  src: string;
  poster: string;
  accentClass: string;
  chapters: VideoChapter[];
}

const HOOKE_TABLE_EXAMPLE = BOOK_EXAMPLES.hooke[0];
const OHM_PARALLEL_EXAMPLE = BOOK_EXAMPLES.ohm[0];

const LAB_VIDEO_CONFIGS: Record<VideoExperimentId, LabVideoConfig> = {
  hooke: {
    badgeEn: 'LAB 02 VIDEO',
    titleEn: "Hooke's Law — Lab Walkthrough",
    subtitleAr: '',
    defaultDurationLabel: '06:39',
    src: '/assets/aistudio/VID-20261217-WA0024_03c81913.mp4',
    poster: '/assets/hooke-video-poster.webp',
    accentClass: 'border-emerald-500/35 from-emerald-950/45',
    chapters: [
      {
        id: 'intro-k',
        sec: 7,
        timeLabel: '00:07',
        titleEn: "Intro: Hooke's Law & Spring Constant k",
        titleAr: 'مقدمة قانون هوك وثابت المرونة k',
        noteAr: 'كل زنبرك يقاوم التغير في طوله ويحاول الرجوع لطوله الأصلي بقوة استرجاع.',
      },
      {
        id: 'minus-sign',
        sec: 28,
        timeLabel: '00:28',
        titleEn: 'Why F = −k · Δl Has a Minus Sign',
        titleAr: 'سبب الإشارة السالبة في القانون F = -kΔl',
        noteAr: 'الإشارة السالبة تعني أن قوة استرجاع الزنبرك عكس اتجاه الاستطالة دائماً.',
        demoLabel: '100g 3D',
        demoState: { hookeSpringId: 'lab_manual', hookeMassGrams: 100 },
        demoCamera: 'overview',
      },
      {
        id: 'measure-x0',
        sec: 58,
        timeLabel: '00:58',
        titleEn: 'Measuring Initial Length x₀ (No Mass)',
        titleAr: 'قياس الطول الأصلي x₀ بدون أثقال',
        noteAr: 'قبل تعليق أي كتلة نقرأ موضع الزنبرك الابتدائي x₀ (حوالي 9 سم) على المسطرة.',
        demoLabel: '0g (x₀)',
        demoState: { hookeSpringId: 'lab_manual', hookeMassGrams: 0 },
        demoCamera: 'closeup',
      },
      {
        id: 'hang-weights',
        sec: 68,
        timeLabel: '01:08',
        titleEn: 'Hanging 20g → 160g Weights Step-by-Step',
        titleAr: 'تعليق الأثقال من 20g حتى 160g تدريجياً',
        noteAr: 'نضيف 20 جرام كل مرة ونأخذ القراءة xₙ من نفس النقطة المرجعية على الزنبرك.',
        demoLabel: '80g 3D',
        demoState: { hookeSpringId: 'lab_manual', hookeMassGrams: 80 },
        demoCamera: 'overview',
      },
      {
        id: 'fill-table',
        sec: 140,
        timeLabel: '02:20',
        titleEn: 'Lab Sheet Table: Calculating Δx = xₙ − x₀',
        titleAr: 'ملء جدول المعمل وحساب الاستطالة Δx',
        noteAr: 'نطرح الطول الابتدائي x₀ من كل قراءة xₙ ثم نحوّل الاستطالة للمتر قبل الرسم.',
      },
      {
        id: 'weight-force',
        sec: 200,
        timeLabel: '03:20',
        titleEn: 'Computing Weight Force F_W = m · g',
        titleAr: 'حساب قوة الوزن F_W = m · g',
        noteAr: 'نحوّل الكتلة من جرام إلى كيلوجرام (÷ 1000) ونضرب في عجلة الجاذبية 9.8.',
        demoLabel: '160g Max',
        demoState: { hookeSpringId: 'lab_manual', hookeMassGrams: 160 },
        demoCamera: 'closeup',
      },
      {
        id: 'plot-graph',
        sec: 234,
        timeLabel: '03:54',
        titleEn: 'Plotting Best-Fit Line (F vs Δl)',
        titleAr: 'رسم العلاقة البيانية F مع Δl من نقطة الأصل',
        noteAr: 'نرسم أفضل خط مستقيم يمر بنقطة الأصل (0,0) ويتوسط النقاط بدقة.',
        demoLabel: 'Plot Graph',
        demoState: HOOKE_TABLE_EXAMPLE?.applyState,
        demoCamera: 'overview',
        openGraphAfter: true,
      },
      {
        id: 'slope-k',
        sec: 285,
        timeLabel: '04:45',
        titleEn: 'Finding Slope = ΔF / Δl = k',
        titleAr: 'حساب الميل من نقطتين على الخط = k',
        noteAr: 'نختار نقطتين واقعين على الخط المستقيم نفسه لحساب الميل واستخراج ثابت الزنبرك k.',
      },
      {
        id: 'quick-summary',
        sec: 343,
        timeLabel: '05:43',
        titleEn: 'Fast Complete Viva Summary',
        titleAr: 'ملخص سريع للتجربة كاملة قبل الامتحان',
        noteAr: 'مراجعة نهائية سريعة للخطوات والجدول والمنحنى وحساب k في دقيقة واحدة.',
      },
    ],
  },
  ohm: {
    badgeEn: 'LAB 05 VIDEO',
    titleEn: "Ohm's Law Circuit — Lab Walkthrough",
    subtitleAr: '',
    defaultDurationLabel: '06:54',
    src: '/assets/aistudio/VID-20261217-WA0023_903372a7.mp4',
    poster: '/assets/ohm-video-poster.webp',
    accentClass: 'border-cyan-500/35 from-cyan-950/45',
    chapters: [
      {
        id: 'ohm-parallel-intro',
        sec: 0,
        timeLabel: '00:00',
        titleEn: 'Why Connect Two Resistors in Parallel?',
        titleAr: 'ليه بنوصل مقاومتين على التوازي (تقليل R_eq)',
        noteAr: 'توصيل المقاومتين على التوازي يقلل المقاومة المكافئة الكلية ويزيد التيار المار في الدائرة.',
        demoLabel: 'Parallel 3D',
        demoState: {
          ohmMode: 'parallel',
          ohmVoltageV: 6,
          ohmR1Ohm: 100,
          ohmR2Ohm: 200,
          ohmPowerOn: true,
        },
        demoCamera: 'overview',
      },
      {
        id: 'ohm-nodes',
        sec: 26,
        timeLabel: '00:26',
        titleEn: 'Circuit Board Nodes & Placing Resistors',
        titleAr: 'تركيب المقاومتين على البوردة (كل مربع Node)',
        noteAr: 'كل مربع أزرق على البوردة يمثل نقطة توصيل (Node) واحدة متصلة ببعضها داخلياً.',
      },
      {
        id: 'ohm-vcc-gnd',
        sec: 53,
        timeLabel: '00:53',
        titleEn: 'Wiring VCC (Red) & Ground (Black)',
        titleAr: 'توصيل الطرف الموجب VCC والأرضي GND بالمقاومات',
        noteAr: 'نصل سلك الـ VCC الأحمر بطرف المقاومات وسلك الـ Ground الأسود بالطرف المقابل.',
      },
      {
        id: 'ohm-jumper',
        sec: 85,
        timeLabel: '01:25',
        titleEn: 'Linking Resistors Together in Parallel',
        titleAr: 'ربط المقاومتين معاً بسلك التوصيل على التوازي',
        noteAr: 'نربط طرفي المقاومتين ببعضهما بسلكين عشان يكون ليهم نفس نقطتي البداية والنهاية.',
      },
      {
        id: 'ohm-voltmeter',
        sec: 98,
        timeLabel: '01:38',
        titleEn: 'Voltmeter (Parallel) & DT-9205A Dial Modes',
        titleAr: 'توصيل الفولتميتر على التوازي وفهم بكر الأفوميتر',
        noteAr: 'الفولتميتر يتوصل على التوازي مع المقاومات، وبكرة الأفوميتر تحدد القياس: V للفولت و A للأمبير و Ω للأوم.',
        demoLabel: 'Zoom Meters',
        demoState: {
          ohmMode: 'parallel',
          ohmVoltageV: 4,
          ohmR1Ohm: 100,
          ohmR2Ohm: 200,
          ohmPowerOn: true,
        },
        demoCamera: 'closeup',
      },
      {
        id: 'ohm-com-ports',
        sec: 147,
        timeLabel: '02:27',
        titleEn: 'Voltmeter Ports: COM (Black) & VΩ (Red)',
        titleAr: 'مخارج الفولتميتر: الأسود في COM والأحمر في VΩ',
        noteAr: 'لقياس فرق الجهد نضع الطرف الأسود في COM والأحمر في فتحة VΩ.',
      },
      {
        id: 'ohm-ammeter',
        sec: 165,
        timeLabel: '02:45',
        titleEn: 'Ammeter in Series & Switching Red to mA Port',
        titleAr: 'توصيل الأميتر على التوالي ونقل السلك الأحمر لـ mA',
        noteAr: 'الأميتر يتوصل على التوالي داخل مسار التيار، ولازم ننقل السلك الأحمر لفتحة mA قبل القياس.',
        demoLabel: 'Series Mode',
        demoState: {
          ohmMode: 'series',
          ohmVoltageV: 6,
          ohmR1Ohm: 100,
          ohmR2Ohm: 200,
          ohmPowerOn: true,
        },
        demoCamera: 'overview',
      },
      {
        id: 'ohm-ranges',
        sec: 246,
        timeLabel: '04:06',
        titleEn: 'Power Supply & Dial Ranges (20V & 200mA)',
        titleAr: 'توصيل الباور سبلاي وضبط البكرة على 20V و 200mA',
        noteAr: 'في الامتحان ثبت مؤشر الفولتميتر على 20V ومؤشر الأميتر على 200mA لتجنب أي خطأ في المدى.',
      },
      {
        id: 'ohm-readings',
        sec: 271,
        timeLabel: '04:31',
        titleEn: 'Varying Voltage (2V, 4V, 6V...) & V–I Table',
        titleAr: 'تغيير الجهد (2V، 4V، 6V...) وتسجيل جدول V و I',
        noteAr: 'نغيّر الجهد تدريجياً بمقدار 2 فولت كل مرة ونسجل قراءة الفولتميتر والأميتر في الجدول.',
        demoLabel: '2V Reading',
        demoState: {
          ohmMode: 'parallel',
          ohmVoltageV: 2,
          ohmR1Ohm: 100,
          ohmR2Ohm: 200,
          ohmPowerOn: true,
        },
        demoCamera: 'overview',
      },
      {
        id: 'ohm-graph-slope',
        sec: 365,
        timeLabel: '06:05',
        titleEn: "Ohm's Law Graph (V vs I) & Slope = R_eq",
        titleAr: 'قانون أوم V = I·R ورسم المنحنى وحساب الميل R_eq',
        noteAr: 'نضع الجهد V على محور الصادات Y والتيار I على محور السينات X فيكون الميل ΔV/ΔI هو المقاومة المكافئة R.',
        demoLabel: 'Plot V–I',
        demoState: OHM_PARALLEL_EXAMPLE?.applyState,
        demoCamera: 'overview',
        openGraphAfter: true,
      },
    ],
  },
};

const PLAYBACK_RATES = [1, 1.25, 1.5, 2] as const;

interface LabVideoPlayerProps {
  experimentId: VideoExperimentId;
  onApplyBenchDemo: (patch: Partial<LabSimState>, camera?: CameraPreset) => void;
  onOpenLiveGraph: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '00:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Exclusive Real Lab Walkthrough Video Player for Hooke's Law (LAB 02) & Ohm's Law (LAB 05).
 * Uses preload="metadata" + compact WebP poster + <18 MB faststart MP4s for zero lag across 160+ users.
 */
export function LabVideoPlayer({
  experimentId,
  onApplyBenchDemo,
  onOpenLiveGraph,
}: LabVideoPlayerProps) {
  const config = LAB_VIDEO_CONFIGS[experimentId];
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setCurrentTime(0);
    setDuration(0);
    setLoadError(false);
  }, [experimentId]);

  const activeChapter = config.chapters.reduce<VideoChapter>(
    (acc, ch) => (currentTime >= ch.sec - 1 ? ch : acc),
    config.chapters[0]
  );

  const handleSeekToChapter = (chapter: VideoChapter) => {
    soundEngine.playClick(860);
    const el = videoRef.current;
    if (!el) return;
    el.currentTime = chapter.sec;
    setCurrentTime(chapter.sec);
    void el.play().catch(() => {
      // Seeking still succeeds cleanly even if autoplay requires an explicit play tap.
    });
  };

  const handleRateChange = (rate: number) => {
    soundEngine.playClick(760);
    setPlaybackRate(rate);
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
    }
  };

  const handleSync3D = (chapter: VideoChapter) => {
    if (!chapter.demoState) return;
    onApplyBenchDemo(chapter.demoState, chapter.demoCamera);
    if (chapter.openGraphAfter) {
      onOpenLiveGraph();
    }
  };

  return (
    <div className="fx-panel-in space-y-3.5" data-testid="lab-video-panel">
      {/* Exclusive Header */}
      <div
        className={`rounded-xl border bg-gradient-to-br via-[#0d1628] to-[#0a1120] p-3.5 space-y-2 ${config.accentClass}`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-400">
            <Clapperboard className="w-3.5 h-3.5 shrink-0" />
            <span>{config.badgeEn}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-400 tabular-nums">
            {duration > 0
              ? `${formatTime(currentTime)} / ${formatTime(duration)}`
              : config.defaultDurationLabel}
          </span>
        </div>

        <h3 className="text-sm font-bold text-white leading-snug">{config.titleEn}</h3>

        {/* Playback Speed Row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            <span>Speed</span>
          </div>
          <div className="flex items-center gap-1 rounded-lg bg-[#070b14] p-0.5 border border-slate-800/90">
            {PLAYBACK_RATES.map((rate) => (
              <button
                key={rate}
                type="button"
                onClick={() => handleRateChange(rate)}
                className={`h-6 px-2 rounded-md font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                  playbackRate === rate
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {rate}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Portrait Cinema Player Frame */}
      <div className="relative rounded-2xl border border-slate-800/90 bg-black overflow-hidden shadow-xl shadow-black/50">
        {loadError ? (
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-center text-slate-300">
            <AlertCircle className="w-7 h-7 text-rose-400" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white">Could not load the lab video.</p>
              <p dir="rtl" className="font-ar text-xs text-slate-400">
                تعذّر تحميل فيديو الشرح — اضغط إعادة المحاولة أو تأكد من الاتصال بالإنترنت.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick(820);
                setLoadError(false);
                setRetryKey((k) => k + 1);
              }}
              className="h-8 inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Retry · إعادة المحاولة</span>
            </button>
          </div>
        ) : (
          <video
            key={`${experimentId}-${retryKey}`}
            ref={videoRef}
            data-testid="lab-video-element"
            src={config.src}
            poster={config.poster}
            controls
            playsInline
            preload="metadata"
            onLoadedMetadata={(e) => {
              const v = e.currentTarget;
              setLoadError(false);
              setDuration(v.duration);
              v.playbackRate = playbackRate;
            }}
            onCanPlay={() => setLoadError(false)}
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
            onError={() => setLoadError(true)}
            className="w-full max-h-[430px] mx-auto block object-contain bg-black"
          />
        )}
      </div>

      {/* Active Chapter Context + Instant 3D Sync */}
      <div className="rounded-xl border border-slate-800/90 bg-[#0d1424] p-3 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold text-cyan-400">
            NOW AT {activeChapter.timeLabel} · {activeChapter.titleEn}
          </span>
        </div>
        <p dir="rtl" className="font-ar text-xs text-slate-300 leading-relaxed">
          {activeChapter.noteAr}
        </p>
        {activeChapter.demoState && (
          <button
            type="button"
            onClick={() => handleSync3D(activeChapter)}
            className="w-full h-8 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600/20 border border-blue-500/45 text-xs font-bold text-blue-300 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
          >
            {activeChapter.openGraphAfter ? (
              <LineChart className="w-3.5 h-3.5" />
            ) : (
              <SlidersHorizontal className="w-3.5 h-3.5" />
            )}
            <span>Sync 3D Bench · {activeChapter.demoLabel}</span>
          </button>
        )}
      </div>

      {/* Interactive Timestamped Chapters */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <span className="font-mono text-[11px] font-bold text-slate-300 uppercase tracking-wider">
            Chapters ({config.chapters.length})
          </span>
        </div>

        <div className="space-y-1.5">
          {config.chapters.map((chapter) => {
            const isActive = activeChapter.id === chapter.id;
            return (
              <div
                key={chapter.id}
                className={`flex items-center gap-2 rounded-xl border p-2 transition-colors ${
                  isActive
                    ? 'border-emerald-500/55 bg-emerald-950/25'
                    : 'border-slate-800/80 bg-[#0d1424] hover:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleSeekToChapter(chapter)}
                  aria-label={`Jump to ${chapter.timeLabel} ${chapter.titleEn}`}
                  className="flex-1 min-w-0 flex items-start gap-2.5 text-left cursor-pointer"
                >
                  <span
                    className={`mt-0.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums shrink-0 ${
                      isActive
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-slate-900 text-cyan-400 border border-slate-800'
                    }`}
                  >
                    <Play className="w-2.5 h-2.5 fill-current" />
                    {chapter.timeLabel}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white leading-snug truncate">
                      {chapter.titleEn}
                    </div>
                    <div dir="rtl" className="font-ar text-[11px] text-slate-400 truncate">
                      {chapter.titleAr}
                    </div>
                  </div>
                </button>

                {chapter.demoState && (
                  <button
                    type="button"
                    onClick={() => handleSync3D(chapter)}
                    aria-label={`Try ${chapter.demoLabel} on 3D bench`}
                    className="h-7 px-2 rounded-lg border border-blue-500/35 bg-blue-600/15 font-mono text-[10px] font-bold text-blue-300 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    {chapter.demoLabel}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Official YouTube Reference Link */}
      <a
        href={EXPERIMENT_YOUTUBE_LINKS[experimentId].url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-center justify-between gap-3 rounded-xl border border-rose-500/35 bg-gradient-to-r from-rose-950/35 via-[#111626] to-[#0d1424] p-3 transition-colors hover:border-rose-400/70"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-500/35 bg-rose-500/15 text-rose-400 group-hover:bg-rose-600 group-hover:text-white transition-colors">
            <Youtube className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold text-white truncate">
              {EXPERIMENT_YOUTUBE_LINKS[experimentId].labelEn}
            </div>
            <div dir="rtl" className="font-ar text-[11px] text-rose-200/90 truncate">
              {EXPERIMENT_YOUTUBE_LINKS[experimentId].labelAr}
            </div>
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-rose-300 shrink-0 group-hover:translate-x-0.5 transition-transform" />
      </a>
    </div>
  );
}
