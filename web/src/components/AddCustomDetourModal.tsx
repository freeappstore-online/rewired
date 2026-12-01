import { useId, useState } from "react";
import { Modal } from "@freeappstore/sdk/ui";
import type { ActivityItem } from "../types/habit";

const ICON_OPTIONS = ["⚡", "🚶", "🍵", "🎧", "📖", "🧘"];

interface AddCustomDetourModalProps {
  onAdd: (item: ActivityItem) => void;
  onClose: () => void;
}

export function AddCustomDetourModal({ onAdd, onClose }: AddCustomDetourModalProps) {
  const nameId = useId();
  const hintId = useId();
  const durationId = useId();

  const [name, setName] = useState("");
  const [icon, setIcon] = useState("⚡");
  const [hint, setHint] = useState("");
  const [duration, setDuration] = useState("15");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedHint = hint.trim();
    const parsedDuration = Number(duration);

    if (!trimmedName) {
      setError("Please enter an activity name.");
      return;
    }
    if (!Number.isFinite(parsedDuration) || parsedDuration < 5 || parsedDuration > 300) {
      setError("Duration must be between 5 and 300 seconds.");
      return;
    }

    onAdd({
      id: `custom-${Date.now()}`,
      name: trimmedName,
      icon,
      hint: trimmedHint || `Complete "${trimmedName}" until the timer finishes!`,
      duration: Math.round(parsedDuration),
      isCustom: true,
    });
  };

  return (
    <Modal open title="Add Custom Detour Activity" onClose={onClose}>
      <form noValidate onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-3">
        <div>
          <span className="block text-xs font-bold text-muted uppercase mb-1">Pick an Icon</span>
          <div className="flex flex-wrap gap-2">
            {["⚡", "🚶", "🍵", "🎧", "📖", "🧘"].map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setIcon(emoji)}
                className={`min-h-10 min-w-10 rounded-sm border text-lg cursor-pointer transition-colors ${
                  icon === emoji
                    ? "border-mint bg-mint-soft"
                    : "border-line bg-panel hover:bg-paper"
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor={nameId} className="block text-sm font-semibold mb-1">
            Activity Name
          </label>
          <input
            id={nameId}
            data-autofocus
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            placeholder="e.g., Make Herbal Tea, 20 Jumping Jacks"
            className="min-h-11 w-full rounded-sm border border-line bg-paper p-2.5 text-ink text-sm"
          />
        </div>

        <div>
          <label htmlFor={hintId} className="block text-sm font-semibold mb-1">
            Quick Instructions (optional)
          </label>
          <input
            id={hintId}
            type="text"
            value={hint}
            onChange={(e) => setHint(e.target.value)}
            placeholder="e.g., Step away from your desk and stretch your shoulders."
            className="min-h-11 w-full rounded-sm border border-line bg-paper p-2.5 text-ink text-sm"
          />
        </div>

        <div>
          <label htmlFor={durationId} className="block text-sm font-semibold mb-1">
            Timer Duration (seconds)
          </label>
          <input
            id={durationId}
            type="number"
            min={5}
            max={300}
            value={duration}
            onChange={(e) => {
              setDuration(e.target.value);
              setError("");
            }}
            className="min-h-11 w-full rounded-sm border border-line bg-paper p-2.5 text-ink text-sm"
          />
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-danger">
            {error}
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2 mt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 rounded-sm border border-line px-4 py-2 text-sm font-semibold text-muted hover:text-ink cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="min-h-11 rounded-sm bg-mint hover:bg-mint-deep px-4 py-2 text-sm font-bold text-white cursor-pointer"
          >
            Add to Pool
          </button>
        </div>
      </form>
    </Modal>
  );
}