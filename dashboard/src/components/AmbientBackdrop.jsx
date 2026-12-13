import { useEffect, useRef } from "react";

/**
 * Interactive Tactical Canvas Backdrop
 * Combines a GPU aurora base with a theme-aware HTML5 Canvas telemetry mesh:
 * - Organic drifting security nodes & constellation links
 * - Real-time cursor-reactive vector connections + illuminated field
 * - Periodic radar verification pulse rings
 */
export function AmbientBackdrop() {
  const canvasRef = useRef(null);
  const spotlightRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const spotlight = spotlightRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const getPalette = () => {
      const isDark =
        document.documentElement.getAttribute("data-theme") === "dark";
      return isDark
        ? {
            dot: "rgba(245, 158, 11, 0.55)",
            dotAlt: "rgba(56, 189, 248, 0.50)",
            line: "148, 163, 184",
            lineMaxAlpha: 0.17,
            accentLine: "245, 158, 11",
            pulse: "245, 158, 11",
          }
        : {
            dot: "rgba(180, 83, 9, 0.42)",
            dotAlt: "rgba(3, 105, 161, 0.36)",
            line: "55, 65, 81",
            lineMaxAlpha: 0.14,
            accentLine: "180, 83, 9",
            pulse: "180, 83, 9",
          };
    };

    let palette = getPalette();
    const themeObserver = new MutationObserver(() => {
      palette = getPalette();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const nodeCount = Math.min(
      68,
      Math.max(32, Math.floor((width * height) / 24000)),
    );
    const nodes = Array.from({ length: nodeCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.36,
      vy: (Math.random() - 0.5) * 0.36,
      r: idx % 5 === 0 ? 2.4 : 1.5,
      alt: idx % 3 === 0,
    }));

    const pulses = [
      {
        x: width * 0.72,
        y: height * 0.34,
        radius: 20,
        maxRadius: 240,
        alpha: 0.34,
      },
    ];

    const pointer = { x: width * 0.55, y: height * 0.35, active: false };

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (spotlight) {
        spotlight.style.setProperty("--spot-x", `${e.clientX}px`);
        spotlight.style.setProperty("--spot-y", `${e.clientY}px`);
      }
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);

    let rafId = null;
    let lastPulseAt = performance.now();

    const drawFrame = (now) => {
      ctx.clearRect(0, 0, width, height);

      if (!reducedMotion && !document.hidden) {
        // Spawn gentle radar ping every 3.8s from a random prominent node
        if (now - lastPulseAt > 3800 && nodes.length > 0) {
          lastPulseAt = now;
          const anchor = nodes[Math.floor(Math.random() * nodes.length)];
          pulses.push({
            x: anchor.x,
            y: anchor.y,
            radius: 4,
            maxRadius: 190 + Math.random() * 90,
            alpha: 0.32,
          });
        }

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < -20) n.x = width + 20;
          if (n.x > width + 20) n.x = -20;
          if (n.y < -20) n.y = height + 20;
          if (n.y > height + 20) n.y = -20;
        }
      }

      // Draw constellation connections between nodes
      const maxLinkDist = 148;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxLinkDist * maxLinkDist) {
            const ratio = 1 - Math.sqrt(distSq) / maxLinkDist;
            ctx.strokeStyle = `rgba(${palette.line}, ${(ratio * palette.lineMaxAlpha).toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }

        // Cursor-interactive Amber vector threads
        if (pointer.active) {
          const pdx = a.x - pointer.x;
          const pdy = a.y - pointer.y;
          const pDist = Math.hypot(pdx, pdy);
          if (pDist < 195) {
            const pRatio = 1 - pDist / 195;
            ctx.strokeStyle = `rgba(${palette.accentLine}, ${(pRatio * 0.38).toFixed(3)})`;
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        ctx.fillStyle = n.alt ? palette.dotAlt : palette.dot;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw expanding radar verification rings
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i];
        ctx.strokeStyle = `rgba(${palette.pulse}, ${p.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.stroke();

        p.radius += 1.05;
        p.alpha *= 0.985;
        if (p.radius >= p.maxRadius || p.alpha <= 0.015) {
          pulses.splice(i, 1);
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    rafId = requestAnimationFrame(drawFrame);

    return () => {
      themeObserver.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div className="pg-ambient-canvas" aria-hidden="true">
      <div className="pg-orb pg-orb-amber" />
      <div className="pg-orb pg-orb-cobalt" />
      <div className="pg-ambient-grid" />
      <canvas ref={canvasRef} className="pg-telemetry-canvas" />
      <div ref={spotlightRef} className="pg-ambient-spotlight" />
    </div>
  );
}
