import { PageHeader } from "@freeappstore/sdk/ui";
import type { VictoryLog } from "../types/habit";

interface InsightsScreenProps {
  history: VictoryLog[];
  targetHabit: string;
  onGoHome: () => void;
}

export function InsightsScreen({ history, targetHabit, onGoHome }: InsightsScreenProps) {
  const totalSecondsReclaimed = history.reduce((sum, item) => sum + (item.duration ?? 60), 0);
  const totalMinutesReclaimed = history.length === 0 ? 0 : Math.max(1, Math.round(totalSecondsReclaimed / 60));

  // Trigger distribution
  const triggerCounts = history.reduce<Record<string, number>>((acc, item) => {
    if (item.trigger) {
      acc[item.trigger] = (acc[item.trigger] || 0) + 1;
    }
    return acc;
  }, {});
  const sortedTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]);
  const totalTagged = sortedTriggers.reduce((sum, [, count]) => sum + count, 0);
  const topTrigger = sortedTriggers[0];

  // Top detour exercises used
  const activityCounts = history.reduce<Record<string, { count: number; icon: string }>>((acc, item) => {
    const existing = acc[item.type] || { count: 0, icon: item.icon || "🛡️" };
    acc[item.type] = { count: existing.count + 1, icon: existing.icon };
    return acc;
  }, {});
  const sortedActivities = Object.entries(activityCounts)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title="Craving Insights" />
        {targetHabit && (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-mint-soft text-mint-deep border border-mint/25">
            Focus: {targetHabit}
          </span>
        )}
      </div>

      {history.length === 0 ? (
        <div className="border border-dashed border-mint/40 bg-paper rounded-lg p-8 text-center">
          <p className="text-muted text-sm mb-4">
            Complete your first craving detour and tag what triggered it to unlock your personal trigger analysis.
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-11 px-5 py-2.5 bg-mint hover:bg-mint-deep text-white text-sm font-bold rounded-sm transition-colors cursor-pointer"
          >
            Start First Detour
          </button>
        </div>
      ) : (
        <>
          {/* Cumulative Momentum Cards (Never Resets) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 rounded-lg bg-paper border border-mint/25 shadow-xs">
              <div className="text-xs font-bold uppercase text-muted mb-1">Total Urges Beaten</div>
              <div className="text-3xl font-bold font-display text-mint-deep">{history.length}</div>
              <p className="text-xs text-muted mt-1">Cumulative wins — never resets</p>
            </div>

            <div className="p-5 rounded-lg bg-paper border border-mint/25 shadow-xs">
              <div className="text-xs font-bold uppercase text-muted mb-1">Time Reclaimed</div>
              <div className="text-3xl font-bold font-display text-mint-deep">
                {totalMinutesReclaimed} min
              </div>
              <p className="text-xs text-muted mt-1">Redirected into healthy habits</p>
            </div>

            <div className="p-5 rounded-lg bg-paper border border-mint/25 shadow-xs">
              <div className="text-xs font-bold uppercase text-muted mb-1">#1 Craving Trigger</div>
              <div className="text-2xl font-bold font-display text-ink truncate">
                {topTrigger ? topTrigger[0] : "Not tagged yet"}
              </div>
              <p className="text-xs text-muted mt-1">
                {topTrigger
                  ? `${topTrigger[1]} of ${totalTagged} tagged urges`
                  : "Tap a trigger chip after your next detour"}
              </p>
            </div>
          </div>

          {/* Two-Column Breakdown: Triggers + Go-To Detours */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Trigger Pattern Breakdown */}
            <section className="p-5 rounded-lg bg-paper border border-line shadow-xs">
              <h2 className="text-lg font-bold mb-1">Why Your Cravings Hit</h2>
              <p className="text-xs text-muted mb-4">
                Distribution of triggers you logged after completing detours.
              </p>

              {sortedTriggers.length === 0 ? (
                <p className="text-sm text-muted italic py-4">
                  No triggers tagged yet. Select a trigger chip after completing your next challenge!
                </p>
              ) : (
                <ul className="space-y-3 p-0 m-0 list-none">
                  {sortedTriggers.map(([name, count]) => {
                    const pct = Math.round((count / totalTagged) * 100);
                    return (
                      <li key={name} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="text-ink">{name}</span>
                          <span className="text-mint-deep">
                            {count} {count === 1 ? "time" : "times"} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-panel overflow-hidden border border-line">
                          <div
                            className="h-full bg-mint rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Most Reliable Detours */}
            <section className="p-5 rounded-lg bg-paper border border-line shadow-xs">
              <h2 className="text-lg font-bold mb-1">Your Top Go-To Detours</h2>
              <p className="text-xs text-muted mb-4">
                Exercises you completed most often to beat cravings.
              </p>

              <ul className="space-y-2.5 p-0 m-0 list-none">
                {sortedActivities.map(([name, info]) => (
                  <li
                    key={name}
                    className="p-3 rounded-sm bg-panel border border-line flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{info.icon}</span>
                      <span className="text-sm font-semibold text-ink truncate">{name}</span>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-mint-soft text-mint-deep border border-mint/25 shrink-0">
                      {info.count} {info.count === 1 ? "win" : "wins"}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
