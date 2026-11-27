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
  const iconSize = wide ? 136 : 150;
  const titleSize = wide ? 64 : format === '1x1' ? 48 : 58;
  const ctaSize = wide ? 54 : format === '1x1' ? 42 : 48;
  const contentWidth = wide ? 980 : format === '1x1' ? 760 : 820;
  const gap = wide ? 18 : 20;

  return (
    <AbsoluteFill
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        padding: layout.padding,
      }}
    >
      <div
        style={{
          width: contentWidth,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: fade(frame, 0),
        }}
      >
        <Img
          src={staticFile('icon.png')}
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize * 0.22,
            boxShadow: '0 26px 90px rgba(16,185,129,0.16)',
            opacity: fade(frame, 0),
            transform: `translateY(${rise(frame, 0)}px)`,
          }}
        />
        <div
          style={{
            marginTop: gap,
            fontFamily: THEME.fontFamily,
            fontSize: wide ? 44 : 38,
            fontWeight: 700,
            letterSpacing: '-0.03em',
            color: THEME.text,
            opacity: fade(frame, 4),
            transform: `translateY(${rise(frame, 4)}px)`,
          }}
        >
          {COPY.brand}
        </div>
        <div
          style={{
            marginTop: wide ? 30 : 34,
            maxWidth: contentWidth,
            fontFamily: THEME.fontFamily,
            fontSize: titleSize,
            fontWeight: 600,
            letterSpacing: '-0.035em',
            lineHeight: 1.1,
            color: THEME.text,
            opacity: fade(frame, 8),
            transform: `translateY(${rise(frame, 8)}px)`,
          }}
        >
          {COPY.ctaTitle}
        </div>
        <div
          style={{
            marginTop: wide ? 34 : 40,
            fontFamily: THEME.fontFamily,
            fontSize: ctaSize,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            color: THEME.accent,
            opacity: fade(frame, 16),
            transform: `translateY(${rise(frame, 16)}px)`,
          }}
        >
          {COPY.cta}
        </div>
        <div
          style={{
            marginTop: wide ? 22 : 26,
            fontFamily: THEME.fontFamily,
            fontSize: wide ? 24 : 22,
            fontWeight: 500,
            color: THEME.muted,
            opacity: fade(frame, 24),
            transform: `translateY(${rise(frame, 24)}px)`,
          }}
        >
          {COPY.credit}
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: THEME.fontFamily,
            fontSize: wide ? 20 : 18,
            color: THEME.muted,
            opacity: fade(frame, 30),
            transform: `translateY(${rise(frame, 30)}px)`,
          }}
        >
          {COPY.url}
        </div>
      </div>
    </AbsoluteFill>
  );
};
