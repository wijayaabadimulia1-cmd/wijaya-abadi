const LEGACY_MOTOR_SEO_SLUGS: Record<string, string> = {
  'honda-new-stylo-160-abs-bandung': 'honda-stylo-160-abs-bandung',
  'honda-new-stylo-160-cbs-bandung': 'honda-stylo-160-cbs-bandung',
  'honda-new-stylo-160-abs-se-bandung': 'honda-stylo-160-abs-se-bandung',
  'honda-new-beat-deluxe-smartkey-bandung': 'honda-beat-deluxe-smartkey-bandung',
  'honda-new-beat-cbs-bandung': 'honda-beat-cbs-bandung',
  'honda-new-beat-street-bandung': 'honda-beat-street-bandung',
  'honda-new-pcx-160-cbs-bandung': 'honda-pcx-160-cbs-bandung',
  'honda-cbr-150r-abs-red-bandung': 'honda-cbr-150r-abs-rd-bandung',
  'honda-crf150l-bandung': 'honda-crf-150l-bandung',
  'honda-scoopy-stylish-prestige-bandung': 'honda-scoopy-prestige-stylish-bandung',
  'honda-scoopy-prestige-styish-bandung': 'honda-scoopy-prestige-stylish-bandung',
  'honda-scoopy-prestige-bandung': 'honda-scoopy-prestige-stylish-bandung',
  'honda-varia-125-cbs-bandung': 'honda-vario-125-cbs-bandung',
  'honda-vario-160-abs-bandung': 'honda-vario-evo-160-abs-bandung',
  'honda-genio-cbs-white-white-red-blue-bandung': 'honda-genio-cbs-bandung',
};

export function getLegacyMotorSeoSlug(slug: string): string | undefined {
  return LEGACY_MOTOR_SEO_SLUGS[slug.toLocaleLowerCase('en-US')];
}
