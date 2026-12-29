"use client";

import { Check, Download } from "lucide-react";
import { usePwa } from "@/components/pwa/PwaProvider";

export default function PwaInstallButton({
  className = "",
}: {
  className?: string;
}) {
  const { canInstallNative, installed, promptInstall, openInstructions } =
    usePwa();

  if (installed) {
    return (
      <span
        data-testid="pwa-installed-badge"
        aria-label="Motion Lab app installed"
        title="Motion Lab is installed"
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-300 sm:px-3 ${className}`}
      >
        <Check size={14} strokeWidth={2.5} />
        <span className="hidden sm:inline">Installed</span>
      </span>
    );
  }

  const handleClick = async () => {
    const outcome = await promptInstall();
    if (outcome === "unavailable") {
      openInstructions();
    }
  };

  return (
    <button
      type="button"
      data-testid="pwa-install-button"
      data-native-prompt={canInstallNative ? "true" : "false"}
      onClick={handleClick}
      aria-label={
        canInstallNative
          ? "Install Motion Lab app"
          : "Install Motion Lab app (show instructions)"
      }
      title={canInstallNative ? "Install Motion Lab" : "How to install Motion Lab"}
      className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-200 sm:px-3 ${className}`}
    >
      <Download size={15} />
      <span className="hidden sm:inline">Install</span>
    </button>
  );
}
