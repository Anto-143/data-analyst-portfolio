import { Calendar, MapPin, Trophy } from 'lucide-react';
import type { AchievementItem } from '../data/portfolioData';

interface AchievementsProps {
  achievements: AchievementItem[];
}

export function Achievements({ achievements }: AchievementsProps) {
  return (
    <section
      id="achievements"
      className="border-b border-slate-200/80 bg-slate-50 py-16 sm:py-20 dark:border-slate-800/80 dark:bg-[#0A101E]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700 dark:text-teal-400">
            Achievements
          </p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl dark:text-white">
            Competition Recognition
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6">
          {achievements.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 dark:border-slate-800 dark:bg-[#0B1324]"
            >
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="flex items-start gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-teal-500/30 dark:bg-teal-950/40 dark:text-teal-400">
                    <Trophy className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-blue-700 dark:text-teal-400">
                      Inter-Collegiate Recognition
                    </p>
                    <h3 className="mt-1 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
                      {item.award}
                    </h3>
                    <p className="mt-1 text-base font-medium text-slate-700 dark:text-slate-200">
                      {item.event}
                    </p>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600 md:border-t-0 md:border-l md:pl-8 md:pt-0 dark:border-slate-800 dark:text-slate-300">
                  <div className="inline-flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-blue-600 dark:text-teal-400" />
                    <span className="font-mono text-xs font-medium tabular-nums">
                      {item.date}
                    </span>
                  </div>
                  <div className="inline-flex items-start gap-2">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                    <span className="max-w-xs text-xs leading-relaxed">{item.host}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
