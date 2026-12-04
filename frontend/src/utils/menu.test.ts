import { describe, expect, it } from 'vitest'
import type { Product } from '../api/products'
import { canonicalCategory, filterGroups, filterProducts, groupByCategory } from './menu'

let nextId = 0

/** Crea un producto de prueba; solo hay que indicar lo que importa en cada caso. */
function product(overrides: Partial<Product> & { name: string; category: string }): Product {
  nextId += 1
  return {
    id: `id-${nextId}`,
    description: 'Descripción',
    price: 5,
    imageUrl: '/img/x.jpg',
    available: true,
    ...overrides,
  }
}

const titles = (products: Product[]) => groupByCategory(products).map((g) => g.category)

describe('groupByCategory', () => {
  it('agrupa los productos por categoría', () => {
    const groups = groupByCategory([
      product({ name: 'Clásica', category: 'Hamburguesas' }),
      product({ name: 'Refresco', category: 'Bebidas' }),
      product({ name: 'Cheeseburger', category: 'Hamburguesas' }),
    ])

    expect(groups).toHaveLength(2)
    expect(groups.find((g) => g.category === 'Hamburguesas')?.products).toHaveLength(2)
    expect(groups.find((g) => g.category === 'Bebidas')?.products).toHaveLength(1)
  })

  it('ordena las categorías: Hamburguesas, Complementos y Bebidas primero', () => {
    const result = titles([
      product({ name: 'a', category: 'Bebidas' }),
      product({ name: 'b', category: 'Complementos' }),
      product({ name: 'c', category: 'Hamburguesas' }),
    ])

    expect(result).toEqual(['Hamburguesas', 'Complementos', 'Bebidas'])
  })

  it('ordena el resto de categorías alfabéticamente, después de las fijas', () => {
    const result = titles([
      product({ name: 'a', category: 'Postres' }),
      product({ name: 'b', category: 'Bebidas' }),
      product({ name: 'c', category: 'Aperitivos' }),
      product({ name: 'd', category: 'Hamburguesas' }),
    ])

    expect(result).toEqual(['Hamburguesas', 'Bebidas', 'Aperitivos', 'Postres'])
  })

  it('aplica el orden fijo aunque cambien mayúsculas o acentos', () => {
    const result = titles([
      product({ name: 'a', category: 'bebidas' }),
      product({ name: 'b', category: 'HAMBURGUESAS' }),
    ])

    expect(result).toEqual(['HAMBURGUESAS', 'bebidas'])
  })

  it('ordena los productos de cada categoría por nombre', () => {
    const [group] = groupByCategory([
      product({ name: 'Cheeseburger', category: 'Hamburguesas' }),
      product({ name: 'Bacon BBQ', category: 'Hamburguesas' }),
      product({ name: 'Clásica', category: 'Hamburguesas' }),
    ])

    expect(group.products.map((p) => p.name)).toEqual(['Bacon BBQ', 'Cheeseburger', 'Clásica'])
  })

  it('junta en una sola sección categorías que solo difieren en mayúsculas', () => {
    const groups = groupByCategory([
      product({ name: 'Agua', category: 'Bebidas' }),
      product({ name: 'Zumo', category: 'bebidas' }),
    ])

    expect(groups).toHaveLength(1)
    expect(groups[0].products.map((p) => p.name)).toEqual(['Agua', 'Zumo'])
  })

  it('junta en una sola sección categorías que solo difieren en acentos', () => {
    const groups = groupByCategory([
      product({ name: 'Flan', category: 'Postres' }),
      product({ name: 'Tarta', category: 'Pòstres' }),
    ])

    expect(groups).toHaveLength(1)
  })

  it('usa como título la categoría del producto que va primero alfabéticamente', () => {
    const groups = groupByCategory([
      product({ name: 'Zumo', category: 'bebidas' }),
      product({ name: 'Agua', category: 'Bebidas' }),
    ])

    expect(groups[0].category).toBe('Bebidas') // "Agua" va antes que "Zumo"
  })

  it('mantiene el mismo título aunque cambie el orden de entrada de los productos', () => {
    const items = [
      product({ name: 'Zumo', category: 'Bebidas' }),
      product({ name: 'Agua', category: 'bebidas' }),
      product({ name: 'Refresco', category: 'BEBIDAS' }),
    ]

    const original = titles(items)
    const reversed = titles([...items].reverse())
    const shuffled = titles([items[1], items[2], items[0]])

    expect(original).toEqual(['bebidas'])
    expect(reversed).toEqual(original)
    expect(shuffled).toEqual(original)
  })

  it('desempata de forma estable cuando dos nombres solo difieren en acentos o mayúsculas', () => {
    const a = product({ id: 'a', name: 'Clásica', category: 'Bebidas' })
    const b = product({ id: 'b', name: 'clasica', category: 'bebidas' })

    expect(titles([a, b])).toEqual(titles([b, a]))
  })
})

