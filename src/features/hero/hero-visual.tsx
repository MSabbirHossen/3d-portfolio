"use client";

import React, {
  Component,
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useResolvedTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { canRunScene } from "./can-run-scene";

const Scene = lazy(() => import("./scene"));

/**
 * poster: the still image only. loading: the still image while 3D loads.
 * ready: 3D on screen. failed: back to the still image for good.
 */
type Stage = "poster" | "loading" | "ready" | "failed";

class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  componentDidCatch() {
    this.props.onFail();
  }

  render() {
    return this.state.broken ? null : this.props.children;
  }
}

export function HeroVisual({ screenshots }: { screenshots: { light: string; dark: string } }) {
  const theme = useResolvedTheme();
  const [progress, setStage] = useState<Stage>("poster");
  const [readyTheme, setReadyTheme] = useState<"light" | "dark" | null>(null);
  // After a theme change the still image returns until the new scene has drawn.
  const stage = progress === "ready" && readyTheme !== theme ? "loading" : progress;
  const [active, setActive] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  const ready = useCallback(() => {
    setReadyTheme(theme);
    setStage("ready");
  }, [theme]);
  const fail = useCallback(() => setStage("failed"), []);

  useEffect(() => {
    const element = box.current;
    if (!element) return;

    let inView = false;
    const sync = () => setActive(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);

    // Text and still image first. 3D starts once the page has loaded and is idle.
    let cancelled = false;
    const begin = () => {
      const start = () => {
        if (!cancelled && canRunScene()) {
          setStage((current) => (current === "poster" ? "loading" : current));
        }
      };
      if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 2000 });
      else setTimeout(start, 300);
    };
    // Phones have less power, so there 3D also waits for the first scroll or tap.
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const canBegin = isTouch ? window.scrollY > 0 : document.readyState === "complete";
    const signals = isTouch ? ["scroll", "pointerdown"] : ["load"];
    if (canBegin) begin();
    else signals.forEach((name) => window.addEventListener(name, begin, { once: true }));

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => {
      if (reducedMotion.matches) setStage("poster");
      else begin();
    };
    reducedMotion.addEventListener("change", onMotionChange);

    return () => {
      cancelled = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      signals.forEach((name) => window.removeEventListener(name, begin));
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  const showScene = stage === "loading" || stage === "ready";
  const fade = "absolute inset-0 size-full transition-opacity duration-500 ease-out";

  return (
    <div ref={box} data-hero-stage={stage} aria-hidden="true" className="relative aspect-[7/6]">
      {(["light", "dark"] as const).map((name) => (
        // Rendered from the same scene by scripts/capture-hero.mjs.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={name}
          src={`/hero/${name}.webp`}
          alt=""
          width={1400}
          height={1200}
          loading="lazy"
          className={cn(
            fade,
            name === "light" ? "dark:hidden" : "hidden dark:block",
            stage === "ready" && "opacity-0",
          )}
        />
      ))}
      {showScene && (
        <div className={cn(fade, stage === "loading" && "opacity-0")}>
          <SceneBoundary onFail={fail}>
            <Suspense fallback={null}>
              {/* A new theme is a new set of materials, so start the scene again. */}
              <Scene
                key={theme}
                theme={theme}
                screenshot={screenshots[theme]}
                active={active}
                onReady={ready}
                onFail={fail}
              />
            </Suspense>
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}
