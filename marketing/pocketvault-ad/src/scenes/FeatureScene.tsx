import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Phone } from '../components/Phone';
import { getLayout } from '../layout';
import { MOTION, THEME } from '../theme';
import type { AdFormat } from '../PocketVaultAd';

type FeatureCopy = {
  kicker: string;
  title: string;
  accent: string;
  body: string;
  chips: ReadonlyArray<{ value: string; label: string }>;
};

type FeatureSceneProps = {
  format: AdFormat;
  image: string;
  copy: FeatureCopy;
  align: 'center' | 'left';
};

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

const Callout: React.FC<{
  value: string;
  label: string;
  delay: number;
  style: React.CSSProperties;
}> = ({ value, label, delay, style }) => {
  const frame = useCurrentFrame();

  return (
    <div
      style={{
        position: 'absolute',
        width: 170,
        padding: '14px 15px',
        borderRadius: 16,
        background: 'rgba(11,18,16,0.88)',
        border: `1px solid ${THEME.border}`,
        boxShadow: '0 18px 60px rgba(0,0,0,0.45)',
        opacity: enter(frame, delay),
        transform: `translateY(${rise(frame, delay)}px)`,
        ...style,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          color: THEME.accent,
          fontFamily: THEME.fontFamily,
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: '0.15em',
        }}
      >
        <span style={{ width: 6, height: 6, borderRadius: 99, background: THEME.accent }} />
        {label}
      </div>
      <div
        style={{
          marginTop: 8,
          color: THEME.text,
          fontFamily: THEME.fontFamily,
          fontSize: 21,
          fontWeight: 700,
          letterSpacing: '-0.035em',
        }}
      >
        {value}
      </div>
    </div>
  );
};

export const FeatureScene: React.FC<FeatureSceneProps> = ({
  format,
  image,
  copy,
  align,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const layout = getLayout(format);
  const vertical = layout.stack === 'vertical';
  const copySize = format === '16x9' ? 58 : format === '1x1' ? 46 : 54;
  const bodySize = format === '16x9' ? 24 : format === '1x1' ? 21 : 23;

  const phoneIn = spring({
    frame: Math.max(0, frame - 3),
    fps,
    config: { damping: 15, stiffness: 140, mass: 0.8 },
  });
  const push = interpolate(frame, [0, 100], [MOTION.pushFrom, MOTION.pushTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        padding: layout.padding,
        display: 'flex',
        flexDirection: vertical ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: layout.gap,
      }}
    >
      <div
        style={{
          width: layout.copyWidth,
          flexShrink: 0,
          marginTop: 0,
          textAlign: align,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: align === 'center' ? 'center' : 'flex-start',
            gap: 12,
            opacity: enter(frame, 0),
            transform: `translateY(${rise(frame, 0)}px)`,
          }}
        >
          <span
            style={{
              width: 28,
              height: 2,
              borderRadius: 2,
              background: THEME.accent,
            }}
          />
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
            {copy.kicker}
          </span>
        </div>

        <div
          style={{
            marginTop: 20,
            fontFamily: THEME.fontFamily,
            fontSize: copySize,
            fontWeight: 600,
            letterSpacing: '-0.045em',
            lineHeight: 1.05,
            color: THEME.text,
          }}
        >
          <div
            style={{
              opacity: enter(frame, 5),
              transform: `translateY(${rise(frame, 5)}px)`,
            }}
          >
            {copy.title}
          </div>
          <div
            style={{
              color: THEME.accent,
              opacity: enter(frame, 10),
              transform: `translateY(${rise(frame, 10)}px)`,
            }}
          >
            {copy.accent}
          </div>
        </div>

        <p
          style={{
            margin: '20px 0 0',
            maxWidth: vertical ? 720 : layout.copyWidth,
            fontFamily: THEME.fontFamily,
            fontSize: bodySize,
            fontWeight: 400,
            lineHeight: 1.45,
            color: THEME.muted,
            opacity: enter(frame, 16),
            transform: `translateY(${rise(frame, 16)}px)`,
          }}
        >
          {copy.body}
        </p>

        {!vertical && (
          <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
            {copy.chips.map((chip) => (
              <div
                key={chip.label}
                style={{
                  padding: '10px 14px',
                  borderRadius: 12,
                  border: `1px solid ${THEME.border}`,
                  background: 'rgba(255,255,255,0.035)',
                  opacity: enter(frame, 22),
                  transform: `translateY(${rise(frame, 22)}px)`,
                }}
              >
                <div
                  style={{
                    color: THEME.accent,
                    fontFamily: THEME.fontFamily,
                    fontSize: 10,
                    fontWeight: 800,
                    letterSpacing: '0.16em',
                  }}
                >
                  {chip.label}
                </div>
                <div
                  style={{
                    marginTop: 3,
                    color: THEME.text,
                    fontFamily: THEME.fontFamily,
                    fontSize: 19,
                    fontWeight: 700,
                    letterSpacing: '-0.03em',
                  }}
                >
                  {chip.value}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div
        style={{
          position: 'relative',
          width: layout.phoneWidth,
          flexShrink: 0,
          transform: `translateY(${(1 - phoneIn) * 42}px) scale(${0.96 + phoneIn * 0.04})`,
        }}
      >
        <Phone
          src={image}
          width={layout.phoneWidth}
          push={push}
          rotate={vertical ? -1.2 : 0.6}
        />

        {vertical && (
          <>
            <Callout
              value={copy.chips[0].value}
              label={copy.chips[0].label}
              delay={24}
              style={{ top: '17%', left: -184 }}
            />
            <Callout
              value={copy.chips[1].value}
              label={copy.chips[1].label}
              delay={31}
              style={{ bottom: '21%', right: -184 }}
            />
          </>
        )}
      </div>
    </AbsoluteFill>
  );
};
