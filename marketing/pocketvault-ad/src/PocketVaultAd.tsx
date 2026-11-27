import React from 'react';
import { AbsoluteFill, staticFile } from 'remotion';
import { HookScene } from './scenes/HookScene';
import { THEME } from './theme';

export type AdFormat = '9x16' | '1x1' | '16x9';

export const PocketVaultAd: React.FC<{ format: AdFormat }> = ({ format }) => {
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
      <HookScene format={format} />
    </AbsoluteFill>
  );
};
