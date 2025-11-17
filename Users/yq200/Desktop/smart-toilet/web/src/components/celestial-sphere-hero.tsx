"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

// A utility function for class names
const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');

// 创建临时替代组件
const Star = ({ size = 24 }: { size?: number }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

const ArrowRight = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12"/>
    <polyline points="12 5 19 12 12 19"/>
  </svg>
);

// Floating Constellation Background Component
const FloatingConstellation = () => {
    const stars = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        delay: Math.random() * 5,
        duration: 3 + Math.random() * 4
    }));

    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
            {stars.map(star => (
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
                    <Star size={Math.random() * 10 + 5} />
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