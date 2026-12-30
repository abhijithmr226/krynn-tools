import { useState } from "react";
import { useWorkspace, type ToolPreset } from "@/lib/workspace-store";
import { BookmarkSimple, Plus, Trash, Check } from "@phosphor-icons/react";

interface ToolPresetBarProps {
  categorySlug: string;
  toolSlug: string;
  currentValues: Record<string, unknown>;
  onApply: (values: Record<string, unknown>) => void;
  builtInPresets?: Array<{ label: string; values: Record<string, unknown> }>;
}

export function ToolPresetBar({
  categorySlug,
  toolSlug,
  currentValues,
  onApply,
  builtInPresets = [],
}: ToolPresetBarProps) {
  const { getPresetsForTool, savePreset, deletePreset } = useWorkspace();
  const savedPresets = getPresetsForTool(categorySlug, toolSlug);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [justSaved, setJustSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    savePreset(categorySlug, toolSlug, trimmed, currentValues);
    setName("");
    setAdding(false);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1800);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-[var(--color-border)]">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-muted-foreground)] mr-1 shrink-0">
        <BookmarkSimple size={14} weight="regular" />
        Presets
      </span>

      {builtInPresets.map((preset) => (
        <button
          key={preset.label}
          type="button"
          onClick={() => onApply(preset.values)}
          className="px-2.5 py-1 text-xs font-medium rounded-md border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-muted-foreground)] hover:border-[var(--color-foreground)] hover:text-[var(--color-foreground)] transition-colors whitespace-nowrap cursor-pointer"
        >
          {preset.label}
        </button>
      ))}

      {savedPresets.map((preset: ToolPreset) => (
        <div
          key={preset.id}
          className="inline-flex items-center rounded-md border border-[var(--color-border)] bg-[var(--color-muted)] overflow-hidden"
        >
          <button
            type="button"
            onClick={() => onApply(preset.values)}
            className="px-2.5 py-1 text-xs font-medium text-[var(--color-foreground)] hover:bg-[var(--color-border)]/50 transition-colors whitespace-nowrap cursor-pointer"
          >
            {preset.name}
          </button>
          <button
            type="button"
            onClick={() => deletePreset(categorySlug, toolSlug, preset.id)}
            aria-label={`Delete preset ${preset.name}`}
            className="px-1.5 py-1 text-[var(--color-muted-foreground)] hover:text-[var(--color-destructive)] border-l border-[var(--color-border)] transition-colors cursor-pointer"
          >
            <Trash size={12} />
          </button>
        </div>
      ))}

      {adding ? (
        <form onSubmit={handleSave} className="inline-flex items-center gap-1.5 ml-auto">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Preset name…"
            autoFocus
            maxLength={32}
            className="h-7 w-36 rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-2 text-xs text-[var(--color-foreground)] focus:border-[var(--color-foreground)] focus:outline-none"
            style={{ minHeight: "auto", padding: "0.25rem 0.5rem" }}
          />
          <button
            type="submit"
            disabled={!name.trim()}
            className="h-7 px-2.5 rounded-md bg-[var(--color-foreground)] text-[var(--color-background)] text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => {
              setAdding(false);
              setName("");
            }}
            className="h-7 px-2 rounded-md text-xs text-[var(--color-muted-foreground)] hover:text-[var(--color-foreground)] cursor-pointer"
          >
            Cancel
          </button>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="ml-auto inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-dashed border-[var(--color-border)] text-[var(--color-muted-foreground)] hover:border-[var(--color-foreground)] hover:text-[var(--color-foreground)] transition-colors whitespace-nowrap cursor-pointer"
        >
          {justSaved ? (
            <>
              <Check size={12} weight="bold" className="text-[var(--color-success)]" />
              Saved
            </>
          ) : (
            <>
              <Plus size={12} weight="bold" />
              Save preset
            </>
          )}
        </button>
      )}
    </div>
  );
}
