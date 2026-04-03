import Link from 'next/link'
import { createServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

async function getStats() {
  const supabase = createServerClient()
  const [{ count: nCursos }, { count: nAsignaturas }, { count: nTemas }, { count: nTarjetas }, { count: nSesiones }] =
    await Promise.all([
      supabase.from('cursos').select('*', { count: 'exact', head: true }),
      supabase.from('asignaturas').select('*', { count: 'exact', head: true }),
      supabase.from('temas').select('*', { count: 'exact', head: true }),
      supabase.from('tarjetas').select('*', { count: 'exact', head: true }),
      supabase.from('sesiones').select('*', { count: 'exact', head: true }),
    ])
  return { nCursos, nAsignaturas, nTemas, nTarjetas, nSesiones }
}

export default async function AdminDashboard() {
  const stats = await getStats()

  const sections = [
    { label: 'Cursos', count: stats.nCursos, href: '/admin/dashboard/cursos', emoji: '🏫', color: '#F0956B', bg: '#FEF0E8' },
    { label: 'Asignaturas', count: stats.nAsignaturas, href: '/admin/dashboard/asignaturas', emoji: '📚', color: '#5BA8D0', bg: '#E5F2FA' },
    { label: 'Temas', count: stats.nTemas, href: '/admin/dashboard/temas', emoji: '📝', color: '#8B7EC8', bg: '#EDE9F8' },
    { label: 'Tarjetas', count: stats.nTarjetas, href: '/admin/dashboard/tarjetas', emoji: '🃏', color: '#5BAD8E', bg: '#E6F5EF' },
  ]

  return (
    <main className="min-h-screen px-5 py-10">
      <div className="max-w-lg mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-muted mb-1">Panel</p>
            <h1 className="text-2xl font-black text-ink">Administración</h1>
          </div>
          <form action="/api/admin/logout" method="POST">
            <button className="px-4 py-2 rounded-xl bg-white card-shadow text-sm font-bold text-muted hover:text-rose-500 transition-colors">
              Salir
            </button>
          </form>
        </div>

        {/* Progress highlight */}
        <Link
          href="/admin/dashboard/progreso"
          className="flex items-center gap-4 rounded-3xl p-5 mb-6 hover:-translate-y-0.5 transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg, #5BAD8E18, #5BAD8E30)', border: '1.5px solid #5BAD8E50' }}
        >
          <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-white card-shadow text-3xl flex-shrink-0">
            📊
          </div>
          <div className="flex-1">
            <p className="font-extrabold text-ink">Progreso del alumno</p>
            <p className="text-sm font-semibold" style={{ color: '#5BAD8E' }}>
              {stats.nSesiones ?? 0} sesión{stats.nSesiones !== 1 ? 'es' : ''} registrada{stats.nSesiones !== 1 ? 's' : ''}
            </p>
          </div>
          <span className="text-2xl font-light" style={{ color: '#5BAD8E' }}>→</span>
        </Link>

        {/* Content stats grid */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          {sections.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="rounded-3xl p-5 hover:-translate-y-0.5 transition-all active:scale-95"
              style={{ backgroundColor: s.bg, border: `1.5px solid ${s.color}30` }}
            >
              <div className="text-3xl mb-3">{s.emoji}</div>
              <p className="text-3xl font-black" style={{ color: s.color }}>{s.count ?? 0}</p>
              <p className="text-sm font-bold text-muted mt-0.5">{s.label}</p>
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-muted/60 hover:text-muted transition-colors"
        >
          ← Ver la app como alumno
        </Link>
      </div>
    </main>
  )
}
