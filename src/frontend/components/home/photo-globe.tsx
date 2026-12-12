"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";

const rad = Math.PI / 180;
// Fibonacci spacing keeps the photographs apart even near the poles.
const photos = Array.from({ length: 56 }, (_, index) => {
  const y = 1 - (2 * index) / 55;
  const radius = Math.sqrt(1 - y * y);
  const angle = Math.PI * (3 - Math.sqrt(5)) * index;
  const x = radius * Math.cos(angle);
  const z = radius * Math.sin(angle);
  return {
    x,
    y,
    z,
    transform: `rotateY(${Math.atan2(x, z) / rad}deg) rotateX(${-Math.asin(y) / rad}deg) translateZ(272px)`,
  };
});

export function PhotoGlobe() {
  const { language } = useLocale();
  const [paused, setPaused] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const sphere = useRef<HTMLDivElement>(null);
  const motion = useRef({ turn: -25, tilt: -14, speed: 7 });
  const drag = useRef<{ x: number; y: number; time: number } | null>(null);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const box = stage.current!;
    const globe = sphere.current!;
    const sheets = Array.from(globe.children) as HTMLElement[];
    const state = motion.current;
    let frame = 0;
    let last = performance.now();
    function paint(now: number) {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (!paused && !drag.current) {
        state.turn += state.speed * dt;
        state.speed += (7 - state.speed) * dt * 1.6;
      }
      globe.style.transform = `rotateX(${state.tilt}deg) rotateY(${state.turn}deg)`;
      const sy = Math.sin(state.turn * rad),
        cy = Math.cos(state.turn * rad);
      const sx = Math.sin(state.tilt * rad),
        cx = Math.cos(state.tilt * rad);
      photos.forEach(({ x, y, z }, i) => {
        const depth = (-y * sx + (z * cy - x * sy) * cx + 1) / 2;
        sheets[i].style.opacity = String(0.07 + 0.93 * Math.max(0, depth) ** 1.5);
      });
    }
    function tick(now: number) {
      paint(now);
      frame = requestAnimationFrame(tick);
    }
    const resize = new ResizeObserver(() => {
      box.style.setProperty("--scale", String(box.clientWidth / 628));
    });
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !paused) frame = requestAnimationFrame(tick);
    });
    const update = () => {
      if (paused) paint(performance.now());
    };
    box.addEventListener("pointermove", update, { passive: true });
    resize.observe(box);
    observer.observe(box);
    paint(last);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      box.removeEventListener("pointermove", update);
    };
  }, [paused]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[min(39rem,68vh)]">
      <div
        ref={stage}
        aria-hidden="true"
        className="absolute inset-0 grid touch-pan-y cursor-grab place-items-center overflow-hidden select-none active:cursor-grabbing"
        style={{ perspective: "1400px" }}
        onPointerDown={(event) => {
          if (!event.isPrimary) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          drag.current = { x: event.clientX, y: event.clientY, time: performance.now() };
        }}
        onPointerMoveCapture={(event) => {
          const prev = drag.current;
          if (!prev || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const now = performance.now();
          const dx = (event.clientX - prev.x) * 0.32;
          const state = motion.current;
          state.turn += dx;
          state.tilt = Math.max(-52, Math.min(52, state.tilt - (event.clientY - prev.y) * 0.22));
          state.speed = Math.max(-240, Math.min(240, (dx * 1000) / Math.max(8, now - prev.time)));
          drag.current = { x: event.clientX, y: event.clientY, time: now };
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
      >
        <div style={{ transform: "scale(var(--scale, 0))", transformStyle: "preserve-3d" }}>
          <div ref={sphere} style={{ transformStyle: "preserve-3d" }}>
            {photos.map((photo, i) => (
              <Image
                key={i}
                src={`/globe/${i}.webp`}
                alt=""
                width={64}
                height={86}
                unoptimized
                draggable={false}
                className="pointer-events-none absolute -top-[43px] -left-8 h-[86px] w-16 max-w-none object-cover"
                style={{ transform: photo.transform }}
              />
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="absolute right-0 bottom-0 grid size-11 place-items-center rounded-full text-[var(--muted)] hover:bg-[var(--surface)]"
        aria-label={
          language === "es"
            ? paused
              ? "Girar esfera"
              : "Pausar esfera"
            : paused
              ? "Rotate sphere"
              : "Pause sphere"
        }
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </div>
  );
}