describe('filterProducts', () => {
  const items = [
    product({ name: 'Clásica', description: 'Ternera y tomate', category: 'Hamburguesas' }),
    product({ name: 'Refresco', description: 'Lata de cola', category: 'Bebidas' }),
  ]

  it('busca por nombre sin distinguir mayúsculas ni acentos', () => {
    expect(filterProducts(items, 'CLASICA').map((p) => p.name)).toEqual(['Clásica'])
  })

  it('busca por descripción sin distinguir mayúsculas ni acentos', () => {
    expect(filterProducts(items, 'COLÁ').map((p) => p.name)).toEqual(['Refresco'])
  })

  it('devuelve todos los productos si el texto está vacío o son solo espacios', () => {
    expect(filterProducts(items, '')).toHaveLength(2)
    expect(filterProducts(items, '   ')).toHaveLength(2)
  })

  it('devuelve una lista vacía si nada coincide', () => {
    expect(filterProducts(items, 'zzzz')).toEqual([])
  })
})

describe('canonicalCategory', () => {
  const groups = groupByCategory([
    product({ name: 'Agua', category: 'Bebidas' }),
    product({ name: 'Clásica', category: 'Hamburguesas' }),
  ])

  it('devuelve la categoría existente cuando solo cambian las mayúsculas', () => {
    expect(canonicalCategory(groups, 'bebidas')).toBe('Bebidas')
    expect(canonicalCategory(groups, 'HAMBURGUESAS')).toBe('Hamburguesas')
  })

  it('devuelve la categoría existente cuando cambian los acentos', () => {
    expect(canonicalCategory(groups, 'Bebídas')).toBe('Bebidas')
  })

  it('devuelve la existente aunque lo escrito lleve espacios sobrantes', () => {
    expect(canonicalCategory(groups, '  bebidas ')).toBe('Bebidas')
  })

  it('envía lo escrito si la categoría es nueva', () => {
    expect(canonicalCategory(groups, 'Postres')).toBe('Postres')
  })

  it('quita los espacios del principio y del final si la categoría es nueva', () => {
    expect(canonicalCategory(groups, '  Postres  ')).toBe('Postres')
  })

  it('devuelve el título que muestra la sección cuando hay variantes de la misma categoría', () => {
    const conVariantes = groupByCategory([
      product({ name: 'Zumo', category: 'bebidas' }),
      product({ name: 'Agua', category: 'Bebidas' }), // "Agua" va primero: su escritura es el título
    ])

    expect(canonicalCategory(conVariantes, 'BEBIDAS')).toBe('Bebidas')
  })

  it('funciona cuando todavía no hay ninguna categoría', () => {
    expect(canonicalCategory([], '  Bebidas ')).toBe('Bebidas')
  })
})

describe('filterGroups', () => {
  const items = [
    product({ name: 'Agua', category: 'bebidas' }),
    product({ name: 'Zumo', category: 'Bebidas' }),
    product({ name: 'Clásica', category: 'Hamburguesas' }),
  ]

  it('filtra dentro de cada grupo y descarta los grupos que quedan vacíos', () => {
    const groups = filterGroups(groupByCategory(items), 'clasica')

    expect(groups.map((g) => g.category)).toEqual(['Hamburguesas'])
    expect(groups[0].products.map((p) => p.name)).toEqual(['Clásica'])
  })

  it('mantiene el título de la sección al filtrar con el buscador', () => {
    const all = groupByCategory(items)
    const filtered = filterGroups(all, 'zumo') // solo queda "Zumo", que es de "Bebidas"

    expect(all.find((g) => g.products.length === 2)?.category).toBe('bebidas')
    expect(filtered).toHaveLength(1)
    expect(filtered[0].category).toBe('bebidas') // el título no cambia a "Bebidas"
  })

  it('devuelve una lista vacía si ningún grupo coincide', () => {
    expect(filterGroups(groupByCategory(items), 'zzzz')).toEqual([])
  })
})
