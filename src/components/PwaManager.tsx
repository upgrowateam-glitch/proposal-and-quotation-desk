"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaManager() {
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.error("Service worker registration failed:", err);
      });
    }

    function handleBeforeInstallPrompt(e: Event) {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
    };
  }, []);

  async function handleInstall() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === "accepted") {
      setInstallPrompt(null);
    }
  }

  if (!installPrompt || dismissed) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-[#17251F] text-white px-4 py-3 rounded-2xl shadow-lg border border-[#1D6B4C] flex items-center gap-3 max-w-sm">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold">Install ProposalDesk</p>
        <p className="text-[11px] text-gray-300">
          Add to your home screen for quick app access.
        </p>
      </div>
      <button
        type="button"
        onClick={handleInstall}
        className="px-3 py-1.5 rounded-lg bg-[#D9F06B] text-[#17251F] text-xs font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5" />
        <span>Install</span>
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="p-1 text-gray-400 hover:text-white cursor-pointer"
        aria-label="Dismiss install prompt"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
