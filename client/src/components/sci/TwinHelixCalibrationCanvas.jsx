import { useEffect, useRef } from 'react';

/**
 * High-Energy 24/7 3D Double-Helix Twin Synchronization Canvas.
 */
export default function TwinHelixCalibrationCanvas({ operatorName = 'TWIN' }) {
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
      const h = 116;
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

    let t = 0;
    const draw = () => {
      t += 0.05;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      const midY = h / 2 + 4;
      const amp = 32;
      const nodes = 32;
      const startX = 20;
      const span = w - 40;

      // Connective spline paths
      ctx.beginPath();
      for (let i = 0; i < nodes; i += 1) {
        const u = i / (nodes - 1);
        const x = startX + u * span;
        const yA = midY + Math.sin(u * Math.PI * 4 - t) * amp;
        if (i === 0) ctx.moveTo(x, yA);
        else ctx.lineTo(x, yA);
      }
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.beginPath();
      for (let i = 0; i < nodes; i += 1) {
        const u = i / (nodes - 1);
        const x = startX + u * span;
        const yB = midY + Math.sin(u * Math.PI * 4 - t + Math.PI) * amp;
        if (i === 0) ctx.moveTo(x, yB);
        else ctx.lineTo(x, yB);
      }
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      for (let i = 0; i < nodes; i += 1) {
        const u = i / (nodes - 1);
        const x = startX + u * span;
        const phase = u * Math.PI * 4 - t;
        const yA = midY + Math.sin(phase) * amp;
        const yB = midY + Math.sin(phase + Math.PI) * amp;
        const depth = Math.cos(phase);

        ctx.beginPath();
        ctx.moveTo(x, yA);
        ctx.lineTo(x, yB);
        ctx.strokeStyle = `rgba(167, 139, 250, ${(0.22 + Math.abs(depth) * 0.45).toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, yA, depth > 0 ? 4 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = '#22d3ee';
        ctx.shadowColor = '#22d3ee';
        ctx.shadowBlur = depth > 0 ? 10 : 0;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, yB, depth < 0 ? 4 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = '#34d399';
        ctx.shadowColor = '#34d399';
        ctx.shadowBlur = depth < 0 ? 10 : 0;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      ctx.fillText(`NEURAL_HELIX_LOCK // ${operatorName.toUpperCase()}`, 12, 15);

      animId = window.requestAnimationFrame(draw);
    };

    animId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [operatorName]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-[116px] rounded-xl bg-slate-950/85 border border-violet-400/35"
      aria-label="3D rotating double-helix twin synchronization"
    />
  );
}
