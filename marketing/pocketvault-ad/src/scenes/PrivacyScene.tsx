import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from 'remotion';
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

export const PrivacyScene: React.FC<{ format: AdFormat }> = ({ format }) => {
  const frame = useCurrentFrame();
  const layout = getLayout(format);
  const titleSize = format === '16x9' ? 58 : format === '1x1' ? 48 : 56;
  const panelWidth = format === '16x9' ? 760 : format === '1x1' ? 760 : 840;
  const rowLabelSize = format === '16x9' ? 32 : format === '1x1' ? 28 : 32;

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
          gap: 12,
          transform: `translateY(${rise(frame, 0)}px)`,
        }}
      >
        <span style={{ width: 28, height: 2, borderRadius: 2, background: THEME.accent }} />
        <span
          style={{
            color: THEME.accent,
            fontFamily: THEME.fontFamily,
            fontSize: 15,
            fontWeight: 800,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
          }}
        >
          {COPY.privacy.kicker}
        </span>
      </div>

      <div
        style={{
          marginTop: 22,
          fontFamily: THEME.fontFamily,
          fontSize: titleSize,
          fontWeight: 600,
          letterSpacing: '-0.045em',
          lineHeight: 1.05,
          color: THEME.text,
        }}
      >
        <div style={{ transform: `translateY(${rise(frame, 5)}px)` }}>
          {COPY.privacy.title}
        </div>
        <div
          style={{
            color: THEME.accent,
            transform: `translateY(${rise(frame, 10)}px)`,
          }}
        >
          {COPY.privacy.accent}
        </div>
      </div>

      <div
        style={{
          marginTop: format === '9x16' ? 42 : 34,
          width: panelWidth,
          padding: '6px 30px',
          border: `1px solid ${THEME.border}`,
          borderRadius: 24,
          background: 'rgba(11,18,16,0.72)',
          boxShadow: '0 26px 100px rgba(0,0,0,0.38)',
        }}
      >
        {COPY.privacy.items.map((item, index) => {
          const delay = 18 + index * 7;
          return (
            <div
              key={item.label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: '20px 0',
                borderTop: index === 0 ? 'none' : `1px solid ${THEME.border}`,
                textAlign: 'left',
                opacity: enter(frame, delay),
                transform: `translateY(${rise(frame, delay)}px)`,
              }}
            >
              <span
                style={{
                  color: THEME.accent,
                  fontFamily: THEME.fontFamily,
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: '0.14em',
                  width: 26,
                  flexShrink: 0,
                }}
              >
                {item.index}
              </span>
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    color: THEME.text,
                    fontFamily: THEME.fontFamily,
                    fontSize: rowLabelSize,
                    fontWeight: 600,
                    letterSpacing: '-0.035em',
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    marginTop: 4,
                    color: THEME.muted,
                    fontFamily: THEME.fontFamily,
                    fontSize: format === '16x9' ? 20 : 18,
                  }}
                >
                  {item.detail}
                </div>
              </div>
              <span
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(52,211,153,0.26)',
                  background: THEME.accentSoft,
                  color: THEME.accent,
                  fontSize: 17,
                  fontWeight: 700,
                  flexShrink: 0,
                }}
              >
                ✓
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
