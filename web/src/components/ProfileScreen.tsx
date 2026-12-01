import { useId, useState } from "react";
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
  const [habitInput, setHabitInput] = useState(targetHabit);

  const handleSubmit = (e: React.BaseSyntheticEvent) => {
    e.preventDefault();
    const cleaned = habitInput.trim();
    onSaveHabit(cleaned);
    toast.show(cleaned ? "Target habit saved!" : "Target habit cleared.", { variant: "success" });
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

      {targetHabit && (
        <section className="p-5 border border-mint/30 rounded-lg bg-mint-soft/35 text-ink mt-6">
         <h2 className="text-lg font-bold mb-1">Habit Focus Goal</h2>
         <p className="text-xs text-muted mb-4">
           Set the specific habit you want to interrupt. Moving this here keeps your main screen clean on mobile.
         </p>

         <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 sm:items-end">
           <div className="flex-1">
             <label
               htmlFor={habitInputId}
               className="block text-xs font-bold text-mint-deep uppercase mb-1.5"
             >
               Bad Habit to Break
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

      <ProfilePage app={app}>     
        {/* About ReWired inside Profile */}
        <section className="p-5 border border-line rounded-lg bg-paper text-ink mt-4">
          <h2 className="text-lg font-bold mb-1">About ReWired</h2>
          <p className="text-sm text-muted leading-relaxed">
            ReWired is a single-user habit detour companion built for FreeAppStore. Whenever an urge hits, tap <strong>Break Craving Now</strong> to interrupt the loop with a quick physical or mental reset, then log your win.
          </p>
        </section>
      </ProfilePage>
    </div>
  );
}