import { useEffect, useRef } from 'react';

/**
 * 24/7 3D Double-Helix Twin Synchronization Canvas for Profile / Twin Core:
 * Continuously renders a 3D rotating double helix linking financial baselines with commitments.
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
      const h = 92;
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
      t += 0.04;
      const { w, h } = dims;
      ctx.clearRect(0, 0, w, h);

      const midY = h / 2;
      const amp = 24;
      const nodes = 26;
      const startX = 20;
      const span = w - 40;

      for (let i = 0; i < nodes; i += 1) {
        const u = i / (nodes - 1);
        const x = startX + u * span;
        const phase = u * Math.PI * 3.5 - t;
        const yA = midY + Math.sin(phase) * amp;
        const yB = midY + Math.sin(phase + Math.PI) * amp;
        const depth = Math.cos(phase);

        // Rung connecting twin strands
        ctx.beginPath();
        ctx.moveTo(x, yA);
        ctx.lineTo(x, yB);
        ctx.strokeStyle = `rgba(167, 139, 250, ${(0.18 + Math.abs(depth) * 0.32).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Strand A node (Cyan)
        ctx.beginPath();
        ctx.arc(x, yA, depth > 0 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = '#22d3ee';
        ctx.fill();

        // Strand B node (Emerald)
        ctx.beginPath();
        ctx.arc(x, yB, depth < 0 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = '#34d399';
        ctx.fill();
      }

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '9px "JetBrains Mono", monospace';
      ctx.fillText(`NEURAL_HELIX_LOCK // ${operatorName.toUpperCase()}`, 12, 13);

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
      className="w-full h-[92px] rounded-xl bg-slate-950/80 border border-violet-500/25"
      aria-label="3D rotating double-helix twin synchronization"
    />
  );
}
