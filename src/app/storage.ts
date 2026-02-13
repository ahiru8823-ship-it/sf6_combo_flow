const LS_KEY = "sf6_combo_flow_state_v1";

export function saveLocal(state: unknown) {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

export function loadLocal<T>(): T | null {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export function clearLocal() {
  localStorage.removeItem(LS_KEY);
}
