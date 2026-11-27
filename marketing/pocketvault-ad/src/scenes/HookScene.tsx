import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COPY } from '../copy';
import { getLayout } from '../layout';
import { MOTION, THEME } from '../theme';
import type { AdFormat } from '../PocketVaultAd';

const enter = (frame: number, delay: number) =>
  interpolate(frame, [delay, delay + MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

const rise = (frame: number, delay: number) =>
  interpolate(frame, [delay, delay + MOTION.fadeFrames], [MOTION.settlePx, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

export const HookScene: React.FC<{ format: AdFormat }> = ({ format }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const layout = getLayout(format);

  const iconSize = format === '16x9' ? 132 : format === '1x1' ? 142 : 154;
  const wordmarkSize = format === '16x9' ? 58 : 52;
  const headlineSize = format === '16x9' ? 78 : format === '1x1' ? 66 : 64;
  const headlineWidth = format === '16x9' ? 1100 : layout.copyWidth;
  const gap = Math.round(width * 0.024);

  const iconScale = interpolate(frame, [0, 20], [0.94, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const glow = interpolate(frame, [0, 28], [0.08, 0.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        padding: layout.padding,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '10px 18px',
          borderRadius: 999,
          border: `1px solid ${THEME.border}`,
          background: THEME.accentSoft,
          color: THEME.accent,
          fontFamily: THEME.fontFamily,
          fontSize: format === '9x16' ? 18 : 17,
          fontWeight: 700,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          transform: `translateY(${rise(frame, 0)}px)`,
        }}
      >
        <span style={{ width: 7, height: 7, borderRadius: 99, background: THEME.accent }} />
        {COPY.kicker}
      </div>

      <div
        style={{
          position: 'relative',
          marginTop: gap * 1.6,
          width: iconSize * 1.8,
          height: iconSize * 1.8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            background: `radial-gradient(circle, rgba(16,185,129,${glow}) 0%, rgba(16,185,129,0) 68%)`,
            filter: 'blur(12px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            width: iconSize * 1.24,
            height: iconSize * 1.24,
            borderRadius: iconSize * 0.3,
            border: '1px solid rgba(52,211,153,0.24)',
            transform: `scale(${iconScale})`,
          }}
        />
        <Img
          src={staticFile('icon.png')}
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize * 0.24,
            boxShadow: '0 28px 100px rgba(16,185,129,0.22)',
            transform: `scale(${iconScale})`,
          }}
        />
      </div>

      <div
        style={{
          marginTop: gap,
          fontFamily: THEME.fontFamily,
          fontSize: wordmarkSize,
          fontWeight: 800,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: THEME.text,
          transform: `translateY(${rise(frame, 5)}px)`,
        }}
      >
        {COPY.brand}
      </div>

      <div
        style={{
          marginTop: gap * 0.9,
          maxWidth: headlineWidth,
          fontFamily: THEME.fontFamily,
          fontSize: headlineSize,
          fontWeight: 600,
          letterSpacing: '-0.045em',
          lineHeight: 1.04,
          color: THEME.text,
        }}
      >
        <div style={{ transform: `translateY(${rise(frame, 12)}px)` }}>{COPY.hook.lead}</div>
        <div
          style={{
            color: THEME.accent,
            transform: `translateY(${rise(frame, 19)}px)`,
          }}
        >
          {COPY.hook.accent}
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          gap: 10,
          marginTop: gap * 1.4,
          opacity: enter(frame, 28),
          transform: `translateY(${rise(frame, 28)}px)`,
        }}
      >
        {['ANDROID', 'WINDOWS', 'OFFLINE'].map((item) => (
          <span
            key={item}
            style={{
              padding: '9px 15px',
              borderRadius: 999,
              border: `1px solid ${THEME.border}`,
              background: 'rgba(255,255,255,0.035)',
              color: THEME.muted,
              fontFamily: THEME.fontFamily,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: '0.14em',
            }}
          >
            {item}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};
