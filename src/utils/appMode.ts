export type AppMode = "real" | "demo";
export interface AppRuntimeMeta { mode: AppMode; demoEnabled: boolean; }

export const APP_RUNTIME_KEY = "ncs_app_runtime";
const DEFAULT_RUNTIME_META: AppRuntimeMeta = { mode: "real", demoEnabled: false };

export function getAppRuntimeMeta(): AppRuntimeMeta {
  try {
    const raw = localStorage.getItem(APP_RUNTIME_KEY);
    if (!raw) return { ...DEFAULT_RUNTIME_META };
    const parsed = JSON.parse(raw) as Partial<AppRuntimeMeta>;
    const mode: AppMode = parsed.mode === "demo" ? "demo" : "real";
    return { mode, demoEnabled: mode === "demo" ? true : !!parsed.demoEnabled };
  } catch {
    return { ...DEFAULT_RUNTIME_META };
  }
}

export function setAppMode(mode: AppMode): AppRuntimeMeta {
  const meta: AppRuntimeMeta = { mode, demoEnabled: mode === "demo" };
  localStorage.setItem(APP_RUNTIME_KEY, JSON.stringify(meta));
  return meta;
}

export function getAppMode(): AppMode {
  return getAppRuntimeMeta().mode;
}
