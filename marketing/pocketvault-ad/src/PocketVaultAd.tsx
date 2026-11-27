import React from 'react';
import { AbsoluteFill, Sequence, staticFile } from 'remotion';
import { SceneFade } from './components/SceneFade';
import { COPY } from './copy';
import { getLayout } from './layout';
import { CtaScene } from './scenes/CtaScene';
import { FeatureScene } from './scenes/FeatureScene';
import { HookScene } from './scenes/HookScene';
import { PrivacyScene } from './scenes/PrivacyScene';
import { SCENES } from './timeline';
import { THEME } from './theme';

export type AdFormat = '9x16' | '1x1' | '16x9';

const FEATURE_OVERLAP = 12;

export const PocketVaultAd: React.FC<{ format: AdFormat }> = ({ format }) => {
  const layout = getLayout(format);
  const align = layout.stack === 'vertical' ? 'center' : 'left';
  const fontFaces = `
    @font-face {
      font-family: 'Inter';
      src: url('${staticFile('fonts/inter-latin.woff2')}') format('woff2');
      font-weight: 100 900;
      font-style: normal;
      font-display: block;
    }
    @font-face {
      font-family: 'Roboto';
      src: url('${staticFile('fonts/Roboto-Bold.ttf')}') format('truetype');
      font-weight: 700;
      font-style: normal;
      font-display: block;
    }
  `;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: THEME.background,
        color: THEME.text,
        fontFamily: THEME.fontFamily,
      }}
    >
      <style>{fontFaces}</style>

      <Sequence from={SCENES.hook.from} durationInFrames={SCENES.hook.duration}>
        <SceneFade durationInFrames={SCENES.hook.duration} fadeIn={0}>
          <HookScene format={format} />
        </SceneFade>
      </Sequence>

      <Sequence
        from={SCENES.featureOne.from - FEATURE_OVERLAP}
        durationInFrames={SCENES.featureOne.duration + FEATURE_OVERLAP}
      >
        <SceneFade durationInFrames={SCENES.featureOne.duration + FEATURE_OVERLAP}>
          <FeatureScene
            format={format}
            image={staticFile('screenshots/01-dashboard.jpg')}
            secondaryImage={format === '1x1' ? undefined : staticFile('screenshots/02-wallet.jpg')}
            copy={COPY.featureOne}
            align={align}
          />
        </SceneFade>
      </Sequence>

      <Sequence
        from={SCENES.featureTwo.from - FEATURE_OVERLAP}
        durationInFrames={SCENES.featureTwo.duration + FEATURE_OVERLAP}
      >
        <SceneFade durationInFrames={SCENES.featureTwo.duration + FEATURE_OVERLAP}>
          <FeatureScene
            format={format}
            image={staticFile('screenshots/03-reports.jpg')}
            secondaryImage={format === '1x1' ? undefined : staticFile('screenshots/04-expenses.jpg')}
            copy={COPY.featureTwo}
            align={align}
          />
        </SceneFade>
      </Sequence>

      <Sequence
        from={SCENES.privacy.from - FEATURE_OVERLAP}
        durationInFrames={SCENES.privacy.duration + FEATURE_OVERLAP}
      >
        <SceneFade durationInFrames={SCENES.privacy.duration + FEATURE_OVERLAP}>
          <PrivacyScene format={format} />
        </SceneFade>
      </Sequence>

      <Sequence
        from={SCENES.cta.from - FEATURE_OVERLAP}
        durationInFrames={SCENES.cta.duration + FEATURE_OVERLAP}
      >
        <CtaScene format={format} />
      </Sequence>
    </AbsoluteFill>
  );
};
