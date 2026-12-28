import { useEffect, useId, useState } from "react";
import type { FreeAppStore } from "@freeappstore/sdk";
import { ProfilePage, useToast } from "@freeappstore/sdk/ui";

interface ProfileScreenProps {
  app: FreeAppStore;
  targetHabit: string;
  onSaveHabit: (habit: string) => void;
  onBack: () => void;
}

export function ProfileScreen({
  app,
  targetHabit,
  onSaveHabit,
  onBack,
}: ProfileScreenProps) {
  const toast = useToast();
  const habitInputId = useId();
  const reminderTimeId = useId();
  const [habitInput, setHabitInput] = useState(targetHabit);

  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState("09:00");
  const [isPushBusy, setIsPushBusy] = useState(false);
  const [pushStatusNote, setPushStatusNote] = useState<string>("");

  // Load any existing scheduled daily-checkin reminder when signed in
  useEffect(() => {
    let active = true;
    async function loadReminder() {
      try {
        const support = app.push.isSupported();
        if (!support.supported) {
          if (support.reason === "requires-home-screen") {
            setPushStatusNote("On iPhone/iPad, add ReWired to your Home Screen first to enable push reminders.");
          } else {
            setPushStatusNote("Push notifications are not supported in this browser.");
          }
          return;
        }

        const existing = await app.push.list();
        if (!active) return;
        const found = existing.find((r) => r.reminderId === "daily-checkin");
        if (found) {
          setReminderEnabled(true);
          if (typeof found.when === "object" && found.when && "daily" in found.when) {
            setReminderTime(String((found.when as { daily: string }).daily));
          }
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof Error && err.name === "PushNotSignedInError") {
          setPushStatusNote("Sign in below to schedule daily push reminders.");
        }
      }
    }
    loadReminder();
    return () => {
      active = false;
    };
  }, [app]);

  const handleSubmit = (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    const cleaned = habitInput.trim();
    onSaveHabit(cleaned);
    toast.show(cleaned ? "Target habit saved!" : "Target habit cleared.", { variant: "success" });
  };

  const handleEnableOrUpdateReminder = async (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    setIsPushBusy(true);
    setPushStatusNote("");
    try {
      await app.push.subscribe();
      await app.push.schedule("daily-checkin", { daily: reminderTime });
      setReminderEnabled(true);
      toast.show(`Daily check-in reminder set for ${reminderTime}!`, { variant: "success" });
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === "PushNotSignedInError") {
          setPushStatusNote("Please sign in first to enable push reminders.");
          toast.show("Sign in required for push reminders.", { variant: "info" });
        } else if (err.name === "PushPermissionDeniedError") {
          setPushStatusNote("Notifications are blocked in your browser settings.");
        } else if (err.name === "PushNotSupportedError") {
          setPushStatusNote("Add ReWired to your Home Screen (iOS) or use a supported browser.");
        } else {
          setPushStatusNote(err.message);
        }
      }
    } finally {
      setIsPushBusy(false);
    }
  };

  const handleDisableReminder = async () => {
    setIsPushBusy(true);
    try {
      await app.push.cancel("daily-checkin");
      setReminderEnabled(false);
      toast.show("Daily check-in reminder turned off.", { variant: "info" });
    } catch (err) {
      if (err instanceof Error) {
        setPushStatusNote(err.message);
      }
    } finally {
      setIsPushBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="min-h-10 px-3 py-1.5 rounded-sm border border-line bg-paper text-ink hover:bg-panel text-sm font-semibold cursor-pointer transition-colors"
        >
          ← Back to Detour Hub
        </button>
      </div>

      <ProfilePage 
        app={app} 
        appName="ReWired" 
        signIn 
        about="ReWired is a single-user habit detour companion built for FreeAppStore. Whenever an urge hits, tap Break Craving Now to interrupt the loop with a quick physical or mental reset, then log your win."
      >
        {targetHabit && (
        <section className="p-5 border border-mint/30 rounded-lg bg-mint-soft/35 text-ink mb-4">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 sm:items-end">
            <div className="flex-1">
              <label
                htmlFor={habitInputId}
                className="block text-xs font-bold text-mint-deep uppercase mb-1.5"
              >
                Set the specific habit you want to interrupt
              </label>
              <input
                id={habitInputId}
                type="text"
                value={habitInput}
                onChange={(e) => setHabitInput(e.target.value)}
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
        </section>
        )}

        {/* Daily Check-In Push Reminder */}
        <section className="p-5 mb-4 border border-line rounded-lg bg-paper text-ink">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h2 className="text-lg font-bold">Daily Check-In Reminder</h2>
            {reminderEnabled && (
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-mint-soft text-mint-deep">
                Active · {reminderTime}
              </span>
            )}
          </div>
          <form onSubmit={handleEnableOrUpdateReminder} className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor={reminderTimeId}
                className="block text-xs font-bold text-muted uppercase mb-1.5"
              >
                Reminder Time
              </label>
              <input
                id={reminderTimeId}
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="min-h-11 px-3 py-2 border border-line rounded-sm bg-panel text-ink text-sm focus:outline-hidden focus:ring-2 focus:ring-mint"
              />
            </div>

            <button
              type="submit"
              disabled={isPushBusy}
              className="min-h-11 px-4 py-2.5 bg-mint hover:bg-mint-deep text-white font-bold rounded-sm text-xs cursor-pointer transition-colors disabled:opacity-60"
            >
              {isPushBusy ? "Saving..." : reminderEnabled ? "Update Time" : "Enable Daily Reminder"}
            </button>

            {reminderEnabled && (
              <button
                type="button"
                onClick={handleDisableReminder}
                disabled={isPushBusy}
                className="min-h-11 px-3.5 py-2.5 border border-line text-danger hover:bg-danger-soft font-bold rounded-sm text-xs cursor-pointer transition-colors disabled:opacity-60"
              >
                Turn Off
              </button>
            )}
          </form>

          {pushStatusNote && (
            <p className="text-xs text-muted mt-3">{pushStatusNote}</p>
          )}
        </section>
      </ProfilePage>
    </div>
  );
}
