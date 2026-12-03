import { request } from './client'

/** Producto tal como lo devuelve el backend. */
export interface Product {
  id: string
  name: string
  description: string
  price: number
  category: string
  imageUrl: string
  available: boolean
}

/** Datos para crear un producto; el id lo genera el backend. */
export type ProductInput = Omit<Product, 'id'>

/** GET /api/products (cualquier usuario autenticado). */
export function getProducts(): Promise<Product[]> {
  return request<Product[]>('/api/products')
}

/** POST /api/products (solo ADMIN; con otro rol el backend responde 403). */
export function createProduct(input: ProductInput): Promise<Product> {
  return request<Product>('/api/products', { method: 'POST', body: input })
}
