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
  // Obtener asignaturas que tengan temas asociados a este curso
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
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link
            href="/"
            className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
          >
            ←
          </Link>
          <h1 className="text-3xl font-bold text-slate-800">{curso.nombre}</h1>
        </div>

        <p className="text-slate-500 mb-6 text-lg">Elige una asignatura:</p>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {asignaturas.map((asignatura) => (
            <Link
              key={asignatura.id}
              href={`/curso/${cursoId}/asignatura/${asignatura.id}`}
              className="flex items-center gap-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 hover:shadow-md hover:border-opacity-60 hover:-translate-y-0.5 transition-all active:scale-95"
              style={{ borderLeftColor: asignatura.color, borderLeftWidth: '4px' }}
            >
              <span className="text-4xl">{asignatura.icono}</span>
              <span className="text-xl font-semibold text-slate-700">{asignatura.nombre}</span>
            </Link>
          ))}
        </div>

        {asignaturas.length === 0 && (
          <div className="text-center text-slate-400 mt-10">
            <p>No hay temas asignados a este curso todavía.</p>
          </div>
        )}
      </div>
    </main>
  )
}
