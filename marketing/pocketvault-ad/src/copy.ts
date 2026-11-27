export const COPY = {
  brand: 'PocketVault',
  kicker: 'PRIVATE FINANCE · OFFLINE FIRST',
  hook: {
    lead: 'Your money.',
    accent: 'Your device.',
  },
  featureOne: {
    kicker: 'ONE PRIVATE PLACE',
    title: 'Every peso,',
    accent: 'accounted for.',
    body: 'Wallets, expenses and budgets — together in one offline vault.',
    chips: [
      { value: '₱32,000', label: 'TRACKED' },
      { value: 'OFFLINE', label: 'BY DEFAULT' },
    ],
  },
  featureTwo: {
    kicker: 'THE WHOLE PICTURE',
    title: 'Debts, savings,',
    accent: 'clear reports.',
    body: 'Know where you stand without sending your data anywhere.',
    chips: [
      { value: '₱30,150', label: 'NET' },
      { value: 'CSV + PDF', label: 'EXPORT' },
    ],
  },
  privacy: {
    kicker: 'PRIVATE BY DEFAULT',
    title: 'Nothing leaves',
    accent: 'your device.',
    items: [
      { index: '01', label: 'No account', detail: 'No sign-up, no profile.' },
      { index: '02', label: 'No cloud', detail: 'Your vault stays local.' },
      { index: '03', label: 'No ads', detail: 'Nothing to sell. Ever.' },
    ],
  },
  cta: {
    kicker: 'ANDROID + WINDOWS',
    title: 'Private finance,',
    accent: 'finally simple.',
    button: 'Get PocketVault',
    credit: 'Built by Eli Dev',
    url: 'eligiobautista.vercel.app/projects/pocketvault',
  },
} as const;
