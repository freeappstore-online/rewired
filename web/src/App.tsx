import { useEffect, useState } from "react";
import { initApp } from "@freeappstore/sdk";
import { Shell } from "@freeappstore/sdk/ui";
import { HomeScreen } from "./components/HomeScreen.tsx";
import { ProgressScreen } from "./components/ProgressScreen";
import { ProfileScreen } from "./components/ProfileScreen.tsx";
import type { VictoryLog } from "./types/habit";

// "rewired" is replaced by the CLI scaffold or deployment flow with this app's id.
export const fas = initApp({ appId: "rewired" });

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

  const handleUpdateNote = (indexToUpdate: number, newNote: string) => {
    setHistory((prev) =>
      prev.map((item, idx) => (idx === indexToUpdate ? { ...item, notes: newNote } : item))
    );
  };

  return (
    <Shell
      app={fas}
      appName="ReWired"
      nav={[
        { label: "Home", href: "/" },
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
            className={`min-h-9 px-3.5 py-1.5 rounded-sm text-sm font-bold transition-colors cursor-pointer ${
              currentPath === "/"
                ? "bg-mint text-white shadow-xs"
                : "text-muted hover:text-ink hover:bg-panel"
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/progress")}
            aria-current={currentPath === "/progress" ? "page" : undefined}
            className={`min-h-9 px-3.5 py-1.5 rounded-sm text-sm font-bold transition-colors cursor-pointer ${
              currentPath === "/progress"
                ? "bg-mint text-white shadow-xs"
                : "text-muted hover:text-ink hover:bg-panel"
            }`}
          >
            Progress {history.length > 0 ? `(${history.length})` : ""}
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
        ) : path === "/progress" ? (
          <ProgressScreen
            history={history}
            targetHabit={targetHabit}
            onUpdateNote={handleUpdateNote}
            onGoHome={() => navigate("/")}
          />
        ) : (
          <HomeScreen
            targetHabit={targetHabit}
            onSaveHabit={setTargetHabit}
            onAddWin={handleAddWin}
          />
        )}
      </div>
    </Shell>
  );
}
