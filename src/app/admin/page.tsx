'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLogin() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    })

    if (res.ok) {
      router.push('/admin/dashboard')
    } else {
      setError('Contraseña incorrecta')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-5">

      <div className="w-full max-w-sm">
        {/* Logo mark */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white card-shadow text-3xl mb-4">
            🔒
          </div>
          <h1 className="text-2xl font-black text-ink">Panel Admin</h1>
          <p className="text-muted font-semibold text-sm mt-1">Acceso para padres</p>
        </div>

        <div className="bg-white rounded-3xl card-shadow-lg p-8">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-muted mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-5 py-4 rounded-2xl border-2 border-slate-200 text-lg font-semibold text-ink focus:outline-none focus:border-sage transition-colors bg-slate-50"
                autoFocus
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-rose-50 border border-rose-200">
                <span>😕</span>
                <p className="text-rose-600 font-bold text-sm">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full py-4 rounded-2xl text-white font-extrabold text-lg disabled:opacity-50 transition-all active:scale-95 hover:-translate-y-0.5 mt-1"
              style={{ background: 'linear-gradient(135deg, #5BAD8E, #4A9A7C)' }}
            >
              {loading ? 'Entrando…' : 'Entrar →'}
            </button>
          </form>
        </div>

        <div className="text-center mt-6">
          <a href="/" className="text-sm font-semibold text-muted/60 hover:text-muted transition-colors">
            ← Ver la app del alumno
          </a>
        </div>
      </div>
    </main>
  )
}
