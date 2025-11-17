"use client";

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

// 自定义 SVG 图标替代 lucide-react 组件
const ArrowRight = ({ size = 24, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M5 12h14" />
    <path d="m12 5 7 7-7 7" />
  </svg>
);

const Star = ({ size = 24, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

// 粒子类定义
class Particle {
  radius: number;
  angle: number;
  y: number;
  size: number;
  color: string;

  constructor(radius: number, angle: number, y: number) {
    this.radius = radius;
    this.angle = angle;
    this.y = y;
    this.size = 2;
    this.color = `rgba(236, 72, 153, ${Math.random() * 0.5 + 0.2})`;
  }

  draw(
    canvas: HTMLCanvasElement, 
    ctx: CanvasRenderingContext2D, 
    rotation: number, 
    mouse: { x: number | null; y: number | null; radius: number }
  ) {
    const x3d = this.radius * Math.cos(this.angle + rotation);
    const z3d = this.radius * Math.sin(this.angle + rotation);
    
    // Simple 3D projection
    const scale = 300 / (300 + z3d);
    const x2d = (x3d * scale) + canvas.width / 2;
    const y2d = (this.y * scale) + canvas.height / 2;

    // Mouse interaction
    if (mouse.x !== null && mouse.y !== null) {
      const dx = mouse.x - x2d;
      const dy = mouse.y - y2d;
      const distance = Math.sqrt(dx * dx + dy * dy);
      let force = 0;
      if (distance < mouse.radius) {
        force = (mouse.radius - distance) / mouse.radius;
      }

      const finalSize = this.size + force * 4;
      const finalColor = distance < mouse.radius 
        ? `rgba(255, 255, 255, ${0.5 + force * 0.5})` 
        : this.color;

      ctx.beginPath();
      ctx.arc(x2d, y2d, finalSize, 0, Math.PI * 2);
      ctx.fillStyle = finalColor;
      ctx.fill();
    }
  }
}

// 2D Canvas Particle Sphere Component
const ParticleSphereCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const particlesRef = useRef<Particle[]>([]);
    const mouseRef = useRef({ x: null as number | null, y: null as number | null, radius: 150 });
    const animationRef = useRef<number>(0);
    const rotationRef = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const resizeCanvas = () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        };
        
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();

        // Initialize particles in a spherical formation
        const initParticles = () => {
            const particles: Particle[] = [];
            const particleCount = 200;
            
            for(let i = 0; i < particleCount; i++) {
                // Distribute particles evenly on sphere surface
                const phi = Math.acos(-1 + (2 * i) / particleCount);
                const theta = Math.sqrt(particleCount * Math.PI) * phi;
                
                const radius = 150; // sphere radius
                const y = radius * Math.cos(phi);
                
                particles.push(new Particle(radius, theta, y));
            }
            
            particlesRef.current = particles;
        };
        
        initParticles();

        // Mouse move handler
        const handleMouseMove = (event: MouseEvent) => {
            mouseRef.current.x = event.clientX;
            mouseRef.current.y = event.clientY;
        };

        // Touch move handler for mobile
        const handleTouchMove = (event: TouchEvent) => {
            event.preventDefault();
            if (event.touches.length > 0) {
                mouseRef.current.x = event.touches[0].clientX;
                mouseRef.current.y = event.touches[0].clientY;
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('touchmove', handleTouchMove, { passive: false });

        // Animation loop
        const animate = () => {
            if (!canvas || !ctx) return;
            
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            rotationRef.current += 0.002;
            particlesRef.current.forEach(particle => 
              particle.draw(canvas, ctx, rotationRef.current, mouseRef.current)
            );

            animationRef.current = requestAnimationFrame(animate);
        };
        
        animationRef.current = requestAnimationFrame(animate);

        // Cleanup
        return () => {
            cancelAnimationFrame(animationRef.current);
            window.removeEventListener('resize', resizeCanvas);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('touchmove', handleTouchMove);
        };
    }, []);

    return (
        <canvas 
            ref={canvasRef} 
            className="absolute inset-0 w-full h-full"
        />
    );
};

// Floating Constellation Background Component
const FloatingConstellation = () => {
    // 预生成随机数数组，避免在渲染过程中调用Math.random()
    const starsData = [
      {id: 0, x: 84.3, y: 67.2, delay: 1.2, duration: 5.4, size: 7.8},
      {id: 1, x: 23.1, y: 45.6, delay: 3.7, duration: 4.2, size: 12.3},
      {id: 2, x: 67.8, y: 12.9, delay: 0.5, duration: 6.1, size: 9.7},
      {id: 3, x: 91.2, y: 78.4, delay: 2.1, duration: 3.8, size: 6.2},
      {id: 4, x: 34.7, y: 89.1, delay: 4.3, duration: 5.9, size: 14.1},
      {id: 5, x: 56.9, y: 23.5, delay: 1.8, duration: 4.7, size: 8.6},
      {id: 6, x: 12.4, y: 56.3, delay: 0.9, duration: 6.8, size: 11.2},
      {id: 7, x: 78.6, y: 34.8, delay: 3.2, duration: 5.1, size: 7.4},
      {id: 8, x: 45.3, y: 91.7, delay: 2.6, duration: 4.4, size: 9.9},
      {id: 9, x: 89.5, y: 67.2, delay: 1.4, duration: 6.3, size: 13.7},
      {id: 10, x: 67.2, y: 45.8, delay: 0.7, duration: 3.9, size: 6.8},
      {id: 11, x: 34.9, y: 23.1, delay: 4.1, duration: 5.6, size: 10.5},
      {id: 12, x: 56.1, y: 78.9, delay: 2.9, duration: 4.8, size: 8.3},
      {id: 13, x: 12.8, y: 12.4, delay: 3.5, duration: 6.2, size: 12.6},
      {id: 14, x: 78.3, y: 89.6, delay: 1.1, duration: 5.3, size: 7.1},
      {id: 15, x: 23.7, y: 56.2, delay: 4.6, duration: 4.1, size: 14.2},
      {id: 16, x: 91.4, y: 34.7, delay: 0.3, duration: 6.7, size: 9.4},
      {id: 17, x: 45.6, y: 67.3, delay: 2.8, duration: 5.2, size: 11.8},
      {id: 18, x: 89.1, y: 23.8, delay: 3.9, duration: 4.6, size: 6.5},
      {id: 19, x: 67.5, y: 91.5, delay: 1.6, duration: 6.4, size: 13.2},
      {id: 20, x: 34.2, y: 45.1, delay: 0.8, duration: 3.7, size: 8.9},
      {id: 21, x: 56.6, y: 12.7, delay: 4.4, duration: 5.8, size: 10.1},
      {id: 22, x: 12.9, y: 78.2, delay: 2.3, duration: 4.9, size: 12.4},
      {id: 23, x: 78.7, y: 56.9, delay: 3.1, duration: 6.6, size: 7.7},
      {id: 24, x: 23.4, y: 34.3, delay: 1.9, duration: 5.5, size: 14.8},
      {id: 25, x: 91.8, y: 89.4, delay: 0.6, duration: 4.3, size: 9.1},
      {id: 26, x: 45.1, y: 23.6, delay: 3.8, duration: 6.9, size: 11.5},
      {id: 27, x: 89.9, y: 67.7, delay: 2.5, duration: 5.7, size: 6.3},
      {id: 28, x: 67.1, y: 12.1, delay: 4.2, duration: 4.5, size: 13.9},
      {id: 29, x: 34.6, y: 78.8, delay: 1.3, duration: 6.1, size: 8.1},
      {id: 30, x: 56.3, y: 45.2, delay: 0.4, duration: 3.6, size: 10.8},
      {id: 31, x: 12.6, y: 91.3, delay: 3.6, duration: 5.2, size: 12.9},
      {id: 32, x: 78.1, y: 23.9, delay: 2.2, duration: 4.8, size: 7.2},
      {id: 33, x: 23.9, y: 67.6, delay: 4.7, duration: 6.5, size: 14.4},
      {id: 34, x: 91.6, y: 56.4, delay: 1.7, duration: 5.1, size: 9.6},
      {id: 35, x: 45.8, y: 12.2, delay: 0.2, duration: 3.4, size: 11.1},
      {id: 36, x: 89.2, y: 89.9, delay: 3.3, duration: 4.2, size: 6.7},
      {id: 37, x: 67.7, y: 34.1, delay: 2.4, duration: 6.8, size: 13.3},
      {id: 38, x: 34.1, y: 78.5, delay: 4.9, duration: 5.6, size: 8.8},
      {id: 39, x: 56.8, y: 23.3, delay: 1.5, duration: 4.1, size: 10.2},
      {id: 40, x: 12.3, y: 67.8, delay: 0.1, duration: 3.2, size: 12.7},
      {id: 41, x: 78.9, y: 45.7, delay: 3.4, duration: 5.3, size: 7.9},
      {id: 42, x: 23.2, y: 12.5, delay: 2.7, duration: 6.2, size: 14.6},
      {id: 43, x: 91.1, y: 91.1, delay: 4.8, duration: 4.7, size: 9.3},
      {id: 44, x: 45.7, y: 56.6, delay: 1.8, duration: 3.1, size: 11.4},
      {id: 45, x: 89.7, y: 34.4, delay: 0.9, duration: 5.9, size: 6.1},
      {id: 46, x: 67.4, y: 89.2, delay: 4.1, duration: 6.3, size: 13.1},
      {id: 47, x: 34.4, y: 23.2, delay: 2.6, duration: 5.4, size: 8.4},
      {id: 48, x: 56.2, y: 78.1, delay: 3.7, duration: 4.3, size: 10.9},
      {id: 49, x: 12.1, y: 45.9, delay: 1.2, duration: 7.1, size: 12.2}
    ];

    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
            {starsData.map(star => (
                <motion.div
                    key={star.id}
                    className="absolute text-white"
                    style={{
                        left: `${star.x}%`,
                        top: `${star.y}%`,
                    }}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ 
                        opacity: [0, 1, 0],
                        scale: [0, 1, 0]
                    }}
                    transition={{
                        duration: star.duration,
                        repeat: Infinity,
                        delay: star.delay,
                        ease: "easeInOut"
                    }}
                >
                    <Star size={star.size} />
                </motion.div>
            ))}
        </div>
    );
};

