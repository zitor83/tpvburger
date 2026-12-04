import { describe, expect, it } from 'vitest'
import { formatPrice, normalizeText } from './text'

describe('normalizeText', () => {
  it('quita los acentos', () => {
    expect(normalizeText('Clásica')).toBe('clasica')
    expect(normalizeText('Camión')).toBe('camion')
  })

  it('convierte las mayúsculas en minúsculas', () => {
    expect(normalizeText('CHEESEBURGER')).toBe('cheeseburger')
  })

  it('trata la eñe como una n (sin tilde)', () => {
    expect(normalizeText('Ñandú')).toBe('nandu')
  })

  it('deja igual un texto ya normalizado y una cadena vacía', () => {
    expect(normalizeText('bacon bbq')).toBe('bacon bbq')
    expect(normalizeText('')).toBe('')
  })

  it('hace que textos distintos solo por mayúsculas o acentos sean iguales', () => {
    expect(normalizeText('Bebidas')).toBe(normalizeText('BEBÍDAS'))
  })
})

describe('formatPrice', () => {
  it('formatea en euros con el formato español', () => {
    // El separador antes de "€" es un espacio no separable; se unifica para comparar.
    expect(formatPrice(8.5).replace(/\s/g, ' ')).toBe('8,50 €')
  })
})
