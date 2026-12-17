import { useSyncExternalStore } from "react";
import { makeStore } from "./localStore";

export interface ToastMsg {
  id: number;
  msg: string;
}

const toastStore = makeStore<ToastMsg | null>("ypc.toast", null, { persist: false });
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
