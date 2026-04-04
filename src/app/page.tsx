import Link from 'next/link'
import { createServerClient } from '@/lib/supabase-server'
import type { Curso } from '@/lib/database.types'

export const dynamic = 'force-dynamic'

async function getCursos(): Promise<Curso[]> {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('cursos')
    .select('*')
    .order('orden')
  return data ?? []
}

const COURSE_COLORS = [
  { bg: '#FFF0E6', border: '#F4C09A', text: '#C05A1A', emoji: '🌅' },
  { bg: '#E6F5EF', border: '#8FD4B0', text: '#1A7A50', emoji: '🌿' },
  { bg: '#E6F2FA', border: '#8FC4E0', text: '#1A5A8A', emoji: '☁️' },
  { bg: '#EDE9F8', border: '#B5A8E0', text: '#4A2A8A', emoji: '🌸' },
  { bg: '#FEF9E6', border: '#F0D070', text: '#7A5A0A', emoji: '⭐' },
  { bg: '#FEEAED', border: '#F0A0B0', text: '#8A1A30', emoji: '🌺' },
]

export default async function Home() {
  const cursos = await getCursos()

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-5 py-12">

      {/* Decorative floaters */}
      <span className="fixed top-12 left-10 text-4xl float opacity-40 pointer-events-none select-none">✦</span>
      <span className="fixed top-24 right-14 text-3xl float-slow opacity-30 pointer-events-none select-none">✧</span>
      <span className="fixed bottom-20 left-16 text-3xl float-delay opacity-30 pointer-events-none select-none">✦</span>
      <span className="fixed bottom-16 right-10 text-4xl float opacity-25 pointer-events-none select-none">✧</span>

      <div className="w-full max-w-lg">

        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white card-shadow mb-5 text-5xl float">
            📚
          </div>
          <h1 className="text-5xl font-black text-ink mb-2 tracking-tight">¡Bienvenido!</h1>
          <p className="text-xl font-semibold text-muted">Seleccina tu curso</p>
        </div>

        {/* Course grid */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {cursos.map((curso, i) => {
            const palette = COURSE_COLORS[i % COURSE_COLORS.length]
            return (
              <Link
                key={curso.id}
                href={`/curso/${curso.id}`}
                className="group flex flex-col items-center justify-center rounded-3xl p-6 text-center transition-all duration-200 hover:-translate-y-1 active:scale-95 min-h-[110px]"
                style={{
                  backgroundColor: palette.bg,
                  border: `2px solid ${palette.border}`,
                }}
              >
                <span className="text-2xl mb-1 group-hover:scale-110 transition-transform duration-200">
                  {palette.emoji}
                </span>
                <span
                  className="text-lg font-extrabold leading-tight"
                  style={{ color: palette.text }}
                >
                  {curso.nombre}
                </span>
              </Link>
            )
          })}
        </div>

        {cursos.length === 0 && (
          <div className="text-center mt-10 bg-white rounded-3xl card-shadow p-8">
            <p className="text-xl font-bold text-ink mb-1">Aún no hay cursos</p>
            <p className="text-muted mb-4">Configura el contenido desde el panel admin</p>
            <Link
              href="/admin"
              className="inline-block px-5 py-3 rounded-2xl font-bold text-white transition-opacity hover:opacity-90"
              style={{ background: 'linear-gradient(135deg, #5BAD8E, #4A9A7C)' }}
            >
              Ir al admin
            </Link>
          </div>
        )}

        <div className="text-center mt-10">
          <Link
            href="/admin"
            className="text-sm font-semibold text-muted/60 hover:text-muted transition-colors"
          >
            Panel de administración
          </Link>
        </div>
      </div>
    </main>
  )
}
