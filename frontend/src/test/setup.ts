// Arranque común de las pruebas.
import '@testing-library/jest-dom/vitest' // añade matchers como toBeInTheDocument()
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// Sin globales de Vitest, Testing Library no limpia el DOM sola entre pruebas.
afterEach(() => {
  cleanup()
})
