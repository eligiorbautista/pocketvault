import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import { COPY } from '../copy';
import { getLayout } from '../layout';
import { MOTION, THEME } from '../theme';
import type { AdFormat } from '../PocketVaultAd';

export const PrivacyScene: React.FC<{ format: AdFormat }> = ({ format }) => {
  const frame = useCurrentFrame();
  const layout = getLayout(format);
  const panelWidth = format === '16x9' ? 720 : format === '1x1' ? 700 : 780;
  const chipSize = format === '16x9' ? 54 : format === '1x1' ? 48 : 54;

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
          width: panelWidth,
          padding: format === '9x16' ? 40 : 34,
          background: THEME.surface,
          border: `1px solid ${THEME.border}`,
          borderRadius: 24,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        {COPY.privacy.map((item, index) => {
          const delay = index * 10;
          const opacity = interpolate(frame, [delay, delay + MOTION.fadeFrames], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          });
          const y = interpolate(
            frame,
            [delay, delay + MOTION.fadeFrames],
            [MOTION.settlePx, 0],
            {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.out(Easing.cubic),
            }
          );

          return (
            <div
              key={item}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 22,
                minHeight: 86,
                padding: '0 26px',
                background: THEME.surface2,
                border: `1px solid ${THEME.border}`,
                borderRadius: 14,
                opacity,
                transform: `translateY(${y}px)`,
              }}
            >
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  background: THEME.accent,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: THEME.fontFamily,
                  fontSize: chipSize,
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                  color: THEME.text,
                }}
              >
                {item}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
