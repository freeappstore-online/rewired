import { useState } from "react";
import { useToast } from "@freeappstore/sdk/ui";
import type { ActivityItem, ExerciseCategory } from "../types/habit";
import { formatDurationBadge } from "../utils/detourHelpers";
import { AddCustomDetourModal } from "./AddCustomDetourModal";

type FilterOption = "all" | ExerciseCategory | "anywhere";

interface ExercisesScreenProps {
  allActivities: ActivityItem[];
  onStartActivity: (activity: ActivityItem) => void;
  onAddCustomActivity: (newItem: ActivityItem) => void;
  onDeleteCustomActivity: (id: string) => void;
}

export function ExercisesScreen({
  allActivities,
  onStartActivity,
  onAddCustomActivity,
  onDeleteCustomActivity,
}: ExercisesScreenProps) {
  const toast = useToast();
  const [filter, setFilter] = useState<FilterOption>("all");
  const [addModalOpen, setAddModalOpen] = useState(false);

  const visibleActivities = allActivities.filter((item) => {
    if (filter === "all") return true;
    if (filter === "anywhere") return item.isPublicFriendly !== false;
    return item.category === filter;
  });

  const handleCreateCustom = (newItem: ActivityItem) => {
    onAddCustomActivity(newItem);
    setAddModalOpen(false);
    toast.show(`Added "${newItem.name}" to your library!`, { variant: "success" });
  };

  const categoryPills: { key: FilterOption; label: string }[] = [
    { key: "all", label: `All (${allActivities.length})` },
    { key: "breathing", label: "🫁 Breathing" },
    { key: "physical", label: "💪 Physical" },
    { key: "mental", label: "🧠 Mental" },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <p className="text-sm text-muted">
          Browse {allActivities.length} brain-rewiring resets or start one anytime a craving hits.
        </p>

        <button
          type="button"
          onClick={() => setAddModalOpen(true)}
          className="min-h-10 px-4 py-2 bg-mint hover:bg-mint-deep text-white text-xs font-bold rounded-sm transition-colors cursor-pointer shrink-0"
        >
          + Add Custom Exercise
        </button>
      </div>

      {/* 1-Tap Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 mb-5" role="group" aria-label="Filter exercises">
        {categoryPills.map((pill) => {
          const isActive = filter === pill.key;
          return (
            <button
              key={pill.key}
              type="button"
              onClick={() => setFilter(pill.key)}
              aria-pressed={isActive}
              className={`min-h-9 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                isActive
                  ? "bg-mint text-white border-mint shadow-xs"
                  : "bg-paper text-muted border-line hover:text-ink hover:border-mint/40"
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-0 m-0 list-none">
        {visibleActivities.map((item) => (
          <li
            key={item.id}
            className="p-4 border border-line rounded-lg bg-paper shadow-xs flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-2xl shrink-0">{item.icon}</span>
                  <h2 className="text-sm font-bold text-ink leading-snug">{item.name}</h2>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded bg-mint-soft text-mint-deep font-bold shrink-0">
                  {formatDurationBadge(item.duration)}
                </span>
              </div>

              <p className="text-xs text-muted mt-2 leading-relaxed">{item.hint}</p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-line/70">
              <div className="flex items-center gap-1.5">
                {item.isPublicFriendly && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-panel border border-line text-muted font-semibold">
                    🚌 Anywhere
                  </span>
                )}
                {item.isCustom && (
                  <span className="text-[10px] px-2 py-0.5 rounded bg-mint-soft/60 text-mint-deep font-semibold">
                    Custom
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {item.isCustom && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteCustomActivity(item.id);
                      toast.show("Custom exercise removed.", { variant: "info" });
                    }}
                    className="min-h-9 px-2.5 py-1 text-xs text-danger hover:bg-danger-soft rounded-sm font-semibold cursor-pointer"
                  >
                    Remove
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStartActivity(item)}
                  className="min-h-9 px-3.5 py-1 bg-mint hover:bg-mint-deep text-white rounded-sm text-xs font-bold cursor-pointer transition-colors"
                >
                  ▶ Start
                </button>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {addModalOpen && (
        <AddCustomDetourModal
          onAdd={handleCreateCustom}
          onClose={() => setAddModalOpen(false)}
        />
      )}
    </div>
  );
}
