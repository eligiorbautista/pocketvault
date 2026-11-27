import type { AdFormat } from './PocketVaultAd';

export type FormatLayout = {
  padding: number;
  copyWidth: number;
  phoneWidth: number;
  stack: 'vertical' | 'horizontal';
  gap: number;
};

export const getLayout = (format: AdFormat): FormatLayout => {
  if (format === '9x16') {
    return {
      padding: 72,
      copyWidth: 936,
      phoneWidth: 540,
      stack: 'vertical',
      gap: 36,
    };
  }

  if (format === '1x1') {
    return {
      padding: 64,
      copyWidth: 430,
      phoneWidth: 360,
      stack: 'horizontal',
      gap: 32,
    };
  }

  return {
    padding: 100,
    copyWidth: 800,
    phoneWidth: 400,
    stack: 'horizontal',
    gap: 80,
  };
};
