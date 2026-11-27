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
      padding: 72,
      copyWidth: 448,
      phoneWidth: 400,
      secondaryPhoneWidth: 300,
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
