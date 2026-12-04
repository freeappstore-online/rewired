import { useState } from "react";
import { ConfirmDialog, PageHeader, SearchInput, useToast } from "@freeappstore/sdk/ui";
import type { VictoryLog } from "../types/habit";

interface VictoriesScreenProps {
  history: VictoryLog[];
  onDeleteWin: (index: number) => void;
  onGoHome: () => void;
}

export function VictoriesScreen({ history, onDeleteWin, onGoHome }: VictoriesScreenProps) {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  const totalSecondsReclaimed = history.reduce((sum, item) => sum + (item.duration ?? 60), 0);
  const totalMinutesReclaimed = history.length === 0 ? 0 : Math.max(1, Math.round(totalSecondsReclaimed / 60));

  const filteredHistory = history
    .map((log, originalIndex) => ({ log, originalIndex }))
    .filter(({ log }) => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        log.type.toLowerCase().includes(q) ||
        log.notes.toLowerCase().includes(q) ||
        (log.trigger && log.trigger.toLowerCase().includes(q))
      );
    });

  const handleConfirmDelete = () => {
    if (deleteIndex === null) return;
    onDeleteWin(deleteIndex);
    setDeleteIndex(null);
    toast.show("Victory log removed.", { variant: "info" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader title="Victory Feed" />
        {history.length > 0 && (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-mint-soft text-mint-deep border border-mint/25">
            {history.length} {history.length === 1 ? "Win" : "Wins"} · {totalMinutesReclaimed}m Reclaimed
          </span>
        )}
      </div>

      <p className="text-sm text-muted -mt-3">
        Every entry below is a moment you chose self-control over habit.
      </p>

      {history.length > 1 && (
        <SearchInput
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search wins by exercise, trigger, or note..."
        />
      )}

      {history.length === 0 ? (
        <div className="border border-dashed border-mint/40 bg-paper rounded-lg p-8 text-center">
          <p className="text-muted text-sm mb-4">
            Your victory feed is empty. Interrupt your first craving on the Home screen to record a win!
          </p>
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-11 px-5 py-2.5 bg-mint hover:bg-mint-deep text-white text-sm font-bold rounded-sm transition-colors cursor-pointer"
          >
            Go to Break Craving
          </button>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="border border-dashed border-line bg-paper rounded-lg p-6 text-center">
          <p className="text-muted italic text-sm">No victories match "{searchQuery}".</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 p-0 m-0 list-none">
          {filteredHistory.map(({ log, originalIndex }) => (
            <li
              key={originalIndex}
              className="p-4 bg-paper border border-mint/25 rounded-md flex items-center justify-between shadow-xs animate-sdk-slide-up"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl shrink-0">{log.icon || "🛡️"}</span>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm sm:text-base font-bold font-display text-ink truncate">
                      {log.type}
                    </span>
                    {log.trigger && (
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-mint-soft text-mint-deep border border-mint/25 shrink-0">
                        {log.trigger}
                      </span>
                    )}
                    <span className="text-xs text-muted shrink-0">{log.timestamp}</span>
                  </div>
                  <span className="text-xs text-muted italic truncate">"{log.notes}"</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDeleteIndex(originalIndex)}
                className="min-h-10 text-xs px-3 py-1.5 text-danger hover:bg-danger-soft rounded-sm font-semibold shrink-0 ml-3 transition-colors cursor-pointer"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={deleteIndex !== null}
        title="Delete Victory Log?"
        message="This will permanently remove this win from your Victory Feed."
        confirmLabel="Delete Win"
        variant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteIndex(null)}
      />
    </div>
  );
}
