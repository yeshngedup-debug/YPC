/* Tiny localStorage-backed store with subscribe/get/set. Shared by the
   session, member-registry and toast stores. */

const read = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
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

export function makeStore<T>(key: string, initial: T, persist = true) {
  let state = persist ? read(key, initial) : initial;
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
