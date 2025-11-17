'use client';

import React from 'react';
import CelestialSphereHero from '@/components/celestial-sphere-hero';

export default function Home() {
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      background: 'black',
      position: 'relative'
    }}>
      {/* 3D背景组件 */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0 }}>
        <CelestialSphereHero />
      </div>

      {/* 居中内容 */}
      <div style={{
        position: 'relative',
        zIndex: 10,
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <h1 style={{
          fontSize: '3rem',
          fontWeight: '800',
          color: 'white',
          textShadow: '0 0 10px rgba(0,0,0,0.5)',
          marginBottom: '2rem'
        }}>
          智慧厕所管理系统
        </h1>
        <button
          onClick={() => window.location.href = '/user/home'}
          style={{
            padding: '1rem 3rem',
            backgroundColor: '#9333ea',
            color: 'white',
            fontSize: '1.25rem',
            fontWeight: 'bold',
            borderRadius: '0.5rem',
            cursor: 'pointer'
          }}
        >
          点击使用
        </button>
      </div>
    </div>
  );
}