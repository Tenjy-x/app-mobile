export function formatPrix(prix: number): string {
  return new Intl.NumberFormat('fr-MG', { style: 'currency', currency: 'MGA' }).format(prix);
}