export function formatPrice(amountInKobo: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amountInKobo / 100);
}

export function createLineId(
  productId: string,
  selected: Array<{ optionId: string }>,
): string {
  const options = selected
    .map((item) => item.optionId)
    .sort()
    .join("-");
  return options ? `${productId}:${options}` : productId;
}

export function unitPriceFor(
  basePrice: number,
  selected: Array<{ priceDelta: number }>,
): number {
  return basePrice + selected.reduce((sum, item) => sum + item.priceDelta, 0);
}
