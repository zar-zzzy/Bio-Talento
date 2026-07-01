import { useEffect, useRef } from 'react';

interface Raindrop {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  thickness: number;
}

export default function RainEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let drops: Raindrop[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initDrops();
    };

    const initDrops = () => {
      // Fewer drops on mobile for performance
      const isMobile = window.innerWidth < 768;
      const count = isMobile ? 80 : 200;
      
      drops = [];
      for (let i = 0; i < count; i++) {
        drops.push(createDrop());
      }
    };

    const createDrop = (): Raindrop => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * -1, // Start above viewport
      length: Math.random() * 30 + 12,
      speed: Math.random() * 3 + 2,
      opacity: Math.random() * 0.20 + 0.10, // Noticeable: 0.10 to 0.30
      thickness: Math.random() * 1.3 + 0.5,
    });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const drop of drops) {
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        // Slight angle for natural rain look
        ctx.lineTo(drop.x + 0.5, drop.y + drop.length);
        ctx.strokeStyle = `rgba(255, 255, 255, ${drop.opacity})`;
        ctx.lineWidth = drop.thickness;
        ctx.lineCap = 'round';
        ctx.stroke();
      }
    };

    const update = () => {
      for (const drop of drops) {
        drop.y += drop.speed;
        drop.x += 0.15; // Very slight wind drift

        // Reset when off screen
        if (drop.y > canvas.height + drop.length) {
          drop.y = -drop.length - Math.random() * 100;
          drop.x = Math.random() * canvas.width;
          drop.opacity = Math.random() * 0.07 + 0.03;
          drop.speed = Math.random() * 2 + 1.5;
        }
      }
    };

    const loop = () => {
      update();
      draw();
      animationId = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    animationId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[1] pointer-events-none"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
