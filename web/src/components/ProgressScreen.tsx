import { useState } from "react";
import { EmptyState, Modal, PageHeader, SearchInput, useToast } from "@freeappstore/sdk/ui";
import type { VictoryLog } from "../types/habit";

interface ProgressScreenProps {
  history: VictoryLog[];
  targetHabit: string;
  onUpdateNote: (index: number, newNote: string) => void;
  onGoHome: () => void;
}

function formatReclaimedTime(totalSeconds: number): string {
  if (totalSeconds === 0) return "0m";
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  if (mins === 0) return `${secs}s`;
  return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`;
}

export function ProgressScreen({
  history,
  targetHabit,
  onUpdateNote,
  onGoHome,
}: ProgressScreenProps) {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTriggerFilter, setSelectedTriggerFilter] = useState<string>("All");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftNote, setDraftNote] = useState("");

  // 1. Summary Metrics
  const totalWins = history.length;
  const totalSecondsReclaimed = history.reduce((sum, item) => sum + (item.duration ?? 60), 0);

  // 2. Trigger Breakdown
  const triggerCounts: Record<string, number> = {};
  for (const item of history) {
    if (item.trigger) {
      triggerCounts[item.trigger] = (triggerCounts[item.trigger] || 0) + 1;
    }
  }
  const sortedTriggers = Object.entries(triggerCounts).sort((a, b) => b[1] - a[1]);
  const topTrigger = sortedTriggers[0];

  // 3. Most Effective Detour
  const activityCounts: Record<string, { count: number; icon: string }> = {};
  for (const item of history) {
    if (!activityCounts[item.type]) {
      activityCounts[item.type] = { count: 0, icon: item.icon };
    }
    activityCounts[item.type].count += 1;
  }
  const topActivity = Object.entries(activityCounts).sort((a, b) => b[1].count - a[1].count)[0];

  // 4. Filter + Search Victory Journal (preserving original index so editing saves to the right entry)
  const filteredEntries = history
    .map((item, originalIndex) => ({ item, originalIndex }))
    .filter(({ item }) => {
      const matchesTrigger =
        selectedTriggerFilter === "All" || item.trigger === selectedTriggerFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.type.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        (item.trigger && item.trigger.toLowerCase().includes(q));
      return matchesTrigger && matchesQuery;
    });

  const openNoteEditor = (index: number, currentNote: string) => {
    setEditingIndex(index);
    setDraftNote(currentNote);
  };

  const handleSaveNote = (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    if (editingIndex === null) return;
    const cleaned = draftNote.trim();
    if (!cleaned) return;
    onUpdateNote(editingIndex, cleaned);
    setEditingIndex(null);
    setDraftNote("");
    toast.show("Reflection note saved!", { variant: "success" });
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <PageHeader
        title="Your Progress"
        description={
          targetHabit
            ? `Tracking your craving patterns and reflections while fighting: ${targetHabit}`
            : "Review your trigger patterns, time reclaimed, and personal craving reflections."
        }
      />

      {totalWins === 0 ? (
        <div className="p-6 border border-line rounded-lg bg-paper">
          <EmptyState
            icon="📊"
            title="No Progress Logged Yet"
            message="Complete a detour exercise on the Home screen and tag your trigger to unlock insights and start your reflection journal."
            action={
              <button
                type="button"
                onClick={onGoHome}
                className="min-h-11 px-5 py-2.5 bg-mint hover:bg-mint-deep text-white text-sm font-bold rounded-sm transition-colors cursor-pointer"
              >
                Break a Craving Now →
              </button>
            }
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {/* Top Insights Section */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="p-4 border border-line rounded-lg bg-paper shadow-xs">
              <span className="text-[11px] uppercase font-bold text-muted tracking-wider">
                Total Urges Beaten
              </span>
              <div className="text-3xl font-bold font-display text-mint-deep mt-1">
                {totalWins}
              </div>
              <p className="text-xs text-muted mt-1">
                Every detour weakens the old habit loop
              </p>
            </div>

            <div className="p-4 border border-line rounded-lg bg-paper shadow-xs">
              <span className="text-[11px] uppercase font-bold text-muted tracking-wider">
                Time Reclaimed
              </span>
              <div className="text-3xl font-bold font-display text-ink mt-1">
                {formatReclaimedTime(totalSecondsReclaimed)}
              </div>
              <p className="text-xs text-muted mt-1">
                Redirected from cravings into healthy resets
              </p>
            </div>

            <div className="p-4 border border-line rounded-lg bg-paper shadow-xs">
              <span className="text-[11px] uppercase font-bold text-muted tracking-wider">
                #1 Craving Trigger
              </span>
              <div className="text-2xl font-bold text-ink mt-1 truncate">
                {topTrigger ? topTrigger[0] : "Not tagged yet"}
              </div>
              <p className="text-xs text-muted mt-1">
                {topTrigger
                  ? `Triggered ${topTrigger[1]} ${topTrigger[1] === 1 ? "time" : "times"}`
                  : "Tag triggers after your next detour"}
              </p>
            </div>
          </div>

          {/* Trigger Breakdown + Go-To Detour */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="md:col-span-3 p-5 border border-line rounded-lg bg-paper shadow-xs">
              <h2 className="text-sm font-bold text-ink uppercase tracking-wide mb-3">
                Craving Triggers Breakdown
              </h2>

              {sortedTriggers.length === 0 ? (
                <p className="text-xs text-muted leading-relaxed">
                  No triggers tagged yet. Select a trigger chip after completing a detour to see what sparks your cravings most.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {sortedTriggers.map(([triggerName, count]) => {
                    const pct = Math.round((count / totalWins) * 100);
                    return (
                      <div key={triggerName}>
                        <div className="flex justify-between text-xs font-semibold mb-1">
                          <span className="text-ink">{triggerName}</span>
                          <span className="text-muted">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-panel overflow-hidden border border-line/60">
                          <div
                            className="h-full bg-mint rounded-full transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="md:col-span-2 p-5 border border-line rounded-lg bg-paper shadow-xs flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-bold text-ink uppercase tracking-wide mb-2">
                  Go-To Detour
                </h2>
                {topActivity && (
                  <div className="p-3 rounded-sm bg-mint-soft/45 border border-mint/25 flex items-center gap-3">
                    <span className="text-3xl">{topActivity[1].icon}</span>
                    <div>
                      <div className="text-sm font-bold text-ink">{topActivity[0]}</div>
                      <div className="text-xs text-mint-deep font-semibold">
                        Completed {topActivity[1].count}{" "}
                        {topActivity[1].count === 1 ? "time" : "times"}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-line">
                <p className="text-xs text-muted leading-relaxed">
                  Tip: Tap <strong>✏️ Edit Note</strong> on any win below to write down what was happening or how you felt afterward.
                </p>
              </div>
            </div>
          </div>

                    {/* Bottom Victory & Reflection Journal Section */}
          <div className="p-5 border border-line rounded-lg bg-paper shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base font-bold text-ink">
                  Victory & Reflection Log ({filteredEntries.length})
                </h2>
                <p className="text-xs text-muted">
                  Search your notes or filter by trigger to review how you overcame past cravings
                </p>
              </div>

              <div className="w-full sm:w-64">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search notes, triggers, or detours..."
                />
              </div>
            </div>

            {/* 1-Tap Trigger Filter Pills */}
            {sortedTriggers.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 mb-4">
                <button
                  type="button"
                  onClick={() => setSelectedTriggerFilter("All")}
                  className={`min-h-8 px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    selectedTriggerFilter === "All"
                      ? "bg-mint text-white border-mint"
                      : "bg-panel text-muted border-line hover:text-ink"
                  }`}
                >
                  All ({totalWins})
                </button>
                {sortedTriggers.map(([tName, count]) => (
                  <button
                    key={tName}
                    type="button"
                    onClick={() =>
                      setSelectedTriggerFilter(selectedTriggerFilter === tName ? "All" : tName)
                    }
                    className={`min-h-8 px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                      selectedTriggerFilter === tName
                        ? "bg-mint text-white border-mint"
                        : "bg-panel text-muted border-line hover:text-ink"
                    }`}
                  >
                    {tName} ({count})
                  </button>
                ))}
              </div>
            )}

            {filteredEntries.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-bold text-ink">No matching reflections found</p>
                <p className="text-xs text-muted mt-1">
                  Try clearing your search or switching the trigger filter.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2.5 p-0 m-0 list-none">
                {filteredEntries.map(({ item, originalIndex }) => (
                  <li
                    key={`${item.timestamp}-${originalIndex}`}
                    className="p-3.5 border border-line rounded-sm bg-panel flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="text-2xl shrink-0 mt-0.5">{item.icon}</span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-bold text-ink">{item.type}</span>
                          {item.trigger && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-mint-soft text-mint-deep font-bold border border-mint/25">
                              {item.trigger}
                            </span>
                          )}
                          <span className="text-[11px] text-muted">{item.timestamp}</span>
                        </div>
                        <p className="text-xs text-ink/90 mt-1.5 leading-relaxed wrap-break-word">
                          “{item.notes}”
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => openNoteEditor(originalIndex, item.notes)}
                      className="min-h-8 px-2.5 py-1 text-xs font-bold text-mint-deep bg-paper hover:bg-mint-soft/50 border border-line rounded-sm transition-colors cursor-pointer shrink-0"
                    >
                      ✏️ Edit Note
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Reflective Note Editor Modal */}
      {editingIndex !== null && (
        <Modal
          open={true}
          title="Edit Reflection Note"
          onClose={() => setEditingIndex(null)}
        >
          <form onSubmit={handleSaveNote} className="flex flex-col gap-3">
            <p className="text-xs text-muted leading-relaxed">
              Write down what sparked the craving, what you were doing, or how you felt after resisting it:
            </p>
            <textarea
              rows={3}
              value={draftNote}
              onChange={(e) => setDraftNote(e.target.value)}
              placeholder="e.g., Felt stressed after a call, did Box Breathing for 60s and the urge faded completely."
              className="w-full p-2.5 border border-line rounded-sm bg-panel text-ink text-sm placeholder-muted focus:outline-hidden focus:ring-2 focus:ring-mint"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingIndex(null)}
                className="min-h-10 px-4 py-2 border border-line rounded-sm text-xs font-bold text-muted hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="min-h-10 px-4 py-2 bg-mint hover:bg-mint-deep text-white rounded-sm text-xs font-bold cursor-pointer"
              >
                Save Note
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
