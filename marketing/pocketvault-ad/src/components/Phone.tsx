import React from 'react';
import { Img } from 'remotion';
import { THEME } from '../theme';

type PhoneProps = {
  src: string;
  width: number;
  push?: number;
  rotate?: number;
};

export const Phone: React.FC<PhoneProps> = ({ src, width, push = 1, rotate = 0 }) => {
  const bezel = Math.max(7, Math.round(width * 0.016));

  return (
    <div
      style={{
        width,
        padding: bezel,
        borderRadius: width * 0.062,
        background: 'linear-gradient(145deg, #25332d 0%, #0d1512 48%, #1b2a23 100%)',
        border: '1px solid rgba(255,255,255,0.14)',
        boxShadow:
          '0 50px 140px rgba(0,0,0,0.72), 0 0 80px rgba(16,185,129,0.13), inset 0 0 0 1px rgba(255,255,255,0.04)',
        transform: `rotate(${rotate}deg)`,
        transformOrigin: '50% 60%',
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: width * 2,
          overflow: 'hidden',
          borderRadius: width * 0.048,
          backgroundColor: '#000',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: 'inset(0 2.5% 0 0)',
            overflow: 'hidden',
          }}
        >
          <Img
            src={src}
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              objectPosition: 'top center',
              transform: `scale(${push})`,
              transformOrigin: '50% 0%',
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'linear-gradient(120deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0) 24%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.05) 100%)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            borderRadius: width * 0.048,
            boxShadow: `inset 0 0 0 1px ${THEME.border}`,
          }}
        />
      </div>
    </div>
  );
};
