import { useState, useMemo } from "react";
import { useTheme } from "@/lib/theme-provider";
import { useWorkspace } from "@/lib/workspace-store";
import { DownloadSimple, Trash, Check } from "@phosphor-icons/react";

export default function SettingsPage() {
  const { dark, toggle } = useTheme();
  const {
    favorites,
    recents,
    history,
    presets,
    clearHistory,
    clearRecents,
    clearAllData,
    exportData,
  } = useWorkspace();
  const [confirmReset, setConfirmReset] = useState(false);
  const [exported, setExported] = useState(false);

  const presetCount = useMemo(
    () => Object.values(presets).reduce((sum, list) => sum + list.length, 0),
    [presets]
  );

  const handleExport = () => {
    const json = exportData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "krynn-tools-workbench.json";
    a.click();
    URL.revokeObjectURL(url);
    setExported(true);
    setTimeout(() => setExported(false), 2000);
  };

  return (
    <div className="container-app max-w-2xl py-12 sm:py-16 space-y-10">
      <div className="space-y-2 border-b border-[var(--color-border)] pb-6">
        <p className="krynn-kicker">Preferences</p>
        <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[var(--color-foreground)]">
          Settings
        </h1>
        <p className="text-sm text-[var(--color-muted-foreground)]">
          Manage your display preferences and locally stored workbench data.
        </p>
      </div>

      {/* Appearance */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-8 border-b border-[var(--color-border)]">
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--color-foreground)]">
            Appearance
          </h2>
          <p className="text-sm text-[var(--color-muted-foreground)]">
            Choose between obsidian dark and crisp light workspace surfaces.
          </p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 rounded-full border border-[var(--color-border)] bg-[var(--color-muted)] shrink-0 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => dark && toggle()}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              !dark
                ? "bg-[var(--color-primary)] text-white shadow-[0_0_14px_rgba(244,31,35,0.35)]"
                : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
            }`}
          >
            Light
          </button>
          <button
            type="button"
            onClick={() => !dark && toggle()}
            className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-all cursor-pointer ${
              dark
                ? "bg-[var(--color-primary)] text-white shadow-[0_0_14px_rgba(244,31,35,0.35)]"
                : "text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)]"
            }`}
          >
            Dark
          </button>
        </div>
      </div>

      {/* Local Workbench Data */}
      <div className="space-y-6">
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--color-foreground)]">
            Local workbench data
          </h2>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-0.5">
            Favorites, recents, run history, and saved presets live strictly in your browser storage.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Pinned", value: favorites.length },
            { label: "Recent", value: recents.length },
            { label: "History", value: history.length },
            { label: "Presets", value: presetCount },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            >
              <div className="font-mono text-2xl font-semibold text-[var(--color-foreground)] tabular-nums">
                {stat.value}
              </div>
              <div className="text-xs text-[var(--color-muted-foreground)] mt-0.5">
                {stat.label}
              </div>
            </div>
          ))}
        </div>

        <div className="divide-y divide-[var(--color-border)] border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)] overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
            <div>
              <div className="text-sm font-semibold text-[var(--color-foreground)]">
                Export workbench backup
              </div>
              <div className="text-xs text-[var(--color-muted-foreground)]">
                Download your pinned tools, presets, and history as JSON.
              </div>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="btn-secondary shrink-0"
            >
              {exported ? (
                <>
                  <Check size={14} weight="bold" className="text-[var(--color-success)]" />
                  Exported
                </>
              ) : (
                <>
                  <DownloadSimple size={14} />
                  Export JSON
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
            <div>
              <div className="text-sm font-semibold text-[var(--color-foreground)]">
                Clear recent tools
              </div>
              <div className="text-xs text-[var(--color-muted-foreground)]">
                Remove visited tool shortcuts without touching favorites or presets.
              </div>
            </div>
            <button
              type="button"
              onClick={clearRecents}
              disabled={recents.length === 0}
              className="btn-secondary shrink-0 disabled:opacity-40"
            >
              Clear recents
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
            <div>
              <div className="text-sm font-semibold text-[var(--color-foreground)]">
                Clear activity history
              </div>
              <div className="text-xs text-[var(--color-muted-foreground)]">
                Delete past run summaries recorded across tools.
              </div>
            </div>
            <button
              type="button"
              onClick={clearHistory}
              disabled={history.length === 0}
              className="btn-secondary shrink-0 disabled:opacity-40"
            >
              Clear history
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
            <div>
              <div className="text-sm font-semibold text-[var(--color-foreground)]">
                Reset all workbench data
              </div>
              <div className="text-xs text-[var(--color-muted-foreground)]">
                Erase all pinned tools, recents, history, and custom presets.
              </div>
            </div>
            {confirmReset ? (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    clearAllData();
                    setConfirmReset(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--color-destructive)] text-white text-xs font-semibold cursor-pointer"
                >
                  <Trash size={13} />
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="btn-secondary shrink-0 text-[var(--color-destructive)] hover:border-[var(--color-destructive)]"
              >
                Reset data
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
