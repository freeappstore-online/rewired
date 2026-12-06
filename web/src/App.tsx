import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { Shell } from "@freeappstore/sdk/ui";
import { HomeScreen } from "./components/HomeScreen.tsx";
import { InsightsScreen } from "./components/InsightsScreen";
import { ProfileScreen } from "./components/ProfileScreen.tsx";
import { VictoriesScreen } from "./components/VictoriesScreen";
import type { VictoryLog } from "./types/habit";

// "rewired" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "rewired" });

export default function App() {
  const [path, setPath] = useState(() => window.location.pathname);

  // Lift targetHabit to App so both Home and ProfilePage share live updates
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

  useEffect(() => {
    localStorage.setItem("rewired_target_habit", targetHabit);
  }, [targetHabit]);

  useEffect(() => {
    localStorage.setItem("rewired_victory_history", JSON.stringify(history));
  }, [history]);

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

  const handleAddWin = (newWin: VictoryLog) => {
    setHistory((prev) => [newWin, ...prev]);
  };

  const handleDeleteWin = (indexToRemove: number) => {
    setHistory((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  return (
    <Shell
      app={fas}
      appName="ReWired"
      nav={[
        { label: "Home", href: "/" },
        { label: "Victories", href: "/victories" },
        { label: "Insights", href: "/insights" },
      ]}
      profileHref="/profile"
      showThemeToggle={false}
      onNavigate={navigate}
    >
      <div className="mx-auto w-full max-w-4xl p-4 sm:p-8">
        {path === "/profile" ? (
          <ProfileScreen
            app={fas}
            targetHabit={targetHabit}
            onSaveHabit={setTargetHabit}
            onBack={() => navigate("/")}
          />
        ) : path === "/victories" ? (
          <VictoriesScreen
            history={history}
            onDeleteWin={handleDeleteWin}
            onGoHome={() => navigate("/")}
          />
        ) : path === "/insights" ? (
          <InsightsScreen
            history={history}
            targetHabit={targetHabit}
            onGoHome={() => navigate("/")}
          />
        ) : (
          <HomeScreen
            targetHabit={targetHabit}
            onSaveHabit={setTargetHabit}
            winCount={history.length}
            onAddWin={handleAddWin}
            onViewVictories={() => navigate("/victories")}
          />
        )}
      </div>
    </Shell>
  );
}
