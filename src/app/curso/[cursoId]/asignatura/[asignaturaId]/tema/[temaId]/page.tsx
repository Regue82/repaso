import { notFound } from 'next/navigation'
import { createServerClient } from '@/lib/supabase-server'
import FlashCardSession from '@/components/FlashCardSession'
import MultipleChoiceSession from '@/components/MultipleChoiceSession'
import WritingSession from '@/components/WritingSession'

export const dynamic = 'force-dynamic'

async function getData(cursoId: string, asignaturaId: string, temaId: string) {
  const supabase = createServerClient()

  const [{ data: tema }, { data: asignatura }, { data: tarjetas }] = await Promise.all([
    supabase.from('temas').select('*').eq('id', temaId).single(),
    supabase.from('asignaturas').select('*').eq('id', asignaturaId).single(),
    supabase.from('tarjetas').select('*').eq('tema_id', temaId).order('orden'),
  ])

  if (!tema || !asignatura) return null

  return { tema, asignatura, tarjetas: tarjetas ?? [] }
}

export default async function TemaPage({
  params,
}: {
  params: Promise<{ cursoId: string; asignaturaId: string; temaId: string }>
}) {
  const { cursoId, asignaturaId, temaId } = await params
  const data = await getData(cursoId, asignaturaId, temaId)

  if (!data) notFound()

  const { tema, asignatura, tarjetas } = data
  const backHref = `/curso/${cursoId}/asignatura/${asignaturaId}`

  const sessionProps = {
    tarjetas,
    temaId: tema.id,
    temaName: tema.nombre,
    backHref,
    color: asignatura.color,
  }

  if (tema.tipo === 'multiple_choice') return <MultipleChoiceSession {...sessionProps} />
  if (tema.tipo === 'escritura') return <WritingSession {...sessionProps} />
  return <FlashCardSession {...sessionProps} />
}
