import { useSyncExternalStore } from "react";

export interface User {
  name: string;
  email: string;
}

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
  } catch {
    /* storage can be unavailable in private mode — the UI still works */
  }
};

function makeStore<T>(key: string, initial: T, persist = true) {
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
      if (persist) write(key, next);
      subs.forEach((f) => f());
    },
  };
}

/* --------------------------------------------------------------- sign-ups */

const signupStore = makeStore<string[]>("ypc.signups.v1", []);

export function useSignups() {
  const ids = useSyncExternalStore(signupStore.subscribe, signupStore.get, signupStore.get);

  return {
    ids,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => {
      signupStore.set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    },
    count: (id: string, base: number) => base + (ids.includes(id) ? 1 : 0),
  };
}

/* ------------------------------------------------------------------- user */

const userStore = makeStore<User | null>("ypc.user.v1", null);

export function useUser() {
  const user = useSyncExternalStore(userStore.subscribe, userStore.get, userStore.get);

  return {
    user,
    signIn: (name: string, email: string) =>
      userStore.set({ name: name.trim() || "Builder", email: email.trim() }),
    signOut: () => userStore.set(null),
    initials: (user?.name ?? "You")
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join(""),
  };
}

/* ------------------------------------------------------------------ toast */

export interface ToastMsg {
  id: number;
  msg: string;
}

const toastStore = makeStore<ToastMsg | null>("ypc.toast", null, false);
let nextToastId = 1;

export function showToast(msg: string) {
  toastStore.set({ id: nextToastId++, msg });
}

export function useToastState() {
  return useSyncExternalStore(toastStore.subscribe, toastStore.get, toastStore.get);
}

export function clearToast(id: number) {
  if (toastStore.get()?.id === id) toastStore.set(null);
}
