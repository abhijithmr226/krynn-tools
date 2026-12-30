import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { getTool } from "./tools";

export interface SavedToolRef {
  categorySlug: string;
  slug: string;
  name: string;
  icon: string;
  category: string;
  timestamp: number;
}

export interface HistoryEntry {
  id: string;
  categorySlug: string;
  slug: string;
  toolName: string;
  summary: string;
  timestamp: number;
}

export interface ToolPreset {
  id: string;
  name: string;
  values: Record<string, unknown>;
  createdAt: number;
}

interface WorkspaceState {
  favorites: SavedToolRef[];
  recents: SavedToolRef[];
  history: HistoryEntry[];
  presets: Record<string, ToolPreset[]>;
}

const STORAGE_KEY = "krynn_workspace_v1";
const MAX_RECENTS = 12;
const MAX_HISTORY = 30;
const MAX_PRESETS_PER_TOOL = 12;

const EMPTY_STATE: WorkspaceState = {
  favorites: [],
  recents: [],
  history: [],
  presets: {},
};

function readInitialState(): WorkspaceState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    return {
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      recents: Array.isArray(parsed.recents) ? parsed.recents : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      presets:
        parsed.presets && typeof parsed.presets === "object"
          ? parsed.presets
          : {},
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function getToolKey(categorySlug: string, slug: string): string {
  return `${categorySlug}/${slug}`;
}

interface WorkspaceContextValue {
  favorites: SavedToolRef[];
  recents: SavedToolRef[];
  history: HistoryEntry[];
  presets: Record<string, ToolPreset[]>;
  focusMode: boolean;
  setFocusMode: (val: boolean) => void;
  toggleFocusMode: () => void;
  isFavorite: (categorySlug: string, slug: string) => boolean;
  toggleFavorite: (categorySlug: string, slug: string) => void;
  recordVisit: (categorySlug: string, slug: string) => void;
  addHistoryEntry: (
    categorySlug: string,
    slug: string,
    summary: string
  ) => void;
  removeHistoryEntry: (id: string) => void;
  clearHistory: () => void;
  clearRecents: () => void;
  getPresetsForTool: (categorySlug: string, slug: string) => ToolPreset[];
  savePreset: (
    categorySlug: string,
    slug: string,
    name: string,
    values: Record<string, unknown>
  ) => void;
  deletePreset: (categorySlug: string, slug: string, id: string) => void;
  exportData: () => string;
  clearAllData: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(EMPTY_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [focusMode, setFocusMode] = useState(false);

  useEffect(() => {
    setState(readInitialState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state, hydrated]);

  const toggleFocusMode = useCallback(() => {
    setFocusMode((prev) => !prev);
  }, []);

  const isFavorite = useCallback(
    (categorySlug: string, slug: string) => {
      return state.favorites.some(
        (f) => f.categorySlug === categorySlug && f.slug === slug
      );
    },
    [state.favorites]
  );

  const toggleFavorite = useCallback((categorySlug: string, slug: string) => {
    const tool = getTool(categorySlug, slug);
    if (!tool) return;
    setState((prev) => {
      const exists = prev.favorites.some(
        (f) => f.categorySlug === categorySlug && f.slug === slug
      );
      if (exists) {
        return {
          ...prev,
          favorites: prev.favorites.filter(
            (f) => !(f.categorySlug === categorySlug && f.slug === slug)
          ),
        };
      }
      const next: SavedToolRef = {
        categorySlug: tool.categorySlug,
        slug: tool.slug,
        name: tool.name,
        icon: tool.icon,
        category: tool.category,
        timestamp: Date.now(),
      };
      return { ...prev, favorites: [next, ...prev.favorites] };
    });
  }, []);

  const recordVisit = useCallback((categorySlug: string, slug: string) => {
    const tool = getTool(categorySlug, slug);
    if (!tool) return;
    setState((prev) => {
      const top = prev.recents[0];
      if (top && top.categorySlug === categorySlug && top.slug === slug) {
        return prev;
      }
      const filtered = prev.recents.filter(
        (r) => !(r.categorySlug === categorySlug && r.slug === slug)
      );
      const next: SavedToolRef = {
        categorySlug: tool.categorySlug,
        slug: tool.slug,
        name: tool.name,
        icon: tool.icon,
        category: tool.category,
        timestamp: Date.now(),
      };
      return { ...prev, recents: [next, ...filtered].slice(0, MAX_RECENTS) };
    });
  }, []);

  const addHistoryEntry = useCallback(
    (categorySlug: string, slug: string, summary: string) => {
      const tool = getTool(categorySlug, slug);
      const toolName = tool?.name ?? slug;
      setState((prev) => {
        const entry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          categorySlug,
          slug,
          toolName,
          summary,
          timestamp: Date.now(),
        };
        return { ...prev, history: [entry, ...prev.history].slice(0, MAX_HISTORY) };
      });
    },
    []
  );

  const removeHistoryEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== id),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((prev) => ({ ...prev, history: [] }));
  }, []);

  const clearRecents = useCallback(() => {
    setState((prev) => ({ ...prev, recents: [] }));
  }, []);

  const getPresetsForTool = useCallback(
    (categorySlug: string, slug: string): ToolPreset[] => {
      return state.presets[getToolKey(categorySlug, slug)] ?? [];
    },
    [state.presets]
  );

  const savePreset = useCallback(
    (
      categorySlug: string,
      slug: string,
      name: string,
      values: Record<string, unknown>
    ) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const key = getToolKey(categorySlug, slug);
      setState((prev) => {
        const existing = prev.presets[key] ?? [];
        const newPreset: ToolPreset = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmed,
          values,
          createdAt: Date.now(),
        };
        return {
          ...prev,
          presets: {
            ...prev.presets,
            [key]: [newPreset, ...existing.filter((p) => p.name !== trimmed)].slice(
              0,
              MAX_PRESETS_PER_TOOL
            ),
          },
        };
      });
    },
    []
  );

  const deletePreset = useCallback(
    (categorySlug: string, slug: string, id: string) => {
      const key = getToolKey(categorySlug, slug);
      setState((prev) => ({
        ...prev,
        presets: {
          ...prev.presets,
          [key]: (prev.presets[key] ?? []).filter((p) => p.id !== id),
        },
      }));
    },
    []
  );

  const exportData = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const clearAllData = useCallback(() => {
    setState(EMPTY_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      favorites: state.favorites,
      recents: state.recents,
      history: state.history,
      presets: state.presets,
      focusMode,
      setFocusMode,
      toggleFocusMode,
      isFavorite,
      toggleFavorite,
      recordVisit,
      addHistoryEntry,
      removeHistoryEntry,
      clearHistory,
      clearRecents,
      getPresetsForTool,
      savePreset,
      deletePreset,
      exportData,
      clearAllData,
    }),
    [
      state,
      focusMode,
      toggleFocusMode,
      isFavorite,
      toggleFavorite,
      recordVisit,
      addHistoryEntry,
      removeHistoryEntry,
      clearHistory,
      clearRecents,
      getPresetsForTool,
      savePreset,
      deletePreset,
      exportData,
      clearAllData,
    ]
  );

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used within WorkspaceProvider");
  }
  return ctx;
}
