"use client";

// React runs a page's layout effects before its Stage attaches its refs (a
// child's effects run before its parent's). Page hooks that need the stage's
// elements queue themselves here; the Stage runs them once its refs exist,
// still before the first paint.

// Imports
import { useCallback, useLayoutEffect, useRef } from "react";

/**
 * Call it where the queue should run: after the layout effects that must
 * come first (scroll restore), before the ones that must come after (the
 * enter animation).
 */
export const useMountQueue = () => {
  const mountedRef = useRef(false);
  const pendingRef = useRef(new Set<() => void>());

  const whenMounted = useCallback((callback: () => void) => {
    if (mountedRef.current) {
      callback();
      return () => {};
    }
    pendingRef.current.add(callback);
    return () => {
      pendingRef.current.delete(callback);
    };
  }, []);

  // Refs are attached now: run the page's waiting hooks (ScrollTriggers see
  // the restored position; intros set their starting state), all before the
  // enter animation measures anything.
  useLayoutEffect(() => {
    mountedRef.current = true;
    const pending = [...pendingRef.current];
    pendingRef.current.clear();
    pending.forEach((callback) => callback());

    return () => {
      mountedRef.current = false;
    };
  }, []);

  return { whenMounted };
};
