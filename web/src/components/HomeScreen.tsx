import { useEffect, useId, useState } from "react";
import { ConfirmDialog, Shell, Tabs, useToast, } from "@freeappstore/sdk/ui";
import { DEFAULT_ACTIVITIES } from "../data/defaultActivities";
import type { ActivityItem, VictoryLog } from "../types/habit";
import { TRIGGER_OPTIONS, formatDurationBadge, getActiveVisualCue, pickSmartDetour } from "../utils/detourHelpers.ts";
import { AddCustomDetourModal } from "../components/AddCustomDetourModal.tsx";


type ChallengePhase = "idle" | "ready" | "active" | "completed";


interface HomeScreenProps {
  targetHabit: string;
  onSaveHabit: (habit: string) => void;
  winCount: number;
  onAddWin: (win: VictoryLog) => void;
  onViewVictories: () => void;
}

export function HomeScreen({
  targetHabit,
  onSaveHabit,
  winCount,
  onAddWin,
  onViewVictories,
}: HomeScreenProps) {
  const toast = useToast();
  const habitInputId = useId();
  const [habitInputValue, setHabitInputValue] = useState("");

  const [customActivities, setCustomActivities] = useState<ActivityItem[]>(() => {
    try {
      const saved = localStorage.getItem("rewired_custom_activities");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customTriggers, setCustomTriggers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("rewired_custom_triggers");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [leftTab, setLeftTab] = useState("detour");
  const [publicOnly, setPublicOnly] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [phase, setPhase] = useState<ChallengePhase>("idle");
  const [activeActivity, setActiveActivity] = useState<ActivityItem | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [readySeconds, setReadySeconds] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [preTrigger, setPreTrigger] = useState<string>("");
  const [selectedTrigger, setSelectedTrigger] = useState<string>("");
  const [showCustomTriggerInput, setShowCustomTriggerInput] = useState(false);
  const [customTriggerText, setCustomTriggerText] = useState("");
  const [confirmForfeitOpen, setConfirmForfeitOpen] = useState(false);

  const allActivities = [...DEFAULT_ACTIVITIES, ...customActivities];
  const eligibleActivities = publicOnly
    ? allActivities.filter((item) => item.isPublicFriendly !== false)
    : allActivities;

  useEffect(() => {
    localStorage.setItem("rewired_custom_activities", JSON.stringify(customActivities));
  }, [customActivities]);

  useEffect(() => {
    localStorage.setItem("rewired_custom_triggers", JSON.stringify(customTriggers));
  }, [customTriggers]);

  // Step 1: 5-second "Get Ready" prep countdown
  useEffect(() => {
    if (phase !== "ready" || !activeActivity || confirmForfeitOpen) return;

    if (readySeconds > 0) {
      const interval = setInterval(() => {
        setReadySeconds((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }

    setSecondsLeft(activeActivity.duration);
    setPhase("active");
  }, [phase, readySeconds, activeActivity, confirmForfeitOpen]);

  // Step 2: Main activity countdown -> moves to "completed" trigger check-in
  useEffect(() => {
    if (phase !== "active" || !activeActivity || confirmForfeitOpen) return;

    if (secondsLeft > 0) {
      const interval = setInterval(() => {
        setSecondsLeft((prev) => prev - 1);
      }, 1000);
      return () => clearInterval(interval);
    }

    setPhase("completed");
    toast.show("Challenge complete! Tag your trigger to log the win.", { variant: "success" });
  }, [phase, secondsLeft, activeActivity, confirmForfeitOpen, toast]);

  const handleSaveInitialHabit = (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    const cleaned = habitInputValue.trim();
    if (!cleaned) return;
    onSaveHabit(cleaned);
    setHabitInputValue("");
    toast.show(`Target habit set: "${cleaned}"`, { variant: "success" });
  };

  const handleTriggerPanic = () => {
    if (eligibleActivities.length === 0) return;
    setIsSpinning(true);
    setTimeout(() => {
      const selected = pickSmartDetour(eligibleActivities, preTrigger || undefined);
      if (!selected) {
        setIsSpinning(false);
        return;
      }

      setActiveActivity(selected);
      setReadySeconds(5);
      setSecondsLeft(selected.duration);
      setSelectedTrigger(preTrigger);
      setCustomTriggerText("");
      setShowCustomTriggerInput(false);
      setIsSpinning(false);
      setPhase("ready");
    }, 600);
  };

  const handleSwapActivity = () => {
    const candidates = eligibleActivities.filter((item) => item.id !== activeActivity?.id);
    const pool = candidates.length > 0 ? candidates : eligibleActivities;
    if (pool.length === 0) return;

    const next = pool[Math.floor(Math.random() * pool.length)];
    setActiveActivity(next);
    setReadySeconds(5);
    setSecondsLeft(next.duration);
    setPhase("ready");
    toast.show(`Switched to ${next.name}`, { variant: "info" });
  };

    const handleStartSpecificActivity = (item: ActivityItem) => {
    setActiveActivity(item);
    setReadySeconds(5);
    setSecondsLeft(item.duration);
    setSelectedTrigger("");
    setPhase("ready");
  };


  const handleSaveVictory = () => {
    if (!activeActivity) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const finalTrigger = showCustomTriggerInput
      ? customTriggerText.trim()
      : selectedTrigger;

    if (
      finalTrigger &&
      !TRIGGER_OPTIONS.some((t) => t.id.toLowerCase() === finalTrigger.toLowerCase()) &&
      !customTriggers.some((t) => t.toLowerCase() === finalTrigger.toLowerCase())
    ) {
      setCustomTriggers((prev) => [...prev, finalTrigger]);
    }

    onAddWin({
      type: activeActivity.name,
      icon: activeActivity.icon,
      timestamp: `Today, ${now}`,
      notes: finalTrigger
        ? `Overcame ${finalTrigger.toLowerCase()} trigger with ${activeActivity.name}`
        : `Conquered a craving using ${activeActivity.name}!`,
      duration: activeActivity.duration,
      trigger: finalTrigger || undefined,
    });

    toast.show(`Urge defeated! +1 Win (${activeActivity.name})`, { variant: "success" });
    setActiveActivity(null);
    setSelectedTrigger("");
    setCustomTriggerText("");
    setShowCustomTriggerInput(false);
    setPhase("idle");
  };

    const handleAddCustomActivity = (newItem: ActivityItem) => {
    setCustomActivities((prev) => [...prev, newItem]);
    setAddModalOpen(false);
    toast.show(`Added "${newItem.name}" and starting now!`, { variant: "success" });
    handleStartSpecificActivity(newItem);
  };

  const handleDeleteCustomActivity = (id: string) => {
    setCustomActivities((prev) => prev.filter((item) => item.id !== id));
    toast.show("Custom detour removed.", { variant: "info" });
  };

  const handleConfirmForfeit = () => {
    setConfirmForfeitOpen(false);
    setPhase("idle");
    setActiveActivity(null);
    setSelectedTrigger("");
    toast.show("Challenge forfeited. Ready whenever you want to try again.", { variant: "info" });
  };

  const activeTriggerLabel = showCustomTriggerInput
    ? customTriggerText.trim()
    : selectedTrigger;

  return (
    <div className="mx-auto w-full max-w-xl">
      {!targetHabit && (
        <div className="p-4 sm:p-5 border border-mint/30 rounded-lg bg-mint-soft/45 text-ink mb-5 shadow-sm">
          <form onSubmit={handleSaveInitialHabit} className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1">
              <label
                htmlFor={habitInputId}
                className="block text-xs font-bold text-mint-deep uppercase mb-1.5"
              >
                What bad habit are you fighting?
              </label>
              <input
                id={habitInputId}
                type="text"
                value={habitInputValue}
                onChange={(e) => setHabitInputValue(e.target.value)}
                placeholder="e.g., Smoking, Late-Night Scrolling, Nail Biting..."
                className="min-h-11 w-full p-2.5 border border-mint/40 rounded-sm bg-paper text-ink text-sm placeholder-muted focus:outline-hidden focus:ring-2 focus:ring-mint"
              />
            </div>
            <button
              type="submit"
              className="min-h-11 px-4 py-2.5 bg-mint hover:bg-mint-deep text-white font-bold rounded-sm text-sm cursor-pointer transition-colors shrink-0"
            >
              Save Habit
            </button>
          </form>
        </div>
      )}

      {/* Focused Single-Screen Detour Hub */}
      <div className="p-5 sm:p-7 border border-line rounded-lg bg-paper text-ink shadow-sm transition-colors flex flex-col justify-between min-h-100">
        {phase === "idle" && (
          <div className="mb-4">
            <Tabs
              active={leftTab}
              onChange={setLeftTab}
              tabs={[
                { key: "detour", label: "Break Craving" },
                { key: "pool", label: `Detour Pool (${allActivities.length})` },
              ]}
            />
          </div>
        )}

        {phase === "ready" && activeActivity ? (
          <div className="animate-sdk-slide-up py-3 flex flex-col justify-between h-full text-center">
            <div>
              <span className="text-xs uppercase font-extrabold px-3 py-1 bg-mint-soft text-mint-deep rounded-full border border-mint/25">
                Get Ready · Starts in {readySeconds}s
              </span>

              <div className="mt-5 text-5xl">{activeActivity.icon}</div>
              <h2 className="text-xl sm:text-2xl font-bold mt-2 text-ink">
                {activeActivity.name}
              </h2>
              <span className="inline-block mt-1 text-xs font-bold px-2.5 py-0.5 rounded bg-panel border border-line text-muted">
                Duration: {formatDurationBadge(activeActivity.duration)}
              </span>

              <p className="text-sm font-medium mt-4 mb-5 text-ink px-4 leading-relaxed">
                {activeActivity.hint}
              </p>

              <div className="mx-auto w-20 h-20 rounded-full border-4 border-dashed border-mint flex items-center justify-center bg-mint-soft/30 animate-pulse">
                <span className="text-3xl font-bold font-display text-mint-deep">
                  {readySeconds}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              <span className="text-xs uppercase font-extrabold px-3 py-1 bg-mint-soft text-mint-deep rounded-full border border-mint/25">
                Get Ready · Starts in {readySeconds}s
              </span>
              {preTrigger && (
                <span className="text-xs font-bold px-2.5 py-1 bg-panel text-mint-deep rounded-full border border-mint/25">
                  Matched for {preTrigger}
                </span>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSecondsLeft(activeActivity.duration);
                  setPhase("active");
                }}
                className="min-h-11 px-4 py-2 bg-mint hover:bg-mint-deep text-white text-xs font-bold rounded-sm transition-colors cursor-pointer"
              >
                Start Now →
              </button>
              <button
                type="button"
                onClick={handleSwapActivity}
                className="min-h-11 px-4 py-2 bg-mint-soft hover:bg-mint/20 border border-mint/35 text-mint-deep text-xs font-bold rounded-sm transition-colors cursor-pointer"
              >
                🎲 Swap Exercise
              </button>
            </div>
          </div>
                ) : phase === "active" && activeActivity ? (
          <div className="animate-sdk-slide-up py-3 flex flex-col justify-between h-full text-center">
            <div>
              <span className="text-xs uppercase font-extrabold px-3 py-1 bg-mint-soft text-mint-deep rounded-md border border-mint/25">
                In Progress: {activeActivity.name}
              </span>

              {(() => {
                const cue = getActiveVisualCue(activeActivity, secondsLeft);
                const progress =
                  activeActivity.duration > 0
                    ? Math.max(0, Math.min(1, secondsLeft / activeActivity.duration))
                    : 0;
                const radius = 62;
                const circumference = 2 * Math.PI * radius;
                const strokeDashoffset = circumference * (1 - progress);

                return (
                  <div
                    className={`my-6 mx-auto relative w-36 h-36 flex items-center justify-center transition-transform duration-1000 ease-in-out ${cue.scaleClass}`}
                  >
                    <svg
                      className="w-full h-full -rotate-90"
                      viewBox="0 0 144 144"
                      aria-hidden="true"
                    >
                      <circle
                        cx="72"
                        cy="72"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="6"
                        className="text-mint/20"
                      />
                      <circle
                        cx="72"
                        cy="72"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeDashoffset}
                        className="text-mint transition-all duration-1000 ease-linear"
                      />
                    </svg>

                    <div className="absolute inset-3 rounded-full bg-mint-soft/45 flex flex-col items-center justify-center px-2">
                      <span className="text-3xl font-bold font-display text-ink leading-none">
                        {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
                      </span>
                      <span className="text-[11px] uppercase font-extrabold text-mint-deep mt-1.5 tracking-wide">
                        {cue.label}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div className="text-4xl mb-2">{activeActivity.icon}</div>
              <p className="text-sm font-medium mb-6 text-ink px-4 leading-relaxed">
                {activeActivity.hint}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleSwapActivity}
                className="min-h-11 px-4 py-2 bg-mint-soft hover:bg-mint/20 border border-mint/35 text-mint-deep text-xs font-bold rounded-sm transition-colors cursor-pointer"
              >
                🎲 Swap Exercise
              </button>
              <button
                type="button"
                onClick={() => setConfirmForfeitOpen(true)}
                className="min-h-11 px-4 py-2 border border-line text-danger hover:bg-danger-soft text-xs font-bold rounded-sm transition-colors cursor-pointer"
              >
                Forfeit Challenge
              </button>
            </div>
          </div>
        ) : phase === "completed" && activeActivity ? (
          <div className="animate-sdk-slide-up py-3 flex flex-col justify-between h-full text-center">
            <div>
              <span className="text-xs uppercase font-extrabold px-3 py-1 bg-mint-soft text-mint-deep rounded-full border border-mint/25">
                🎉 Craving Interrupted!
              </span>

              <div className="mt-4 text-4xl">{activeActivity.icon}</div>
              <h2 className="text-xl font-bold mt-2 text-ink">
                You completed {activeActivity.name}!
              </h2>
              <p className="text-xs text-muted mt-1 mb-5 max-w-sm mx-auto">
                Tap what triggered your craving this time to track your patterns:
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-left max-w-md mx-auto">
                {[
                  ...TRIGGER_OPTIONS,
                  ...customTriggers.map((ct) => ({ id: ct, label: `🏷️ ${ct}` })),
                ].map((t) => {
                  const active = !showCustomTriggerInput && selectedTrigger === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setShowCustomTriggerInput(false);
                        setSelectedTrigger(active ? "" : t.id);
                      }}
                      aria-pressed={active}
                      className={`min-h-11 px-3 py-2 rounded-sm text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center ${
                        active
                          ? "bg-mint text-white border-mint shadow-xs"
                          : "bg-panel text-ink border-line hover:border-mint/50"
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => {
                    setShowCustomTriggerInput((prev) => !prev);
                    setSelectedTrigger("");
                  }}
                  aria-pressed={showCustomTriggerInput}
                  className={`min-h-11 px-3 py-2 rounded-sm text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center ${
                    showCustomTriggerInput
                      ? "bg-mint text-white border-mint shadow-xs"
                      : "bg-panel text-mint-deep border-dashed border-mint/50 hover:border-mint"
                  }`}
                >
                  + Custom
                </button>
              </div>

              {showCustomTriggerInput && (
                <div className="mt-3 max-w-md mx-auto">
                  <input
                    type="text"
                    value={customTriggerText}
                    onChange={(e) => setCustomTriggerText(e.target.value)}
                    placeholder="Type your trigger (e.g., After Coffee, Work Stress)..."
                    aria-label="Custom craving trigger"
                    className="min-h-11 w-full p-2.5 border border-mint/40 rounded-sm bg-panel text-ink text-xs placeholder-muted focus:outline-hidden focus:ring-2 focus:ring-mint"
                  />
                </div>
              )}
          </div>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveVictory}
                  className="min-h-11 w-full sm:w-auto px-6 py-2.5 bg-mint hover:bg-mint-deep text-white text-sm font-bold rounded-sm transition-colors cursor-pointer"
                >
                  {(showCustomTriggerInput ? customTriggerText.trim() : selectedTrigger)
                    ? `Log Win (${showCustomTriggerInput ? customTriggerText.trim() : selectedTrigger})`
                    : "Log Win & Finish"}
                </button>
            </div>
          </div>
        ) : leftTab === "detour" ? (
          <div className="my-auto text-center py-4 sm:py-6">
            {targetHabit && (
              <div className="mb-3 flex justify-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-mint-soft/70 text-mint-deep border border-mint/25">
                  <span>🎯 Fighting:</span>
                  <span className="text-ink">{targetHabit}</span>
                </span>
              </div>
            )}

            <div className="mb-4 flex justify-center">
              <button
                type="button"
                onClick={() => setPublicOnly((prev) => !prev)}
                aria-pressed={publicOnly}
                className={`min-h-9 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                  publicOnly
                    ? "bg-mint-soft text-mint-deep border-mint"
                    : "bg-panel text-muted border-line hover:text-ink"
                }`}
              >
                {publicOnly
                  ? `🚌 Public Mode: ON (${eligibleActivities.length} discreet)`
                  : `🏠 All Exercises (${allActivities.length}) · Tap for Public Mode`}
              </button>
            </div>

            <h2 className="text-2xl font-bold mb-2 tracking-tight">Feeling an Urge?</h2>
            <p className="text-sm text-muted mb-4 max-w-sm mx-auto">
              {preTrigger
                ? `Smart-matching an exercise to beat your ${preTrigger.toLowerCase()} trigger:`
                : "Optionally pick what sparked the urge, or tap below for an instant detour:"}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5 mb-6 max-w-md mx-auto">
              {TRIGGER_OPTIONS.map((t) => {
                const isSelected = preTrigger === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreTrigger(isSelected ? "" : t.id)}
                    aria-pressed={isSelected}
                    className={`min-h-8 px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-mint text-white border-mint shadow-xs"
                        : "bg-panel text-muted border-line hover:text-ink hover:border-mint/40"
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            <button
              onClick={handleTriggerPanic}
              disabled={isSpinning}
              className="min-h-12 w-full max-w-xs mx-auto py-4 bg-danger hover:bg-danger/90 text-white text-lg font-bold rounded-sm transition-colors shadow-sm tracking-wide cursor-pointer uppercase flex items-center justify-center gap-2"
            >
              {isSpinning ? (
                <span>{preTrigger ? `Matching for ${preTrigger}... 🎯` : "Selecting Detour... 🎲"}</span>
              ) : (
                <>💥 Break Craving Now 🎲</>
              )}
            </button>

            {winCount > 0 && (
              <div className="mt-6">
                <button
                  type="button"
                  onClick={onViewVictories}
                  className="text-xs font-bold text-mint-deep hover:underline cursor-pointer"
                >
                  🛡️ {winCount} {winCount === 1 ? "Urge" : "Urges"} Beaten — View Victory Feed →
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col flex-1 justify-between">
            <div className="flex items-center justify-between gap-2 mb-3">
              <p className="text-xs text-muted">
                Activities rolled when you hit <strong>Break Craving Now</strong>:
              </p>
              <button
                onClick={() => setAddModalOpen(true)}
                className="min-h-9 px-3 py-1.5 bg-mint hover:bg-mint-deep text-white text-xs font-bold rounded-sm transition-colors cursor-pointer shrink-0"
              >
                + Add Custom
              </button>
            </div>

            <ul className="flex flex-col gap-2 p-0 m-0 list-none overflow-y-auto max-h-80">
              {allActivities.map((item) => (
                <li
                  key={item.id}
                  className="p-2.5 border border-line rounded-sm bg-panel flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-xl shrink-0">{item.icon}</span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-ink truncate">{item.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-mint-soft text-mint-deep font-bold shrink-0">
                          {formatDurationBadge(item.duration)}
                        </span>
                        {item.isPublicFriendly && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-paper border border-line text-muted font-semibold shrink-0">
                            🚌 Anywhere
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted truncate">{item.hint}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartSpecificActivity(item)}
                        className="min-h-8 text-xs px-2.5 py-1 bg-mint-soft hover:bg-mint/20 text-mint-deep border border-mint/30 rounded-sm font-bold cursor-pointer transition-colors"
                      >
                        ▶ Start
                      </button>
                    </div>
                  </div>

                  {item.isCustom && (
                    <button
                      onClick={() => handleDeleteCustomActivity(item.id)}
                      className="text-xs px-2 py-1 text-danger hover:bg-danger-soft rounded-sm font-semibold shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {addModalOpen && (
        <AddCustomDetourModal
          onAdd={handleAddCustomActivity}
          onClose={() => setAddModalOpen(false)}
        />
      )}

      <ConfirmDialog
        open={confirmForfeitOpen}
        title="Forfeit Active Challenge?"
        message="You're in the middle of beating this urge. Are you sure you want to stop the timer early?"
        confirmLabel="Yes, Forfeit"
        variant="danger"
        onConfirm={handleConfirmForfeit}
        onCancel={() => setConfirmForfeitOpen(false)}
      />
    </div>
  );
}