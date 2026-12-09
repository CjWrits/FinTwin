import { useEffect, useRef } from 'react';

/**
 * High-Energy 24/7 Fourier Harmonic & FFT Waterfall Peak-Hold Spectrum for Budgets.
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
      const h = 158;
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

    const harmonics =
      budgets.length > 0
        ? budgets.map((b, idx) => ({
            amp: Math.min(1.45, Math.max(0.28, b.utilizationPct / 100)),
            freq: 1.5 + idx * 0.9,
            speed: 1.8 + (b.utilizationPct > 80 ? 1.8 : 0.6),
            status: b.status,
            label: b.category.slice(0, 4).toUpperCase(),
          }))
        : [
            { amp: 0.55, freq: 2, speed: 2.0, status: 'ok', label: 'BASE' },
            { amp: 0.42, freq: 3.5, speed: 1.6, status: 'ok', label: 'SYNC' },
          ];

    const peakHolds = new Array(12).fill(20);
    let t = 0;

    const draw = () => {
      t += 0.04;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      // Scientific coordinate grid
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
        ctx.stroke();
      }
      for (let gy = 20; gy < h; gy += 30) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
        ctx.stroke();
      }

      // Left 58%: Glowing Filled Fourier Interference Waveform
      const waveW = Math.floor(w * 0.58);
      const wavePoints = [];
      for (let x = 0; x <= waveW; x += 2) {
        const nx = (x / waveW) * Math.PI * 2;
        let ySum = 0;
        for (let k = 0; k < harmonics.length; k += 1) {
          const hm = harmonics[k];
          ySum += (hm.amp / harmonics.length) * Math.sin(nx * hm.freq - t * hm.speed + k);
        }
        wavePoints.push({ x, y: h / 2 + ySum * (h * 0.58) });
      }

      // Area fill under wave
      const waveGrad = ctx.createLinearGradient(0, 0, 0, h);
      waveGrad.addColorStop(0, 'rgba(34, 211, 238, 0.34)');
      waveGrad.addColorStop(0.5, 'rgba(52, 211, 153, 0.08)');
      waveGrad.addColorStop(1, 'rgba(139, 92, 246, 0.25)');
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      wavePoints.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineTo(waveW, h / 2);
      ctx.closePath();
      ctx.fillStyle = waveGrad;
      ctx.fill();

      // Primary glowing curve
      ctx.beginPath();
      wavePoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 14;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Secondary harmonic wave
      ctx.beginPath();
      for (let x = 0; x <= waveW; x += 3) {
        const nx = (x / waveW) * Math.PI * 2;
        const py = h / 2 + Math.cos(nx * 3.2 + t * 1.9) * (h * 0.24);
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.7)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Sweeping Laser Phase Scanner
      const scanX = (t * 68) % waveW;
      ctx.beginPath();
      ctx.moveTo(scanX, 0);
      ctx.lineTo(scanX, h);
      ctx.strokeStyle = 'rgba(167, 139, 250, 0.85)';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#a78bfa';
      ctx.shadowBlur = 10;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Right 40%: Live FFT Spectrum Bars + Falling Peak-Hold Caps
      const specStart = waveW + 16;
      const specW = w - specStart - 10;
      const barCount = Math.max(harmonics.length, 8);
      const slotW = specW / barCount;

      for (let i = 0; i < barCount; i += 1) {
        const hm = harmonics[i % harmonics.length];
        const osc = 0.72 + 0.28 * Math.sin(t * 3.4 + i * 1.15);
        const barH = Math.max(12, Math.min(h - 28, hm.amp * (h - 32) * osc));
        if (barH > peakHolds[i]) peakHolds[i] = barH;
        else peakHolds[i] = Math.max(barH, peakHolds[i] - 0.55);

        const bx = specStart + i * slotW + 3;
        const bw = Math.max(7, slotW - 6);
        const by = h - 20 - barH;
        const peakY = h - 20 - peakHolds[i] - 4;

        const barColor =
          hm.status === 'exceeded'
            ? '#fb7185'
            : hm.status === 'warning'
              ? '#fbbf24'
              : '#34d399';

        ctx.fillStyle = `${barColor}22`;
        ctx.fillRect(bx, 10, bw, h - 30);

        const barGrad = ctx.createLinearGradient(0, by, 0, h - 20);
        barGrad.addColorStop(0, '#ffffff');
        barGrad.addColorStop(0.2, barColor);
        barGrad.addColorStop(1, `${barColor}55`);
        ctx.fillStyle = barGrad;
        ctx.shadowColor = barColor;
        ctx.shadowBlur = 10;
        ctx.fillRect(bx, by, bw, barH);
        ctx.shadowBlur = 0;

        // Floating peak-hold cap
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx, peakY, bw, 2.5);

        if (i < harmonics.length) {
          ctx.fillStyle = '#cbd5e1';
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
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
          <span className="font-mono-tech text-[11px] uppercase tracking-widest text-cyan-200">
            Fourier Budget Harmonic &amp; FFT Peak-Hold Analyzer // Σ Aₙ sin(nωt + φ)
          </span>
        </div>
        <span className="font-mono-tech text-[10px] text-emerald-300 uppercase">
          60fps Real-Time Spectrum
        </span>
      </div>
      <canvas
        ref={canvasRef}
        className="w-full h-[158px] rounded-xl bg-slate-950/85 border border-cyan-400/30"
      />
    </div>
  );
}
