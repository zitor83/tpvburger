import { useEffect, useRef, useState, type FormEvent } from 'react'
import { createProduct } from '../api/products'
import { ApiError } from '../api/client'

interface Props {
  /** Categorías existentes, para sugerirlas y evitar duplicados por erratas. */
  categories: string[]
  /** Convierte la categoría escrita en la que se guarda (la existente si coincide con alguna). */
  resolveCategory: (typed: string) => string
  onClose: () => void
  /** Se llama tras crear el producto, para que la carta se recargue. */
  onCreated: () => void
}

interface FormValues {
  name: string
  description: string
  price: string
  category: string
  imageUrl: string
  available: boolean
}

type FormErrors = Partial<Record<Exclude<keyof FormValues, 'available'>, string>>

// Número positivo con como máximo dos decimales (la columna de la BD es NUMERIC(19,2)).
const PRICE_PATTERN = /^\d+(\.\d{1,2})?$/

/** Validación en el cliente; el backend vuelve a validar, esto solo da respuesta inmediata. */
function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (!values.name.trim()) errors.name = 'El nombre es obligatorio'
  if (!values.description.trim()) errors.description = 'La descripción es obligatoria'
  if (!values.category.trim()) errors.category = 'La categoría es obligatoria'
  if (!values.imageUrl.trim()) errors.imageUrl = 'La URL de la imagen es obligatoria'

  const price = values.price.trim()
  if (!price) {
    errors.price = 'El precio es obligatorio'
  } else if (!PRICE_PATTERN.test(price)) {
    errors.price = 'Introduce un número válido con un máximo de dos decimales'
  } else if (Number(price) <= 0) {
    errors.price = 'El precio debe ser mayor que 0'
  }
  return errors
}

/** Diálogo modal (elemento <dialog> nativo) con el formulario de alta de producto. */
export function ProductFormDialog({ categories, resolveCategory, onClose, onCreated }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [values, setValues] = useState<FormValues>({
    name: '',
    description: '',
    price: '',
    category: '',
    imageUrl: '',
    available: true,
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Abre el diálogo como modal al montarse. La comprobación de "open" evita un error
  // cuando StrictMode ejecuta el efecto dos veces en desarrollo.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  function setField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      await createProduct({
        name: values.name.trim(),
        description: values.description.trim(),
        price: Number(values.price),
        category: resolveCategory(values.category),
        imageUrl: values.imageUrl.trim(),
        available: values.available,
      })
      onCreated()
    } catch (err) {
      // Se muestra el mensaje que devuelve el backend (validación, permisos, red...).
      setSubmitError(err instanceof ApiError ? err.message : 'Ha ocurrido un error inesperado')
      setSubmitting(false)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="dialog"
      aria-labelledby="product-dialog-title"
      onClose={onClose} // se dispara también al pulsar Esc
      onClick={(e) => {
        // Un clic sobre el fondo (no sobre el contenido) cierra el diálogo.
        if (e.target === e.currentTarget) onClose()
      }}
    >
      {/* noValidate: la validación la hacemos nosotros para mostrar mensajes propios */}
      <form className="dialog-body" onSubmit={handleSubmit} noValidate>
        <h2 id="product-dialog-title">Nuevo producto</h2>

        <label htmlFor="p-name">Nombre</label>
        <input
          id="p-name"
          type="text"
          maxLength={255}
          value={values.name}
          onChange={(e) => setField('name', e.target.value)}
        />
        {errors.name && <p className="field-error">{errors.name}</p>}

        <label htmlFor="p-description">Descripción</label>
        <textarea
          id="p-description"
          rows={3}
          maxLength={500}
          value={values.description}
          onChange={(e) => setField('description', e.target.value)}
        />
        {errors.description && <p className="field-error">{errors.description}</p>}

        <label htmlFor="p-price">Precio (€)</label>
        <input
          id="p-price"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          value={values.price}
          onChange={(e) => setField('price', e.target.value)}
        />
        {errors.price && <p className="field-error">{errors.price}</p>}

        <label htmlFor="p-category">Categoría</label>
        <input
          id="p-category"
          type="text"
          list="category-options"
          maxLength={255}
          value={values.category}
          onChange={(e) => setField('category', e.target.value)}
        />
        <datalist id="category-options">
          {categories.map((category) => (
            <option key={category} value={category} />
          ))}
        </datalist>
        {errors.category && <p className="field-error">{errors.category}</p>}

        <label htmlFor="p-image">URL de la imagen</label>
        <input
          id="p-image"
          type="text"
          maxLength={500}
          value={values.imageUrl}
          onChange={(e) => setField('imageUrl', e.target.value)}
        />
        {errors.imageUrl && <p className="field-error">{errors.imageUrl}</p>}

        <div className="checkbox-row">
          <input
            id="p-available"
            type="checkbox"
            checked={values.available}
            onChange={(e) => setField('available', e.target.checked)}
          />
          <label htmlFor="p-available">Disponible</label>
        </div>

        {submitError && (
          <p className="error" role="alert">
            {submitError}
          </p>
        )}

        <div className="dialog-actions">
          <button type="button" className="btn btn-light" onClick={onClose} disabled={submitting}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary btn-auto" disabled={submitting}>
            {submitting ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
