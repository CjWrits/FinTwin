import { useEffect, useRef } from 'react';

/**
 * High-Energy 24/7 Stochastic Monte-Carlo Phase-Space Trajectory Canvas:
 * Renders glowing probability ribbons, cascading vector sparks, laser reticle,
 * safety threshold plane, and pulsating decision attractor.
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
      const h = 205;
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

    const sparks = Array.from({ length: 14 }, (_, i) => ({
      u: i / 14,
      speed: 0.006 + (i % 3) * 0.003,
      lane: (i % 5) - 2,
    }));

    let t = 0;
    const draw = () => {
      t += 0.036;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      // Force-field coordinate grid
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 26; y < h; y += 34) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      // Safety Buffer Threshold Plane
      const safetyY = h * 0.72;
      ctx.beginPath();
      ctx.setLineDash([6, 5]);
      ctx.moveTo(14, safetyY);
      ctx.lineTo(w - 14, safetyY);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(251, 191, 36, 0.9)';
      ctx.font = '10px "JetBrains Mono", monospace';
      ctx.fillText('SAFETY_BUFFER_THRESHOLD', 16, safetyY - 6);

      const startX = 20;
      const endX = w - 28;
      const startY = h * 0.34;
      const targetY =
        decision === 'STANDBY'
          ? h * 0.38
          : Math.max(24, Math.min(h - 22, h * (0.72 - ratio * 0.44)));

      const evalY = (u, lane) => {
        const ease = u * u * (3 - 2 * u);
        const spread = Math.sin(u * Math.PI) * lane * 14;
        const wave = Math.sin(u * 9 - t * 2.5 + lane) * 3.2;
        return startY + (targetY - startY) * ease + spread + wave;
      };

      // Stochastic Monte-Carlo Envelope Ribbons
      for (let p = -3; p <= 3; p += 1) {
        ctx.beginPath();
        for (let step = 0; step <= 56; step += 1) {
          const u = step / 56;
          const x = startX + u * (endX - startX);
          const y = evalY(u, p);
          if (step === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = p === 0 ? primaryColor : `${primaryColor}48`;
        ctx.lineWidth = p === 0 ? 3 : 1.1;
        if (p === 0) {
          ctx.shadowColor = primaryColor;
          ctx.shadowBlur = 16;
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Cascading Quantum Sparks along trajectory paths
      sparks.forEach((sp) => {
        sp.u = (sp.u + sp.speed) % 1;
        const sx = startX + sp.u * (endX - startX);
        const sy = evalY(sp.u, sp.lane);
        ctx.beginPath();
        ctx.arc(sx, sy, sp.lane === 0 ? 3.8 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = primaryColor;
        ctx.shadowBlur = 12;
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Sweeping Vertical Laser Scanner
      const scanU = (t * 0.25) % 1;
      const scanX = startX + scanU * (endX - startX);
      const scanY = evalY(scanU, 0);
      ctx.beginPath();
      ctx.moveTo(scanX, 8);
      ctx.lineTo(scanX, h - 8);
      ctx.strokeStyle = `${primaryColor}70`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(scanX, scanY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = primaryColor;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Multi-ring Endpoint Attractor
      for (let r = 0; r < 2; r += 1) {
        const pulseR = 8 + r * 7 + Math.sin(t * 4 + r) * 2.8;
        ctx.beginPath();
        ctx.arc(endX, targetY, pulseR, 0, Math.PI * 2);
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = r === 0 ? 2 : 1;
        ctx.stroke();
      }

      ctx.fillStyle = primaryColor;
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillText(`ORACLE_STATE: ${decision}`, 16, 18);
      ctx.fillText(`LIQUIDITY_DELTA: ${(ratio * 100).toFixed(1)}%`, w - 155, 18);

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [evaluation]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[205px] rounded-xl bg-slate-950/85 border border-cyan-400/30"
      aria-label="Phase-space purchase impact trajectory canvas"
    />
  );
}
