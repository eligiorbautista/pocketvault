import type { AdFormat } from './PocketVaultAd';

export type FormatLayout = {
  padding: number;
  copyWidth: number;
  phoneWidth: number;
  secondaryPhoneWidth: number;
  stack: 'vertical' | 'horizontal';
  copyTop: number;
};

export const getLayout = (format: AdFormat): FormatLayout => {
  if (format === '9x16') {
    return {
      padding: 96,
      copyWidth: 888,
      phoneWidth: 560,
      secondaryPhoneWidth: 440,
      stack: 'vertical',
      copyTop: 120,
    };
  }

  if (format === '1x1') {
    return {
      padding: 80,
      copyWidth: 480,
      phoneWidth: 420,
      secondaryPhoneWidth: 340,
      stack: 'horizontal',
      copyTop: 180,
    };
  }

  return {
    padding: 120,
    copyWidth: 720,
    phoneWidth: 460,
    secondaryPhoneWidth: 360,
    stack: 'horizontal',
    copyTop: 180,
  };
};
