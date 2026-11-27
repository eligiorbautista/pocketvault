import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  useCurrentFrame,
} from 'remotion';
import { getLayout } from '../layout';
import { MOTION, THEME } from '../theme';
import type { AdFormat } from '../PocketVaultAd';

type FeatureSceneProps = {
  format: AdFormat;
  image: string;
  secondaryImage?: string;
  copy: string;
  align: 'center' | 'left';
};

const PhoneCluster: React.FC<{
  format: AdFormat;
  image: string;
  secondaryImage?: string;
  push: number;
}> = ({ format, image, secondaryImage, push }) => {
  const layout = getLayout(format);
  const phoneWidth = layout.phoneWidth;
  const secondaryWidth = layout.secondaryPhoneWidth;
  const gap = Math.max(12, Math.round(phoneWidth * 0.025));
  const secondaryLeft = -Math.round(phoneWidth * 0.12);

  return (
    <div
      style={{
        position: 'relative',
        width: phoneWidth,
        height: phoneWidth * 2,
        flexShrink: 0,
      }}
    >
      {secondaryImage && (
        <div
          style={{
            position: 'absolute',
            top: gap * 2,
            left: secondaryLeft,
            width: secondaryWidth,
            padding: 6,
            borderRadius: phoneWidth * 0.045,
            background: THEME.surface2,
            border: `1px solid ${THEME.border}`,
            opacity: 0.55,
          }}
        >
          <Img
            src={secondaryImage}
            style={{
              display: 'block',
              width: '100%',
              height: 'auto',
              borderRadius: phoneWidth * 0.03,
            }}
          />
        </div>
      )}

      <div
        style={{
          position: 'relative',
          width: phoneWidth,
          padding: 8,
          borderRadius: phoneWidth * 0.047,
          background: THEME.surface,
          border: `1px solid ${THEME.border}`,
          boxShadow: '0 30px 100px rgba(16,185,129,0.10)',
          overflow: 'hidden',
        }}
      >
        <Img
          src={image}
          style={{
            display: 'block',
            width: '100%',
            height: 'auto',
            borderRadius: phoneWidth * 0.032,
            transform: `scale(${push})`,
            transformOrigin: '50% 0%',
          }}
        />
      </div>
    </div>
  );
};

export const FeatureScene: React.FC<FeatureSceneProps> = ({
  format,
  image,
  secondaryImage,
  copy,
  align,
}) => {
  const frame = useCurrentFrame();
  const layout = getLayout(format);
  const vertical = layout.stack === 'vertical';

  const copyOpacity = interpolate(frame, [0, MOTION.fadeFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const copyY = interpolate(frame, [0, MOTION.fadeFrames], [MOTION.settlePx, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const push = interpolate(
    frame,
    [0, 90],
    [MOTION.pushFrom, MOTION.pushTo],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.out(Easing.cubic),
    }
  );
  const copySize = format === '16x9' ? 60 : format === '1x1' ? 48 : 58;

  return (
    <AbsoluteFill
      style={{
        padding: layout.padding,
        display: 'flex',
        flexDirection: vertical ? 'column' : 'row',
        alignItems: 'center',
        justifyContent: vertical ? 'flex-start' : 'space-between',
        gap: vertical ? 48 : 24,
      }}
    >
      <div
        style={{
          width: layout.copyWidth,
          flexShrink: 0,
          marginTop: vertical ? Math.max(0, layout.copyTop - layout.padding) : 0,
          textAlign: align,
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: THEME.fontFamily,
            fontSize: copySize,
            fontWeight: 600,
            letterSpacing: '-0.035em',
            lineHeight: 1.12,
            color: THEME.text,
            opacity: copyOpacity,
            transform: `translateY(${copyY}px)`,
          }}
        >
          {copy}
        </p>
      </div>

      <PhoneCluster
        format={format}
        image={image}
        secondaryImage={secondaryImage}
        push={push}
      />
    </AbsoluteFill>
  );
};
