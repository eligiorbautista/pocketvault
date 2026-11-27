import React from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { THEME } from '../theme';

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const driftX = Math.sin(frame / 110) * 36;
  const driftY = Math.cos(frame / 140) * 28;

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.background, overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          width: 1100,
          height: 1100,
          left: -360 + driftX,
          top: -400 + driftY,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(16,185,129,0.20) 0%, rgba(16,185,129,0) 68%)',
          filter: 'blur(24px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          right: -320 - driftX * 0.6,
          bottom: -420 - driftY,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(52,211,153,0.11) 0%, rgba(52,211,153,0) 70%)',
          filter: 'blur(30px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '72px 72px',
          maskImage: 'radial-gradient(circle at 50% 45%, black 0%, transparent 78%)',
          opacity: 0.5,
          transform: `translateY(${(frame / 30) % 72}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 45%, transparent 20%, rgba(5,8,7,0.55) 75%, rgba(5,8,7,0.92) 100%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: '12%',
          right: '12%',
          height: 1,
          background: 'linear-gradient(90deg, transparent, rgba(52,211,153,0.55), transparent)',
        }}
      />
    </AbsoluteFill>
  );
};
