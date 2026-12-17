/* Tiny localStorage-backed store with subscribe/get/set. Shared by the
   session, member-registry, toast and board stores. */

interface StoreOptions {
  /** write changes to localStorage (default true) */
  persist?: boolean;
  /** fill missing top-level fields from `initial` when reading an object */
  merge?: boolean;
}

const read = <T,>(key: string, fallback: T, merge: boolean): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    if (merge) {
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return fallback;
      return { ...(fallback as object), ...(parsed as object) } as T;
    }
    return parsed;
  } catch {
    return fallback;
  }
};

const write = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    /* storage can be unavailable in private mode — the UI still works */
    return false;
  }
};

export function makeStore<T>(key: string, initial: T, opts: StoreOptions = {}) {
  const { persist = true, merge = false } = opts;
  let state = persist ? read(key, initial, merge) : initial;
  const subs = new Set<() => void>();
  return {
    subscribe(cb: () => void) {
      subs.add(cb);
      return () => {
        subs.delete(cb);
      };
    },
    get(): T {
      return state;
    },
    set(next: T) {
      state = next;
      const saved = persist ? write(key, next) : true;
      subs.forEach((f) => f());
      return saved;
    },
  };
}
