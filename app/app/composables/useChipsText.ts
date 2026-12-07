/** `1234` → “1 234 chips”, in the page's language: for amounts inside sentences. */
export function useChipsText() {
  const { t } = useI18n();
  return (chips: bigint | number) => t('chips.n', { n: formatNumber(chips) }, Number(chips));
}
