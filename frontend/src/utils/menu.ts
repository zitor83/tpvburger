import type { Product } from '../api/products'
import { normalizeText } from './text'

export interface CategoryGroup {
  category: string
  products: Product[]
}

// El backend no ordena las categorías, así que el orden de la carta se fija aquí:
// primero estas, en este orden, y después el resto alfabéticamente.
const CATEGORY_ORDER = ['Hamburguesas', 'Complementos', 'Bebidas'].map(normalizeText)

function categoryRank(category: string): number {
  const index = CATEGORY_ORDER.indexOf(normalizeText(category))
  return index === -1 ? CATEGORY_ORDER.length : index
}

/** Orden por nombre sin distinguir mayúsculas ni acentos; desempata por nombre exacto y por id. */
function compareProducts(a: Product, b: Product): number {
  return (
    normalizeText(a.name).localeCompare(normalizeText(b.name), 'es') ||
    a.name.localeCompare(b.name, 'es') ||
    a.id.localeCompare(b.id)
  )
}

/**
 * Agrupa los productos por categoría, con las categorías y los productos ordenados.
 *
 * La categoría se compara sin mayúsculas ni acentos ("Bebidas" y "bebidas" son la misma sección).
 * El título es el de la primera aparición, y como los productos se recorren ordenados por nombre,
 * sale siempre del que va primero alfabéticamente y no depende del orden en que llegue la lista.
 */
export function groupByCategory(products: Product[]): CategoryGroup[] {
  const groups = new Map<string, CategoryGroup>()
  for (const product of [...products].sort(compareProducts)) {
    const key = normalizeText(product.category)
    const group = groups.get(key)
    if (group) {
      group.products.push(product)
    } else {
      groups.set(key, { category: product.category, products: [product] })
    }
  }

  return [...groups.values()].sort((a, b) => {
    const byRank = categoryRank(a.category) - categoryRank(b.category)
    return byRank !== 0 ? byRank : a.category.localeCompare(b.category, 'es')
  })
}

/** Filtra por nombre y descripción, sin distinguir mayúsculas ni acentos. */
export function filterProducts(products: Product[], query: string): Product[] {
  const search = normalizeText(query.trim())
  if (!search) return products
  return products.filter(
    (p) => normalizeText(p.name).includes(search) || normalizeText(p.description).includes(search),
  )
}

/**
 * Devuelve la categoría que hay que guardar para lo escrito en el formulario de alta.
 *
 * Si coincide con alguna existente (sin distinguir mayúsculas ni acentos), devuelve el título que ya
 * muestra esa sección, para no crear variantes como "bebidas" junto a "Bebidas". Si no coincide con
 * ninguna, devuelve lo escrito sin los espacios del principio y del final.
 */
export function canonicalCategory(groups: CategoryGroup[], typed: string): string {
  const trimmed = typed.trim()
  const key = normalizeText(trimmed)
  return groups.find((group) => normalizeText(group.category) === key)?.category ?? trimmed
}

/**
 * Filtra los productos de cada grupo y descarta los grupos que quedan vacíos.
 * Se filtra después de agrupar para que el título de cada sección no dependa de la búsqueda.
 */
export function filterGroups(groups: CategoryGroup[], query: string): CategoryGroup[] {
  return groups
    .map((group) => ({ ...group, products: filterProducts(group.products, query) }))
    .filter((group) => group.products.length > 0)
}
