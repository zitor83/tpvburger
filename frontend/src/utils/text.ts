/** Quita mayúsculas y acentos para comparar textos ("Café" y "cafe" coinciden). */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

const euroFormat = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })

/** Formatea un precio en euros con el formato español (p. ej. "8,50 €"). */
export function formatPrice(price: number): string {
  return euroFormat.format(price)
}
