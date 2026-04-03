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
    { label: 'Cursos', count: stats.nCursos, href: '/admin/dashboard/cursos', emoji: '🏫' },
    { label: 'Asignaturas', count: stats.nAsignaturas, href: '/admin/dashboard/asignaturas', emoji: '📚' },
    { label: 'Temas', count: stats.nTemas, href: '/admin/dashboard/temas', emoji: '📝' },
    { label: 'Tarjetas', count: stats.nTarjetas, href: '/admin/dashboard/tarjetas', emoji: '🃏' },
  ]

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Panel Admin</h1>
          <form action="/api/admin/logout" method="POST">
            <button className="text-sm text-slate-400 hover:text-slate-600 underline">
              Cerrar sesión
            </button>
          </form>
        </div>

        {/* Acceso rápido a Progreso */}
        <Link
          href="/admin/dashboard/progreso"
          className="flex items-center gap-4 bg-indigo-50 border border-indigo-200 rounded-2xl p-5 mb-6 hover:bg-indigo-100 transition-colors"
        >
          <span className="text-4xl">📊</span>
          <div>
            <p className="font-bold text-indigo-800 text-lg">Progreso del alumno</p>
            <p className="text-indigo-500 text-sm">{stats.nSesiones ?? 0} sesión{stats.nSesiones !== 1 ? 'es' : ''} registrada{stats.nSesiones !== 1 ? 's' : ''}</p>
          </div>
          <span className="ml-auto text-indigo-300 text-2xl">→</span>
        </Link>

        <div className="grid grid-cols-2 gap-4 mb-8">
          {sections.map((s) => (
            <Link
              key={s.href}
              href={s.href}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-md hover:-translate-y-0.5 transition-all"
            >
              <div className="text-3xl mb-2">{s.emoji}</div>
              <p className="text-2xl font-bold text-slate-800">{s.count ?? 0}</p>
              <p className="text-slate-500">{s.label}</p>
            </Link>
          ))}
        </div>

        <Link
          href="/"
          className="text-sm text-slate-400 hover:text-slate-600 underline"
        >
          ← Ver la app como alumno
        </Link>
      </div>
    </main>
  )
}
