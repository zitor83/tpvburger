import { useEffect, useMemo, useState } from 'react'
import { getProducts, type Product } from '../api/products'
import { ApiError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { Logo } from '../components/Logo'
import { ProductCard } from '../components/ProductCard'
import { ProductFormDialog } from '../components/ProductFormDialog'
import { canonicalCategory, filterGroups, groupByCategory } from '../utils/menu'

/** Carta del restaurante: productos agrupados por categoría, con buscador y, para ADMIN, alta de productos. */
export function MenuPage() {
  const { username, role, logout } = useAuth()
  const isAdmin = role === 'ADMIN' // solo oculta el botón; el backend impone el permiso real (403)

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [showForm, setShowForm] = useState(false)
  // Al cambiar este número se vuelve a pedir la carta (tras crear un producto o al reintentar).
  const [reloadKey, setReloadKey] = useState(0)

  /** Pide la carta de nuevo. El estado de carga se reinicia aquí (en el evento) y no dentro del efecto. */
  function reload() {
    setLoading(true)
    setError(null)
    setReloadKey((key) => key + 1)
  }

  useEffect(() => {
    // "ignore" descarta la respuesta si el componente se desmonta o se lanza otra carga antes.
    let ignore = false
    getProducts()
      .then((data) => {
        if (!ignore) setProducts(data)
      })
      .catch((err) => {
        if (!ignore) setError(err instanceof ApiError ? err.message : 'No se pudo cargar la carta')
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [reloadKey])

  // Se agrupa la carta completa y se filtra después, para que el título de cada sección no cambie al buscar.
  const allGroups = useMemo(() => groupByCategory(products), [products])
  const groups = useMemo(() => filterGroups(allGroups, query), [allGroups, query])
  const categories = useMemo(() => allGroups.map((g) => g.category), [allGroups])

  function handleCreated() {
    setShowForm(false)
    reload()
  }

  return (
    <>
      <header className="topbar">
        <Logo />
        <div className="topbar-user">
          <span className="user-info">
            {username} <span className="role">({role})</span>
          </span>
          <button type="button" className="btn btn-secondary" onClick={logout}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <main className="content">
        <div className="toolbar">
          <input
            type="search"
            className="search"
            placeholder="Buscar por nombre o descripción…"
            aria-label="Buscar productos"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {isAdmin && (
            <button type="button" className="btn btn-primary btn-auto" onClick={() => setShowForm(true)}>
              Nuevo producto
            </button>
          )}
        </div>

        {loading && (
          <p className="status" role="status">
            Cargando la carta…
          </p>
        )}

        {!loading && error && (
          <div className="error" role="alert">
            <p>{error}</p>
            <button type="button" className="btn btn-secondary" onClick={reload}>
              Reintentar
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <p className="status">Todavía no hay productos en la carta.</p>
        )}

        {!loading && !error && products.length > 0 && groups.length === 0 && (
          <p className="status">No se encontraron productos para «{query.trim()}».</p>
        )}

        {!loading &&
          !error &&
          groups.map((group) => (
            <section key={group.category} className="category-section">
              <h2>{group.category}</h2>
              <div className="product-grid">
                {group.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))}
      </main>

      {showForm && (
        <ProductFormDialog
          categories={categories}
          // Si la categoría escrita ya existe con otra escritura, se guarda la existente.
          resolveCategory={(typed) => canonicalCategory(allGroups, typed)}
          onClose={() => setShowForm(false)}
          onCreated={handleCreated}
        />
      )}
    </>
  )
}
