import { useEffect, useRef, useState } from 'react';

export function InteractiveCursor() {
  const [enabled, setEnabled] = useState(false);
  const [ripples, setRipples] = useState([]);

  const ringRef = useRef(null);
  const spotlightRef = useRef(null);
  const trailRefs = useRef([]);
  const posRef = useRef({ x: -200, y: -200, tx: -200, ty: -200, hoveringInteractive: false });
  const trailPosRef = useRef(
    Array.from({ length: 6 }, () => ({ x: -200, y: -200 }))
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const hasTouchOnly = window.matchMedia('(hover: none)').matches;
    if (!finePointer || reducedMotion || hasTouchOnly) {
      setEnabled(false);
      return;
    }
    setEnabled(true);

    let rafId = 0;
    let activeMagneticEl = null;

    const onPointerMove = (e) => {
      if (e.pointerType === 'touch') return;
      posRef.current.tx = e.clientX;
      posRef.current.ty = e.clientY;

      const target = e.target;
      const interactive = target?.closest?.('button, a, [role="button"], input, select, textarea');
      posRef.current.hoveringInteractive = Boolean(interactive);

      const magneticTarget = target?.closest?.('[data-magnetic="true"]');
      if (activeMagneticEl && activeMagneticEl !== magneticTarget) {
        activeMagneticEl.style.transform = '';
      }
      if (magneticTarget) {
        const rect = magneticTarget.getBoundingClientRect();
        const offsetX = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 10;
        const offsetY = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 10;
        magneticTarget.style.transform = `translate3d(${offsetX.toFixed(1)}px, ${offsetY.toFixed(1)}px, 0)`;
        activeMagneticEl = magneticTarget;
      } else {
        activeMagneticEl = null;
      }
    };

    const onPointerLeave = () => {
      if (activeMagneticEl) {
        activeMagneticEl.style.transform = '';
        activeMagneticEl = null;
      }
      posRef.current.tx = -200;
      posRef.current.ty = -200;
    };

    const onPointerDown = (e) => {
      if (e.pointerType === 'touch') return;
      const id = Date.now() + Math.random();
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 540);
    };

    const tick = () => {
      const p = posRef.current;
      p.x += (p.tx - p.x) * 0.24;
      p.y += (p.ty - p.y) * 0.24;

      if (ringRef.current) {
        const scale = p.hoveringInteractive ? 1.45 : 1;
        ringRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${scale})`;
      }

      if (spotlightRef.current) {
        spotlightRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%)`;
      }

      let prevX = p.x;
      let prevY = p.y;
      trailPosRef.current.forEach((tp, idx) => {
        tp.x += (prevX - tp.x) * 0.35;
        tp.y += (prevY - tp.y) * 0.35;
        prevX = tp.x;
        prevY = tp.y;
        const el = trailRefs.current[idx];
        if (el) {
          el.style.transform = `translate3d(${tp.x}px, ${tp.y}px, 0) translate(-50%, -50%)`;
        }
      });

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (activeMagneticEl) activeMagneticEl.style.transform = '';
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <div
        ref={spotlightRef}
        className="absolute w-72 h-72 rounded-full opacity-45"
        style={{
          background:
            'radial-gradient(circle, rgba(34, 197, 94, 0.14) 0%, rgba(250, 204, 21, 0.05) 45%, transparent 72%)',
        }}
      />

      {trailPosRef.current.map((_, idx) => (
        <div
          key={idx}
          ref={(el) => {
            trailRefs.current[idx] = el;
          }}
          className="absolute rounded-full bg-[#22C55E]"
          style={{
            width: `${Math.max(3, 7 - idx)}px`,
            height: `${Math.max(3, 7 - idx)}px`,
            opacity: Math.max(0.08, 0.32 - idx * 0.045),
          }}
        />
      ))}

      <div
        ref={ringRef}
        className="absolute w-8 h-8 rounded-full border border-[#22C55E]/70 bg-[#22C55E]/10 shadow-[0_0_16px_rgba(34,197,94,0.32)] transition-[border-color,background-color] duration-150"
      />

      {ripples.map((r) => (
        <span
          key={r.id}
          className="rv-click-ripple absolute w-10 h-10 rounded-full border-2 border-[#22C55E]/60"
          style={{ left: r.x, top: r.y }}
        />
      ))}
    </div>
  );
}
