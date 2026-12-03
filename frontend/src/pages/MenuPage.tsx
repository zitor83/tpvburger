import { useAuth } from '../auth/useAuth'
import { Logo } from '../components/Logo'

/** Página provisional de la carta: de momento solo saluda y permite cerrar sesión. */
export function MenuPage() {
  const { username, role, logout } = useAuth()

  return (
    <>
      <header className="topbar">
        <Logo />
        <button type="button" className="btn btn-secondary" onClick={logout}>
          Cerrar sesión
        </button>
      </header>
      <main className="content">
        <div className="card">
          <h1>
            Hola, {username} ({role})
          </h1>
          <p className="subtitle">La carta estará disponible próximamente.</p>
        </div>
      </main>
    </>
  )
}
