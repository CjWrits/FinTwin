import { useEffect, useRef } from 'react';

/**
 * 24/7 Scientific Monte-Carlo / Phase-Space Trajectory Canvas for Purchase Decision Oracle:
 * Plots converging cashflow trajectories, safety buffer plane, and commitment floor.
 */
export default function PurchasePhaseVectorCanvas({ evaluation = null }) {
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
      const w = Math.max(300, Math.floor(rect.width));
      const h = 156;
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

    const decision = evaluation?.decision || 'STANDBY';
    const primaryColor =
      decision === 'SAFE'
        ? '#34d399'
        : decision === 'CONSIDER'
          ? '#fbbf24'
          : decision === 'NOT RECOMMENDED'
            ? '#fb7185'
            : '#22d3ee';

    const curBal = evaluation?.metrics?.currentAvailableBalance ?? 50000;
    const projBal = evaluation?.metrics?.projectedBalance ?? 45000;
    const ratio = curBal > 0 ? Math.max(-0.5, Math.min(1.2, projBal / curBal)) : 0.4;

    let t = 0;
    const draw = () => {
      t += 0.03;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      // Grid & Phase Axes
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 24; y < h; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Safety Buffer Threshold Plane (dashed)
      const safetyY = h * 0.72;
      ctx.beginPath();
      ctx.setLineDash([5, 5]);
      ctx.moveTo(12, safetyY);
      ctx.lineTo(w - 12, safetyY);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(251, 191, 36, 0.8)';
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillText('SAFETY_BUFFER_THRESHOLD', 16, safetyY - 5);

      // Stochastic Monte-Carlo Envelope (5 subtle probability paths)
      const startX = 16;
      const endX = w - 20;
      const startY = h * 0.34;
      const targetY =
        decision === 'STANDBY'
          ? h * 0.38
          : Math.max(20, Math.min(h - 18, h * (0.72 - ratio * 0.42)));

      for (let p = -2; p <= 2; p += 1) {
        ctx.beginPath();
        for (let step = 0; step <= 48; step += 1) {
          const u = step / 48;
          const x = startX + u * (endX - startX);
          const ease = u * u * (3 - 2 * u);
          const spread = Math.sin(u * Math.PI) * p * 11;
          const wave = Math.sin(u * 8 - t * 2.2 + p) * 2.4;
          const y = startY + (targetY - startY) * ease + spread + wave;
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = p === 0 ? primaryColor : `${primaryColor}40`;
        ctx.lineWidth = p === 0 ? 2.4 : 1;
        if (p === 0) {
          ctx.shadowColor = primaryColor;
          ctx.shadowBlur = 12;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Traveling Quantum Decision Probe along Primary Trajectory
      const probeU = (t * 0.28) % 1;
      const probeEase = probeU * probeU * (3 - 2 * probeU);
      const px = startX + probeU * (endX - startX);
      const py =
        startY +
        (targetY - startY) * probeEase +
        Math.sin(probeU * 8 - t * 2.2) * 2.4;

      // Vertical laser reticle at probe
      ctx.beginPath();
      ctx.moveTo(px, 8);
      ctx.lineTo(px, h - 8);
      ctx.strokeStyle = `${primaryColor}55`;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(px, py, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 14;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Endpoint Attractor Ring
      const pulseR = 7 + Math.sin(t * 3.5) * 2.2;
      ctx.beginPath();
      ctx.arc(endX, targetY, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = primaryColor;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = primaryColor;
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText(`STATE: ${decision}`, 16, 16);
      ctx.fillText(`Δ_VECTOR: ${(ratio * 100).toFixed(1)}%`, w - 128, 16);

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [evaluation]);

  return (
    <div className="w-full">
      <canvas
        ref={canvasRef}
        className="w-full h-[156px] rounded-xl bg-slate-950/80 border border-cyan-500/25"
        aria-label="Phase-space purchase impact trajectory canvas"
      />
    </div>
  );
}
