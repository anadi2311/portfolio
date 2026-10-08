"use client";

import { useSyncExternalStore } from "react";

/**
 * The theme is the visitor's: night (lamp on) by default, day only when they pick it.
 * The beam never changes the theme. This store only remembers whether they paused the shore's motion.
 */
const KEY = "shore-paused";
const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const listeners = new Set<() => void>();

function readPaused(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

/** Sync read for the shore RAF loop. */
export function getMotionPaused(): boolean {
  if (typeof window === "undefined") return false;
  return readPaused();
}

function subscribePaused(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function setMotionPaused(paused: boolean) {
  try {
    if (paused) window.localStorage.setItem(KEY, "1");
    else window.localStorage.removeItem(KEY);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  listeners.forEach((listener) => listener());
}

export function useMotionPaused(): boolean {
  return useSyncExternalStore(subscribePaused, readPaused, () => false);
}

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
}

const noopSubscribe = () => () => {};

export function useIsClient() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}
