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
    <main className="min-h-screen px-5 py-10">
      <div className="max-w-lg mx-auto">

        {/* Breadcrumb back */}
        <div className="flex items-center gap-2 mb-6">
          <Link
            href={`/curso/${cursoId}`}
            className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white card-shadow text-xl font-bold text-muted hover:text-ink transition-colors"
          >
            ←
          </Link>
          <span className="text-sm font-semibold text-muted">{curso.nombre}</span>
        </div>

        {/* Subject header */}
        <div
          className="rounded-3xl p-6 mb-6 flex items-center gap-4"
          style={{
            background: `linear-gradient(135deg, ${asignatura.color}18, ${asignatura.color}30)`,
            border: `1.5px solid ${asignatura.color}40`,
          }}
        >
          <span className="text-5xl">{asignatura.icono}</span>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest" style={{ color: asignatura.color }}>Asignatura</p>
            <h1 className="text-2xl font-black text-ink">{asignatura.nombre}</h1>
          </div>
        </div>

        <p className="text-base font-semibold text-muted mb-4">Elige un tema:</p>

        <div className="flex flex-col gap-3">
          {temas.map((tema, index) => (
            <Link
              key={tema.id}
              href={`/curso/${cursoId}/asignatura/${asignaturaId}/tema/${tema.id}`}
              className="group flex items-center gap-4 bg-white rounded-3xl card-shadow p-5 hover:-translate-y-0.5 transition-all duration-200 active:scale-95"
            >
              <span
                className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-black text-base flex-shrink-0"
                style={{ background: `linear-gradient(135deg, ${asignatura.color}, ${asignatura.color}CC)` }}
              >
                {index + 1}
              </span>
              <div className="flex-1">
                <p className="text-base font-extrabold text-ink leading-snug">{tema.nombre}</p>
                {tema.descripcion && (
                  <p className="text-sm font-medium text-muted mt-0.5">{tema.descripcion}</p>
                )}
              </div>
              {tema.tipo === 'multiple_choice' && (
                <span
                  className="text-xs font-bold px-2 py-1 rounded-full flex-shrink-0"
                  style={{ backgroundColor: `${asignatura.color}18`, color: asignatura.color }}
                >
                  A·B·C
                </span>
              )}
              <span className="text-muted/40 text-xl group-hover:translate-x-1 transition-transform duration-200">→</span>
            </Link>
          ))}
        </div>

        {temas.length === 0 && (
          <div className="text-center bg-white rounded-3xl card-shadow p-10 mt-4">
            <p className="text-2xl mb-2">📭</p>
            <p className="font-bold text-ink">Sin temas todavía</p>
            <p className="text-muted text-sm mt-1">Añade temas desde el panel admin</p>
          </div>
        )}
      </div>
    </main>
  )
}
