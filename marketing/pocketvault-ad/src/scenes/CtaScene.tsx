import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { COPY } from '../copy';
import { getLayout } from '../layout';
import { MOTION, THEME } from '../theme';
import type { AdFormat } from '../PocketVaultAd';

const fade = (frame: number, delay: number) =>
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

export const CtaScene: React.FC<{ format: AdFormat }> = ({ format }) => {
  const frame = useCurrentFrame();
  const layout = getLayout(format);
  const wide = format === '16x9';
  const iconSize = wide ? 124 : format === '1x1' ? 136 : 148;
  const titleSize = wide ? 58 : format === '1x1' ? 46 : 54;
  const contentWidth = wide ? 1040 : format === '1x1' ? 820 : 900;

  return (
    <AbsoluteFill
      style={{
        padding: layout.padding,
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          width: contentWidth,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Img
          src={staticFile('icon.png')}
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize * 0.24,
            boxShadow: '0 28px 110px rgba(16,185,129,0.24)',
            transform: `translateY(${rise(frame, 0)}px)`,
          }}
        />
        <div
          style={{
            marginTop: 18,
            color: THEME.text,
            fontFamily: THEME.fontFamily,
            fontSize: wide ? 42 : 38,
            fontWeight: 800,
            letterSpacing: '-0.04em',
            opacity: fade(frame, 4),
            transform: `translateY(${rise(frame, 4)}px)`,
          }}
        >
          {COPY.brand}
        </div>

        <div
          style={{
            marginTop: 6,
            padding: '8px 15px',
            borderRadius: 999,
            border: `1px solid ${THEME.border}`,
            background: THEME.accentSoft,
            color: THEME.accent,
            fontFamily: THEME.fontFamily,
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: '0.18em',
            opacity: fade(frame, 8),
            transform: `translateY(${rise(frame, 8)}px)`,
          }}
        >
          {COPY.cta.kicker}
        </div>

        <div
          style={{
            marginTop: wide ? 26 : 30,
            maxWidth: contentWidth,
            color: THEME.text,
            fontFamily: THEME.fontFamily,
            fontSize: titleSize,
            fontWeight: 600,
            letterSpacing: '-0.045em',
            lineHeight: 1.06,
            opacity: fade(frame, 12),
            transform: `translateY(${rise(frame, 12)}px)`,
          }}
        >
          {COPY.cta.title}
          <br />
          <span style={{ color: THEME.accent }}>{COPY.cta.accent}</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            marginTop: wide ? 30 : 34,
            padding: wide ? '16px 26px' : '17px 28px',
            borderRadius: 999,
            background: THEME.accent,
            color: '#04100b',
            fontFamily: THEME.fontFamily,
            fontSize: wide ? 26 : 24,
            fontWeight: 800,
            letterSpacing: '-0.025em',
            boxShadow: '0 18px 60px rgba(16,185,129,0.28)',
            opacity: fade(frame, 20),
            transform: `translateY(${rise(frame, 20)}px)`,
          }}
        >
          {COPY.cta.button}
          <span style={{ fontSize: '1.05em' }}>→</span>
        </div>

        <div
          style={{
            marginTop: 26,
            color: THEME.muted,
            fontFamily: THEME.fontFamily,
            fontSize: wide ? 22 : 21,
            fontWeight: 500,
            opacity: fade(frame, 28),
            transform: `translateY(${rise(frame, 28)}px)`,
          }}
        >
          {COPY.cta.credit}
        </div>
        <div
          style={{
            marginTop: 8,
            color: THEME.muted,
            fontFamily: THEME.fontFamily,
            fontSize: wide ? 20 : 19,
            opacity: fade(frame, 34),
            transform: `translateY(${rise(frame, 34)}px)`,
          }}
        >
          {COPY.cta.url}
        </div>
      </div>
    </AbsoluteFill>
  );
};
