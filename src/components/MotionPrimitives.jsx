import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';

export function PageTransition({ pageKey, children }) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function RevealBlock({ children, delay = 0, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.32, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function TiltGlassCard({ children, className = '' }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    if (e.pointerType === 'touch' || !ref.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.transform = `perspective(900px) rotateX(${(-py * 3.5).toFixed(2)}deg) rotateY(${(px * 3.5).toFixed(2)}deg) translateY(-2px)`;
  };

  const handleLeave = () => {
    if (ref.current) {
      ref.current.style.transform = '';
    }
  };

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`glass-card transition-transform duration-150 ${className}`}
    >
      {children}
    </div>
  );
}

export function AnimatedCounter({ value }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (typeof window === 'undefined') {
      setDisplay(value);
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    const start = display;
    const diff = value - start;
    if (diff === 0) return;

    let frame = 0;
    const totalFrames = 18;
    let rafId = 0;
    const step = () => {
      frame += 1;
      const progress = Math.min(1, frame / totalFrames);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + diff * eased));
      if (frame < totalFrames) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [value]);

  return <span className="font-mono-num tabular-nums">{display}</span>;
}

const WAVE_HEIGHTS = [0.35, 0.72, 0.48, 0.95, 0.62, 1.0, 0.58, 0.88, 0.45, 0.76, 0.4];

export function VoiceWaveform({ active, accent = 'emerald' }) {
  const barColor =
    accent === 'yellow'
      ? 'bg-[#FACC15]'
      : accent === 'white'
        ? 'bg-white'
        : 'bg-[#22C55E]';

  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-1.5 h-8 px-2">
      {WAVE_HEIGHTS.map((ratio, idx) => (
        <span
          key={idx}
          className={`w-1 rounded-full origin-center transition-opacity ${barColor} ${
            active ? 'opacity-100' : 'opacity-40'
          }`}
          style={{
            height: `${Math.round(ratio * 28)}px`,
            animation: active
              ? `rv-wave-bar ${0.55 + (idx % 4) * 0.14}s ease-in-out ${idx * 0.06}s infinite`
              : 'none',
            transform: active ? undefined : `scaleY(${0.4 + (idx % 3) * 0.15})`,
          }}
        />
      ))}
    </div>
  );
}

export function SkeletonCard({ lines = 3, className = '' }) {
  return (
    <div className={`glass-panel rounded-3xl p-5 space-y-3 animate-pulse ${className}`} aria-hidden="true">
      <div className="h-4 w-1/3 rounded-lg bg-[#14532D]/15" />
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className="h-3 rounded-lg bg-[#14532D]/10"
          style={{ width: `${Math.max(45, 92 - idx * 14)}%` }}
        />
      ))}
    </div>
  );
}
