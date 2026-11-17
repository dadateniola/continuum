// What the app-shell UI has open: the menu and the contact sheet. A tiny
// store so the navbar, pages (a "Get in touch" button) and the panels
// themselves share one source of truth.

// Imports
import { useSyncExternalStore } from "react";

type UiState = { menu: boolean; contact: boolean };
type Listener = () => void;

let state: UiState = { menu: false, contact: false };
const listeners = new Set<Listener>();

const set = (next: Partial<UiState>) => {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
};

export const ui = {
  openMenu: () => set({ menu: true, contact: false }),
  closeMenu: () => set({ menu: false }),
  toggleMenu: () => set({ menu: !state.menu, contact: false }),
  /** Closes the menu too: contact replaces it. */
  openContact: () => set({ contact: true, menu: false }),
  closeContact: () => set({ contact: false }),
};

const subscribe = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const SERVER_STATE: UiState = { menu: false, contact: false };

export const useUi = () =>
  useSyncExternalStore(
    subscribe,
    () => state,
    () => SERVER_STATE,
  );
