"use client";

import { useEffect } from "react";

/**
 * Prevents mouse-wheel / trackpad scrolling from accidentally incrementing or
 * decrementing focused <input type="number"> fields anywhere in the app.
 */
export function NumberScrollGuard() {
  useEffect(() => {
    function handleWheel(e: WheelEvent) {
      const target = e.target;
      if (target instanceof HTMLInputElement && target.type === "number") {
        target.blur();
      } else if (
        document.activeElement instanceof HTMLInputElement &&
        document.activeElement.type === "number"
      ) {
        document.activeElement.blur();
      }
    }

    window.addEventListener("wheel", handleWheel, { passive: true });
    return () => window.removeEventListener("wheel", handleWheel);
  }, []);

  return null;
}
