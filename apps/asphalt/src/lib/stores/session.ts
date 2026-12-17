import { useSyncExternalStore } from "react";
import { makeStore } from "./localStore";

export interface User {
  name: string;
  email: string;
}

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
