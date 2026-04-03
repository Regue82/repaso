import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

async function getCurso(cursoId: string) {
  const supabase = createServerClient()
  const { data } = await supabase
    .from('cursos')
    .select('*')
    .eq('id', cursoId)
    .single()
  return data
}

async function getAsignaturas(cursoId: string) {
  const supabase = createServerClient()
  const { data: cursoTemas } = await supabase
    .from('curso_tema')
    .select('tema_id')
    .eq('curso_id', cursoId)

  if (!cursoTemas || cursoTemas.length === 0) return []

  const temaIds = cursoTemas.map((ct) => ct.tema_id)

  const { data: temas } = await supabase
    .from('temas')
    .select('asignatura_id')
    .in('id', temaIds)

  if (!temas) return []

  const asignaturaIds = [...new Set(temas.map((t) => t.asignatura_id))]

  const { data: asignaturas } = await supabase
    .from('asignaturas')
    .select('*')
    .in('id', asignaturaIds)
    .order('orden')

  return asignaturas ?? []
}

export default async function CursoPage({
  params,
}: {
  params: Promise<{ cursoId: string }>
}) {
  const { cursoId } = await params
  const [curso, asignaturas] = await Promise.all([
    getCurso(cursoId),
    getAsignaturas(cursoId),
  ])

  if (!curso) notFound()

  return (
    <main className="min-h-screen px-5 py-10">
      <div className="max-w-lg mx-auto">

        {/* Back + title */}
        <div className="flex items-center gap-3 mb-8">
          <Link
            href="/"
            className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white card-shadow text-xl font-bold text-muted hover:text-ink transition-colors"
          >
            ←
          </Link>
          <div>
            <p className="text-xs font-bold text-muted uppercase tracking-widest">Curso</p>
            <h1 className="text-2xl font-extrabold text-ink leading-tight">{curso.nombre}</h1>
          </div>
        </div>

        <p className="text-base font-semibold text-muted mb-5">Elige una asignatura 👇</p>

        <div className="flex flex-col gap-4">
          {asignaturas.map((asignatura) => (
            <Link
              key={asignatura.id}
              href={`/curso/${cursoId}/asignatura/${asignatura.id}`}
              className="group flex items-center gap-5 bg-white rounded-3xl card-shadow p-5 hover:-translate-y-0.5 hover:card-shadow-lg transition-all duration-200 active:scale-95"
              style={{ borderLeft: `5px solid ${asignatura.color}` }}
            >
              <span
                className="flex items-center justify-center w-14 h-14 rounded-2xl text-3xl flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                style={{ backgroundColor: `${asignatura.color}20` }}
              >
                {asignatura.icono}
              </span>
              <span className="text-xl font-extrabold text-ink flex-1">{asignatura.nombre}</span>
              <span className="text-muted/50 text-2xl font-light group-hover:translate-x-1 transition-transform duration-200">→</span>
            </Link>
          ))}
        </div>

        {asignaturas.length === 0 && (
          <div className="text-center bg-white rounded-3xl card-shadow p-10 mt-4">
            <p className="text-2xl mb-2">🌱</p>
            <p className="font-bold text-ink">Aún no hay asignaturas</p>
            <p className="text-muted text-sm mt-1">Añade temas desde el panel admin</p>
          </div>
        )}
      </div>
    </main>
  )
}