// Main Hero Section Component
const CelestialSphereHero = () => {
  const fadeUpVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: {
        delay: i * 0.1,
        duration: 0.5,
        ease: "easeOut" as const
      }
    })
  };

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden">
      <ParticleSphereCanvas />
      <FloatingConstellation />
      
      {/* Gradient Overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black opacity-70"></div>
      <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 to-pink-900/20"></div>
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center px-4">
        <motion.h1 
          className="text-4xl md:text-6xl font-bold text-white mb-6"
          custom={0} 
          variants={fadeUpVariants} 
          initial="hidden" 
          animate="visible"
        >
          <span className="bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Celestial Sphere
          </span>
        </motion.h1>
        
        <motion.p 
          className="text-lg md:text-xl text-gray-300 max-w-2xl mb-8"
          custom={1} 
          variants={fadeUpVariants} 
          initial="hidden" 
          animate="visible"
        >
          A new paradigm for data storage. Weave your information into a secure, distributed network that&apos;s as vast and resilient as the cosmos.
        </motion.p>
        
        <motion.div 
          className="flex flex-col sm:flex-row gap-4"
          custom={2} 
          variants={fadeUpVariants} 
          initial="hidden" 
          animate="visible"
        >
          <button className="px-6 py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-full flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
            Get Started <ArrowRight size={20} className="h-5 w-5" />
          </button>
          <button className="px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-full hover:bg-white/20 transition-colors">
            Learn More
          </button>
        </motion.div>
        
        <motion.div 
          className="mt-12 flex items-center gap-2 text-gray-400"
          custom={3} 
          variants={fadeUpVariants} 
          initial="hidden" 
          animate="visible"
        >
          <span>Scroll to explore</span>
          <ArrowRight size={16} className="h-4 w-4 text-pink-400" />
        </motion.div>
      </div>
    </div>
  );
};

export default CelestialSphereHero;