import Link from 'next/link'
import { notFound } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

async function getData(cursoId: string, asignaturaId: string) {
  const supabase = createServerClient()

  const [{ data: curso }, { data: asignatura }] = await Promise.all([
    supabase.from('cursos').select('*').eq('id', cursoId).single(),
    supabase.from('asignaturas').select('*').eq('id', asignaturaId).single(),
  ])

  if (!curso || !asignatura) return null

  // Temas de esta asignatura que están asignados a este curso
  const { data: cursoTemas } = await supabase
    .from('curso_tema')
    .select('tema_id')
    .eq('curso_id', cursoId)

  const temaIds = (cursoTemas ?? []).map((ct) => ct.tema_id)

  const { data: temas } = temaIds.length
    ? await supabase
        .from('temas')
        .select('*')
        .eq('asignatura_id', asignaturaId)
        .in('id', temaIds)
        .order('orden')
    : { data: [] }

  return { curso, asignatura, temas: temas ?? [] }
}

export default async function AsignaturaPage({
  params,
}: {
  params: Promise<{ cursoId: string; asignaturaId: string }>
}) {
  const { cursoId, asignaturaId } = await params
  const data = await getData(cursoId, asignaturaId)

  if (!data) notFound()

  const { curso, asignatura, temas } = data

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Link
            href={`/curso/${cursoId}`}
            className="text-slate-400 hover:text-slate-600 text-2xl leading-none"
          >
            ←
          </Link>
          <span className="text-slate-400 text-sm">{curso.nombre}</span>
        </div>

        <div className="flex items-center gap-3 mb-8">
          <span className="text-4xl">{asignatura.icono}</span>
          <h1 className="text-3xl font-bold text-slate-800">{asignatura.nombre}</h1>
        </div>

        <p className="text-slate-500 mb-6 text-lg">Elige un tema:</p>

        <div className="flex flex-col gap-3">
          {temas.map((tema, index) => (
            <Link
              key={tema.id}
              href={`/curso/${cursoId}/asignatura/${asignaturaId}/tema/${tema.id}`}
              className="flex items-center gap-4 bg-white rounded-2xl shadow-sm border border-slate-200 p-5 hover:shadow-md hover:-translate-y-0.5 transition-all active:scale-95"
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                style={{ backgroundColor: asignatura.color }}
              >
                {index + 1}
              </span>
              <div>
                <p className="text-lg font-semibold text-slate-700">{tema.nombre}</p>
                {tema.descripcion && (
                  <p className="text-sm text-slate-400">{tema.descripcion}</p>
                )}
              </div>
              <span className="ml-auto text-slate-300 text-xl">→</span>
            </Link>
          ))}
        </div>

        {temas.length === 0 && (
          <div className="text-center text-slate-400 mt-10">
            <p>No hay temas disponibles en esta asignatura para este curso.</p>
          </div>
        )}
      </div>
    </main>
  )
}
