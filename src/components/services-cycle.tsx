"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { AccentText } from "@/components/accent-text";
import { Reveal } from "@/components/reveal";
import { stripAccent } from "@/lib/accent";
import type { LandingServiceItem } from "@/lib/data";

// Geometría del anillo (desde lg): un cuadro de 720px con los servicios
// repartidos sobre un círculo de 310px de radio, en porcentaje para que todo
// (nodos, pulso y estela) se calcule sobre la misma medida.
const RADIUS_PCT = (310 / 720) * 100;
const AUTOPLAY_MS = 5000;

const pad = (n: number) => String(n).padStart(2, "0");
const shortLabel = (title: string) => stripAccent(title).replace(/\.$/, "");

/**
 * Servicios como un ciclo de mejora continua (estilo "cycle" de la landing).
 *
 * Desde lg: los servicios son nodos sobre un anillo, un pulso rosa lo recorre
 * y el del nodo activo se cuenta en el centro. Avanza solo cada 5 s, siempre
 * hacia adelante (el pulso da la vuelta, no retrocede), y se frena con el
 * mouse o el foco encima, fuera de pantalla o con reduced-motion. Los nodos
 * son pestañas (flechas para moverse entre ellas).
 *
 * Hasta lg: una línea de tiempo vertical con todos los textos a la vista, que
 * cierra volviendo al principio. Ahí no entra el anillo con texto legible.
 */
