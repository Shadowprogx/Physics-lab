import { Home, Play, RotateCcw, Star, Trophy } from 'lucide-react';
import { BILINGUAL_GUIDE } from '../data/bilingualGuide';
import { EXPERIMENT_ORDER } from '../data/experiments';
import type { PlayerProgress } from '../physics/types';

interface PauseModalProps {
  onResume: () => void;
  onResetStation: () => void;
  onGoTitle: () => void;
}

export function PauseModal({
  onResume,
  onResetStation,
  onGoTitle,
}: PauseModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="w-full max-w-sm rounded-2xl border border-slate-700 bg-[#0d1424] p-6 shadow-2xl">
        <h2 id="pause-title" className="text-xl font-extrabold text-slate-50 mb-1">
          Simulation Paused
        </h2>
        <p className="text-xs text-slate-400 mb-5">
          Press Esc or Resume to return to the 3D practical bench.
        </p>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Resume Lab</span>
          </button>

          <button
            type="button"
            onClick={onResetStation}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Current Instrument</span>
          </button>

          <button
            type="button"
            onClick={onGoTitle}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-transparent px-4 py-2.5 text-sm font-semibold text-slate-400 hover:bg-slate-900 hover:text-slate-200 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Back to Experiment Hub</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface MasteryModalProps {
  progress: PlayerProgress;
  onContinue: () => void;
  onResetAll: () => void;
}

export function MasteryModal({
  progress,
  onContinue,
  onResetAll,
}: MasteryModalProps) {
  const totalStars = EXPERIMENT_ORDER.reduce(
    (sum, id) => sum + (progress.stations[id]?.examBestStars ?? 0),
    0
  );
  const maxStars = EXPERIMENT_ORDER.length * 3;
  const readinessPct = Math.round((totalStars / maxStars) * 100);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/85 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mastery-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-blue-500/40 bg-[#0d1424] p-6 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="rounded-xl bg-blue-600/20 p-3 border border-blue-500/40">
            <Trophy className="w-7 h-7 text-amber-400" />
          </div>
          <div>
            <h2 id="mastery-title" className="text-xl font-extrabold text-slate-50">
              Practical Exam Readiness Report
            </h2>
            <p className="text-xs text-slate-400">
              First Year Computer Science · 6 Lab Instruments
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 mb-5 font-mono tabular-nums">
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3 text-center">
            <div className="text-[11px] text-slate-400">Total XP</div>
            <div className="text-xl font-extrabold text-blue-400">{progress.xp}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3 text-center">
            <div className="text-[11px] text-slate-400">Stars Earned</div>
            <div className="text-xl font-extrabold text-amber-400">
              {totalStars}/{maxStars}
            </div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#080d18] p-3 text-center">
            <div className="text-[11px] text-slate-400">Readiness</div>
            <div className="text-xl font-extrabold text-emerald-400">{readinessPct}%</div>
          </div>
        </div>

        <div className="space-y-2 mb-6">
          {EXPERIMENT_ORDER.map((id) => {
            const st = progress.stations[id];
            return (
              <div
                key={id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-[#080d18] px-3.5 py-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-slate-100">
                    {BILINGUAL_GUIDE[id].shortNameEn}
                  </span>
                  <span className="text-slate-500 ml-2">
                    ({st?.completedExamples.length ?? 0} examples)
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`w-4 h-4 ${
                        s <= (st?.examBestStars ?? 0)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-500 cursor-pointer"
          >
            Continue Practicing
          </button>
          <button
            type="button"
            onClick={onResetAll}
            className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 cursor-pointer"
          >
            Reset Progress
          </button>
        </div>
      </div>
    </div>
  );
}
