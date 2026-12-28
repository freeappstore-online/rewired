import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { Shell } from "@freeappstore/sdk/ui";
import { ExercisesScreen } from "./components/ExercisesScreen";
import { HomeScreen } from "./components/HomeScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { ProgressScreen } from "./components/ProgressScreen";
import { DEFAULT_ACTIVITIES } from "./data/defaultActivities";
import type { ActivityItem, VictoryLog } from "./types/habit";
import { getLocalDateKey, getYesterdayDateKey } from "./utils/detourHelpers";

// "rewired" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "rewired" });

interface CheckInState {
  streak: number;
  lastCheckInDate: string;
  todayReason?: string;
}

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  const [targetHabit, setTargetHabit] = useState<string>(() => {
    return localStorage.getItem("rewired_target_habit") || "";
  });

  const [history, setHistory] = useState<VictoryLog[]>(() => {
    try {
      const saved = localStorage.getItem("rewired_victory_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [customActivities, setCustomActivities] = useState<ActivityItem[]>(() => {
    try {
      const saved = localStorage.getItem("rewired_custom_activities");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [checkIn, setCheckIn] = useState<CheckInState>(() => {
    try {
      const saved = localStorage.getItem("rewired_daily_checkin");
      if (!saved) return { streak: 0, lastCheckInDate: "" };
      const parsed: CheckInState = JSON.parse(saved);
      const today = getLocalDateKey();
      const yesterday = getYesterdayDateKey();
      if (parsed.lastCheckInDate === today || parsed.lastCheckInDate === yesterday) {
        return parsed;
      }
      return { streak: 0, lastCheckInDate: parsed.lastCheckInDate };
    } catch {
      return { streak: 0, lastCheckInDate: "" };
    }
  });

  const [queuedActivity, setQueuedActivity] = useState<ActivityItem | null>(null);

  useEffect(() => {
    localStorage.setItem("rewired_target_habit", targetHabit);
  }, [targetHabit]);

  useEffect(() => {
    localStorage.setItem("rewired_victory_history", JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem("rewired_custom_activities", JSON.stringify(customActivities));
  }, [customActivities]);

  useEffect(() => {
    localStorage.setItem("rewired_daily_checkin", JSON.stringify(checkIn));
  }, [checkIn]);

  // Keep the screen in step with the browser's back and forward buttons.
  useEffect(() => {
    const sync = () => setPath(window.location.pathname);
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  // Nav clicks switch screens without a page load. Shell scrolls to the top
  // and moves focus to the new screen's PageHeader.
  const navigate = (href: string) => {
    window.history.pushState(null, "", href);
    setPath(window.location.pathname);
  };

  const todayKey = getLocalDateKey();
  const checkedInToday = checkIn.lastCheckInDate === todayKey;

  const handleDailyCheckIn = (reason: string) => {
    const cleanedReason = reason.trim();
    if (checkedInToday) {
      setCheckIn((prev) => ({ ...prev, todayReason: cleanedReason }));
      return;
    }
    const yesterdayKey = getYesterdayDateKey();
    const nextStreak = checkIn.lastCheckInDate === yesterdayKey ? checkIn.streak + 1 : 1;
    setCheckIn({
      streak: nextStreak,
      lastCheckInDate: todayKey,
      todayReason: cleanedReason,
    });
  };

  const handleAddWin = (newWin: VictoryLog) => {
    setHistory((prev) => [newWin, ...prev]);
  };

  const handleUpdateNote = (indexToUpdate: number, newNote: string) => {
    setHistory((prev) =>
      prev.map((item, idx) => (idx === indexToUpdate ? { ...item, notes: newNote } : item))
    );
  };

  const handleAddCustomActivity = (newItem: ActivityItem) => {
    setCustomActivities((prev) => [...prev, newItem]);
  };

  const handleDeleteCustomActivity = (id: string) => {
    setCustomActivities((prev) => prev.filter((item) => item.id !== id));
  };

  const handleStartFromLibrary = (activity: ActivityItem) => {
    setQueuedActivity(activity);
    navigate("/");
  };

  const allActivities = [...DEFAULT_ACTIVITIES, ...customActivities];


  return (
    <Shell
      app={fas}
      appName="ReWired"
      signIn
      nav={[
        { label: "Home", href: "/" },
        { label: "Exercises", href: "/exercises" },
        { label: "Progress", href: "/progress" },
      ]}
      profileHref="/profile"
      showThemeToggle={false}
      onNavigate={navigate}
      renderNav={({ currentPath, onNavigate }) => (
        <nav aria-label="Main" className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate("/")}
            aria-current={currentPath === "/" ? "page" : undefined}
            className={`min-h-9 px-2.5 sm:px-3.5 py-1.5 rounded-sm text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              currentPath === "/"
                ? "bg-mint text-white shadow-xs"
                : "text-muted hover:text-ink hover:bg-panel"
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/exercises")}
            aria-current={currentPath === "/exercises" ? "page" : undefined}
            className={`min-h-9 px-2.5 sm:px-3.5 py-1.5 rounded-sm text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              currentPath === "/exercises"
                ? "bg-mint text-white shadow-xs"
                : "text-muted hover:text-ink hover:bg-panel"
            }`}
          >
            Exercises
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/progress")}
            aria-current={currentPath === "/progress" ? "page" : undefined}
            className={`min-h-9 px-2.5 sm:px-3.5 py-1.5 rounded-sm text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              currentPath === "/progress"
                ? "bg-mint text-white shadow-xs"
                : "text-muted hover:text-ink hover:bg-panel"
            }`}
          >
            Progress
          </button>
        </nav>
      )}
    >  
      <div className="mx-auto w-full max-w-4xl p-4 sm:p-8">
        {path === "/profile" ? (
          <ProfileScreen
            app={fas}
            targetHabit={targetHabit}
            onSaveHabit={setTargetHabit}
            onBack={() => navigate("/")}
          />
          ) : path === "/exercises" ? (
          <ExercisesScreen
            allActivities={allActivities}
            onStartActivity={handleStartFromLibrary}
            onAddCustomActivity={handleAddCustomActivity}
            onDeleteCustomActivity={handleDeleteCustomActivity}
          />
        ) : path === "/progress" ? (
          <ProgressScreen
            history={history}
            targetHabit={targetHabit}
            streakDays={checkIn.streak}
            onUpdateNote={handleUpdateNote}
            onGoHome={() => navigate("/")}
          />
        ) : (
          <HomeScreen
            targetHabit={targetHabit}
            onSaveHabit={setTargetHabit}
            allActivities={allActivities}
            onAddWin={handleAddWin}
            checkedInToday={checkedInToday}
            streakDays={checkIn.streak}
            todayReason={checkIn.todayReason || ""}
            onDailyCheckIn={handleDailyCheckIn}
            queuedActivity={queuedActivity}
            onClearQueuedActivity={() => setQueuedActivity(null)}
          />
        )}
      </div>
    </Shell>
  );
}