export function ServicesCycle({ services }: { services: LandingServiceItem[] }) {
  const count = services.length;
  const [active, setActive] = useState(0);
  // Ángulo acumulado del pulso: siempre suma, para que gire hacia adelante.
  const [turn, setTurn] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = 360 / count;

  const goTo = (index: number) => {
    const next = ((index % count) + count) % count;
    if (next === active) return;
    setTurn((t) => t + ((next - active + count) % count) * step);
    setActive(next);
  };

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const ring = ringRef.current;
    if (!ring) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.4 });
    observer.observe(ring);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || reducedMotion || count < 2) return;
    const id = window.setInterval(() => {
      if (!document.hidden) goTo(active + 1);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
    // goTo se recrea en cada render; active ya está en las dependencias.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, visible, reducedMotion, count, active]);

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let target: number | null = null;
    if (e.key in moves) target = index + moves[e.key];
    if (e.key === "Home") target = 0;
    if (e.key === "End") target = count - 1;
    if (target === null) return;
    e.preventDefault();
    const next = ((target % count) + count) % count;
    goTo(next);
    tabRefs.current[next]?.focus();
  };

  if (count === 0) return null;

  return (
    <>
      {/* Desde lg: el anillo. */}
      <Reveal className="mt-10 hidden justify-center lg:flex">
        <div
          ref={ringRef}
          className="relative aspect-square w-[720px] max-w-full"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setPaused(false);
          }}
        >
          {/* Anillo punteado */}
          <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
            <circle
              cx="50"
              cy="50"
              r={RADIUS_PCT}
              fill="none"
              stroke="rgb(255 255 255 / 0.14)"
              strokeWidth="0.25"
              strokeDasharray="0.9 1.1"
            />
          </svg>

          {/* Pulso: una capa del tamaño del anillo que gira hasta el nodo
              activo, con una estela de un tramo detrás del punto. */}
          <div
            aria-hidden="true"
            className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(0.65,0,0.35,1)]"
            style={{ transform: `rotate(${turn}deg)` }}
          >
            <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full overflow-visible">
              {/* pathLength 360: la estela va de 210 a 270, es decir, los
                  60° que preceden al tope del círculo (donde está el punto). */}
              <circle
                cx="50"
                cy="50"
                r={RADIUS_PCT}
                fill="none"
                stroke="var(--color-accent)"
                strokeWidth="0.45"
                strokeLinecap="round"
                pathLength={360}
                strokeDasharray="60 300"
                strokeDashoffset={-210}
                opacity="0.85"
              />
            </svg>
            <span
              className="absolute left-1/2 flex h-4 w-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ top: `${50 - RADIUS_PCT}%` }}
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent/60" />
              <span className="relative h-3 w-3 rounded-full bg-accent shadow-[0_0_18px_4px_rgb(217_11_145/0.55)]" />
            </span>
          </div>

          {/* Nodos (pestañas) */}
          <div role="tablist" aria-label="Servicios" aria-orientation="horizontal">
            {services.map((service, i) => {
              const angle = ((-90 + i * step) * Math.PI) / 180;
              const isActive = i === active;
              return (
                <button
                  key={service.title}
                  ref={(el) => {
                    tabRefs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`cycle-tab-${i}`}
                  aria-selected={isActive}
                  aria-controls={`cycle-panel-${i}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => goTo(i)}
                  onMouseEnter={() => goTo(i)}
                  onKeyDown={(e) => onTabKeyDown(e, i)}
                  className={`absolute flex w-[196px] -translate-x-1/2 -translate-y-1/2 items-center gap-3 rounded-full border px-4 py-2.5 text-left transition-[background-color,border-color,box-shadow,color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive
                      ? "border-accent bg-accent text-white shadow-[0_0_32px_rgb(217_11_145/0.45)]"
                      : "border-white/15 bg-card text-white/75 hover:border-accent/60 hover:text-white"
                  }`}
                  style={{
                    left: `${50 + RADIUS_PCT * Math.cos(angle)}%`,
                    top: `${50 + RADIUS_PCT * Math.sin(angle)}%`,
                  }}
                >
                  <span className={`text-xs font-bold ${isActive ? "text-white/80" : "text-accent"}`}>{pad(i + 1)}</span>
                  <span className="text-sm font-bold leading-tight">{shortLabel(service.title)}</span>
                </button>
              );
            })}
          </div>

          {/* Centro: el servicio activo. Todos los paneles están en el HTML
              (los inactivos con hidden), para que el texto completo exista
              aunque se muestre uno por vez. */}
          <div className="absolute left-1/2 top-1/2 w-[340px] -translate-x-1/2 -translate-y-1/2">
            {services.map((service, i) => (
              <div
                key={service.title}
                role="tabpanel"
                id={`cycle-panel-${i}`}
                aria-labelledby={`cycle-tab-${i}`}
                hidden={i !== active}
                className="cycle-panel text-center"
              >
                {/* Sin número ni título: el nombre del servicio ya está en
                    el nodo activo, así que acá va la bajada como titular. */}
                <h3 className="mb-3 text-[26px] font-extrabold leading-tight text-white">
                  {service.tagline ? service.tagline : <AccentText text={service.title} />}
                </h3>
                <p className="leading-relaxed text-white/80">{service.body}</p>
                {service.href && (
                  <Link
                    href={service.href}
                    className="mt-4 inline-block text-sm font-bold text-white/60 transition hover:text-white"
                  >
                    Ver más →
                  </Link>
                )}
              </div>
            ))}
            <p className="mt-5 text-center text-xs font-bold uppercase tracking-[0.2em] text-white/35">
              <span aria-hidden="true">↻ </span>Ciclo de mejora continua
            </p>
          </div>
        </div>
      </Reveal>

      {/* Hasta lg: línea de tiempo vertical que vuelve al principio. */}
      <ol className="relative mt-10 lg:hidden">
        <span aria-hidden="true" className="absolute bottom-10 left-[15px] top-2 w-px bg-gradient-to-b from-accent via-accent/50 to-accent/20" />
        {services.map((service, i) => (
          <Reveal as="li" key={service.title} className="relative pb-9 pl-12">
            <span
              aria-hidden="true"
              className="absolute left-0 top-0 flex h-8 w-8 items-center justify-center rounded-full border border-accent bg-card text-xs font-bold text-accent"
            >
              {pad(i + 1)}
            </span>
            {service.tagline && (
              <p className="mb-2 pt-1.5 text-xs font-bold uppercase tracking-wide text-accent">{service.tagline}</p>
            )}
            <h3 className="mb-2 text-2xl font-extrabold leading-tight text-white">
              <AccentText text={service.title} />
            </h3>
            <p className="leading-relaxed text-white/80">{service.body}</p>
            {service.href && (
              <Link href={service.href} className="mt-3 inline-block text-sm font-bold text-white/60 transition hover:text-white">
                Ver más →
              </Link>
            )}
          </Reveal>
        ))}
        <li className="relative flex items-center gap-4 pl-0">
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent text-base font-bold text-white"
          >
            ↻
          </span>
          <p className="text-sm font-bold text-white/60">Y el ciclo vuelve a empezar: lo que aprendemos alimenta la vuelta siguiente.</p>
        </li>
      </ol>
    </>
  );
}
