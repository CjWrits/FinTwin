import { useEffect, useRef } from 'react';

/**
 * 24/7 Scientific Fourier Harmonic & Spectral Analyzer Canvas for Budgets:
 * Computes multi-harmonic interference waves + vertical spectral load bars
 * directly from actual category budget utilizations.
 */
export default function BudgetFourierSpectrum({ budgets = [] }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animId = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = 112;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { w, h };
    };

    let dims = resize();
    const onResize = () => {
      dims = resize();
    };
    window.addEventListener('resize', onResize);

    // Derive harmonic weights from real budgets
    const harmonics =
      budgets.length > 0
        ? budgets.map((b, idx) => ({
            amp: Math.min(1.4, Math.max(0.25, b.utilizationPct / 100)),
            freq: 1.5 + idx * 0.9,
            speed: 1.4 + (b.utilizationPct > 80 ? 1.5 : 0.4),
            status: b.status,
            label: b.category.slice(0, 4).toUpperCase(),
            pct: Math.round(b.utilizationPct),
          }))
        : [
            { amp: 0.45, freq: 2, speed: 1.6, status: 'ok', label: 'BASE', pct: 45 },
            { amp: 0.35, freq: 3.5, speed: 1.2, status: 'ok', label: 'SYNC', pct: 35 },
          ];

    let t = 0;
    const draw = () => {
      t += 0.032;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      // Scientific coordinate grid & axis ticks
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.22)';
      ctx.stroke();

      // Left 58%: Multi-harmonic Fourier Superposition Wave
      const waveW = Math.floor(w * 0.58);
      ctx.beginPath();
      for (let x = 0; x <= waveW; x += 2) {
        const nx = (x / waveW) * Math.PI * 2;
        let ySum = 0;
        for (let k = 0; k < harmonics.length; k += 1) {
          const hm = harmonics[k];
          ySum += (hm.amp / harmonics.length) * Math.sin(nx * hm.freq - t * hm.speed + k);
        }
        const py = h / 2 + ySum * (h * 0.55);
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Secondary phase-shifted carrier wave
      ctx.beginPath();
      for (let x = 0; x <= waveW; x += 3) {
        const nx = (x / waveW) * Math.PI * 2;
        const py = h / 2 + Math.cos(nx * 2.5 + t * 1.3) * (h * 0.22);
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Moving phase cursor
      const scanX = ((t * 45) % waveW);
      ctx.beginPath();
      ctx.moveTo(scanX, 6);
      ctx.lineTo(scanX, h - 6);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Right 40%: Live FFT-style Category Load Spectrum Bars
      const specStart = waveW + 18;
      const specW = w - specStart - 10;
      const barCount = Math.max(harmonics.length, 6);
      const slotW = specW / barCount;

      for (let i = 0; i < barCount; i += 1) {
        const hm = harmonics[i % harmonics.length];
        const osc = 0.82 + 0.18 * Math.sin(t * 2.6 + i * 1.3);
        const barH = Math.max(8, Math.min(h - 24, hm.amp * (h - 28) * osc));
        const bx = specStart + i * slotW + 3;
        const bw = Math.max(6, slotW - 6);
        const by = h - 18 - barH;

        const barColor =
          hm.status === 'exceeded'
            ? '#fb7185'
            : hm.status === 'warning'
              ? '#fbbf24'
              : '#34d399';

        ctx.fillStyle = `${barColor}33`;
        ctx.fillRect(bx, 10, bw, h - 28);

        ctx.fillStyle = barColor;
        ctx.shadowColor = barColor;
        ctx.shadowBlur = 8;
        ctx.fillRect(bx, by, bw, barH);
        ctx.shadowBlur = 0;

        if (i < harmonics.length) {
          ctx.fillStyle = '#94a3b8';
          ctx.font = '9px "JetBrains Mono", monospace';
          ctx.fillText(hm.label, bx, h - 5);
        }
      }

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [budgets]);

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-mono-tech text-[11px] uppercase tracking-widest text-cyan-200">
            Fourier Budget Harmonic &amp; Load Spectrum // Σ Aₙ sin(nωt + φ)
          </span>
        </div>
        <span className="font-mono-tech text-[10px] text-emerald-300 uppercase">
          60fps Real-Time Phase Monitor
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full h-[112px] rounded-xl bg-slate-950/75 border border-cyan-500/20"
      />
    </div>
  );
}
