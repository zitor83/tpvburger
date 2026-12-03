import { useState } from 'react'
import type { Product } from '../api/products'
import { formatPrice } from '../utils/text'

/** Tarjeta de un producto de la carta. */
export function ProductCard({ product }: { product: Product }) {
  // Si la imagen no carga (URL rota o archivo inexistente) se muestra un respaldo
  // dibujado con CSS y un emoji, para no depender de ningún archivo externo.
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <article className={product.available ? 'product-card' : 'product-card unavailable'}>
      {imageFailed || !product.imageUrl ? (
        <div className="product-image product-fallback" role="img" aria-label={product.name}>
          🍔
        </div>
      ) : (
        <img
          className="product-image"
          src={product.imageUrl}
          alt={product.name}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      )}
      <div className="product-body">
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <div className="product-footer">
          <span className="price">{formatPrice(product.price)}</span>
          {!product.available && <span className="tag">No disponible</span>}
        </div>
      </div>
    </article>
  )
}
