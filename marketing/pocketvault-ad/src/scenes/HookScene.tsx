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

const settle = (frame: number, from: number, to: number) =>
  interpolate(frame, [from, to], [MOTION.settlePx, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

export const HookScene: React.FC<{ format: AdFormat }> = ({ format }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const layout = getLayout(format);

  const iconSize = format === '16x9' ? 148 : format === '1x1' ? 158 : 170;
  const wordmarkSize = format === '16x9' ? 64 : 54;
  const headlineSize = format === '16x9' ? 76 : format === '1x1' ? 72 : 64;
  const headlineWidth = format === '16x9' ? 1000 : layout.copyWidth;
  const gap = Math.round(width * 0.028);

  const iconScale = interpolate(frame, [0, MOTION.fadeFrames], [0.96, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const glow = interpolate(frame, [0, 24], [0.04, 0.11], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const wordmarkY = settle(frame, 0, MOTION.fadeFrames);
  const headlineOpacity = interpolate(frame, [8, 8 + MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const headlineY = settle(frame, 8, 8 + MOTION.fadeFrames);

  return (
    <AbsoluteFill style={{ backgroundColor: THEME.background }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 50% 38%, rgba(16,185,129,${glow}) 0%, rgba(0,0,0,0) 36%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: layout.padding,
          right: layout.padding,
          top: layout.copyTop,
          bottom: layout.padding,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Img
          src={staticFile('icon.png')}
          style={{
            width: iconSize,
            height: iconSize,
            borderRadius: iconSize * 0.22,
            transform: `scale(${iconScale})`,
            boxShadow: '0 26px 90px rgba(16,185,129,0.16)',
          }}
        />
        <div
          style={{
            marginTop: gap,
            fontFamily: THEME.fontFamily,
            fontSize: wordmarkSize,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1,
            color: THEME.text,
            transform: `translateY(${wordmarkY}px)`,
          }}
        >
          {COPY.brand}
        </div>
        <div
          style={{
            marginTop: gap * 0.7,
            maxWidth: headlineWidth,
            fontFamily: THEME.fontFamily,
            fontSize: headlineSize,
            fontWeight: 600,
            letterSpacing: '-0.035em',
            lineHeight: 1.08,
            textAlign: 'center',
            color: THEME.text,
            opacity: headlineOpacity,
            transform: `translateY(${headlineY}px)`,
          }}
        >
          {COPY.hook}
        </div>
      </div>
    </AbsoluteFill>
  );
};
