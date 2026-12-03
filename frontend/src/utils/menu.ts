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

/** Agrupa los productos por categoría, con las categorías y los productos ordenados. */
export function groupByCategory(products: Product[]): CategoryGroup[] {
  const groups = new Map<string, Product[]>()
  for (const product of products) {
    const list = groups.get(product.category) ?? []
    list.push(product)
    groups.set(product.category, list)
  }

  return [...groups.entries()]
    .map(([category, items]) => ({
      category,
      products: [...items].sort((a, b) => a.name.localeCompare(b.name, 'es')),
    }))
    .sort((a, b) => {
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
