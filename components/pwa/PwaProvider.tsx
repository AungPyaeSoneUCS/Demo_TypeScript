"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  EllipsisVertical,
  Share,
  ShieldCheck,
  SquarePlus,
  WifiOff,
  X,
} from "lucide-react";

export type InstallOutcome = "accepted" | "dismissed" | "unavailable";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type PwaContextValue = {
  canInstallNative: boolean;
  installed: boolean;
  isIOS: boolean;
  offlineReady: boolean;
  promptInstall: () => Promise<InstallOutcome>;
  openInstructions: () => void;
};

const PwaContext = createContext<PwaContextValue>({
  canInstallNative: false,
  installed: false,
  isIOS: false,
  offlineReady: false,
  promptInstall: async () => "unavailable",
  openInstructions: () => {},
});

export function usePwa() {
  return useContext(PwaContext);
}

function isStandaloneDisplay() {
  if (typeof window === "undefined") return false;
  const navStandalone =
    (window.navigator as Navigator & { standalone?: boolean }).standalone ===
    true;
  return (
    navStandalone ||
    window.matchMedia("(display-mode: standalone)").matches
  );
}

function detectIOS() {
  if (typeof window === "undefined") return false;
  const ua = window.navigator.userAgent || "";
  if (/iphone|ipad|ipod/i.test(ua)) return true;
  return (
    window.navigator.platform === "MacIntel" &&
    window.navigator.maxTouchPoints > 1
  );
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [canInstallNative, setCanInstallNative] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  const deferredPromptRef = useRef<BeforeInstallPromptEvent | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  /* --------------------- Service worker registration --------------------- */

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }
    if (process.env.NODE_ENV !== "production") return;

    let cancelled = false;

    const register = async () => {
      try {
        await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        const readyReg = await navigator.serviceWorker.ready;
        if (cancelled) return;
        if (readyReg.active) {
          setOfflineReady(true);
          document.documentElement.dataset.pwaSw = "ready";
        }
      } catch {
        // Service worker registration is best-effort (e.g. unsupported context).
      }
    };

    if (document.readyState === "complete") {
      void register();
    } else {
      window.addEventListener("load", register, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("load", register);
    };
  }, []);

  /* --------------- Platform / install lifecycle listeners --------------- */

  useEffect(() => {
    setInstalled(isStandaloneDisplay());
    setIsIOS(detectIOS());

    const media = window.matchMedia("(display-mode: standalone)");
    const onDisplayModeChange = () => setInstalled(isStandaloneDisplay());
    media.addEventListener("change", onDisplayModeChange);

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      deferredPromptRef.current = event as BeforeInstallPromptEvent;
      setCanInstallNative(true);
    };

    const onAppInstalled = () => {
      deferredPromptRef.current = null;
      setCanInstallNative(false);
      setInstalled(true);
      setInstructionsOpen(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      media.removeEventListener("change", onDisplayModeChange);
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  /* ---------------------------- Modal effects --------------------------- */

  useEffect(() => {
    if (!instructionsOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInstructionsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [instructionsOpen]);

  /* ------------------------------ Actions -------------------------------- */

  const promptInstall = useCallback(async (): Promise<InstallOutcome> => {
    const promptEvent = deferredPromptRef.current;
    if (!promptEvent) return "unavailable";

    try {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      deferredPromptRef.current = null;
      setCanInstallNative(false);
      if (choice.outcome === "accepted") {
        setInstalled(true);
        setInstructionsOpen(false);
      }
      return choice.outcome;
    } catch {
      deferredPromptRef.current = null;
      setCanInstallNative(false);
      return "unavailable";
    }
  }, []);

  const openInstructions = useCallback(() => setInstructionsOpen(true), []);
  const closeInstructions = useCallback(() => setInstructionsOpen(false), []);

  return (
    <PwaContext.Provider
      value={{
        canInstallNative,
        installed,
        isIOS,
        offlineReady,
        promptInstall,
        openInstructions,
      }}
    >
      {children}
      <AnimatePresence>
        {instructionsOpen ? (
          <motion.div
            key="pwa-install-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={closeInstructions}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/55 p-3 backdrop-blur-sm sm:items-center sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="pwa-install-title"
              data-testid="pwa-install-dialog"
              initial={{ opacity: 0, y: 28, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border border-hairline bg-surface text-ink shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-hairline px-5 pt-5 pb-4">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/icons/icon-192.png"
                    alt="Motion Lab app icon"
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-xl shadow-md"
                  />
                  <div>
                    <h2
                      id="pwa-install-title"
                      className="text-base font-semibold tracking-tight text-ink"
                    >
                      Install Motion Lab
                    </h2>
                    <p className="mt-0.5 text-xs text-muted">
                      {isIOS
                        ? "Add to your iPhone or iPad Home Screen"
                        : "Install as an app for full-screen access"}
                    </p>
                  </div>
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={closeInstructions}
                  aria-label="Close install instructions"
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-hairline text-muted transition-colors hover:text-ink"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-3.5 px-5 py-4">
                {isIOS ? (
                  <>
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500/12 text-orange-500">
                        <Share size={16} />
                      </span>
                      <p className="text-xs leading-relaxed text-muted sm:text-sm">
                        <span className="font-semibold text-ink">1. Tap Share</span>{" "}
                        in Safari&apos;s bottom toolbar (or top toolbar on iPad).
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500/12 text-orange-500">
                        <SquarePlus size={16} />
                      </span>
                      <p className="text-xs leading-relaxed text-muted sm:text-sm">
                        <span className="font-semibold text-ink">
                          2. Choose &ldquo;Add to Home Screen&rdquo;
                        </span>{" "}
                        — scroll down the share sheet if you don&apos;t see it.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-500">
                        <CheckCircle2 size={16} />
                      </span>
                      <p className="text-xs leading-relaxed text-muted sm:text-sm">
                        <span className="font-semibold text-ink">
                          3. Tap &ldquo;Add&rdquo;
                        </span>{" "}
                        — Motion Lab opens full-screen from its own app icon.
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500/12 text-orange-500">
                        <SquarePlus size={16} />
                      </span>
                      <p className="text-xs leading-relaxed text-muted sm:text-sm">
                        <span className="font-semibold text-ink">
                          1. Look for the install icon
                        </span>{" "}
                        on the right side of your browser&apos;s address bar and
                        click it.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-orange-500/12 text-orange-500">
                        <EllipsisVertical size={16} />
                      </span>
                      <p className="text-xs leading-relaxed text-muted sm:text-sm">
                        <span className="font-semibold text-ink">
                          2. Or open the browser menu
                        </span>{" "}
                        (⋮) and select{" "}
                        <span className="font-medium text-ink">
                          &ldquo;Install Motion Lab…&rdquo;
                        </span>{" "}
                        or &ldquo;Cast, save, and share → Install page as
                        app&rdquo;.
                      </p>
                    </div>
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-500">
                        <CheckCircle2 size={16} />
                      </span>
                      <p className="text-xs leading-relaxed text-muted sm:text-sm">
                        <span className="font-semibold text-ink">
                          3. On mobile browsers
                        </span>{" "}
                        choose &ldquo;Add to Home screen&rdquo; from the browser
                        menu.
                      </p>
                    </div>
                  </>
                )}

                <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.07] px-3.5 py-3 text-xs leading-relaxed text-emerald-700 dark:text-emerald-200">
                  <WifiOff size={15} className="mt-0.5 shrink-0" />
                  <span>
                    Offline-ready app shell: installed pages, icons, and recently
                    viewed demos stay available without a connection.
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-hairline px-5 py-3.5">
                <span className="inline-flex items-center gap-1.5 text-[11px] text-subtle">
                  <ShieldCheck size={13} />
                  No app store required
                </span>
                <button
                  type="button"
                  onClick={closeInstructions}
                  className="cursor-pointer rounded-xl bg-[var(--cta-bg)] px-4 py-2 text-xs font-semibold text-[var(--cta-ink)] transition-opacity hover:opacity-85"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </PwaContext.Provider>
  );
}
