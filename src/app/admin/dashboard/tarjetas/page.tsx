import Link from 'next/link'
import { createServerClient } from '@/lib/supabase-server'
import TarjetasManager from './TarjetasManager'

export const dynamic = 'force-dynamic'

async function getData(temaId?: string) {
  const supabase = createServerClient()
  const [{ data: temas }, { data: tarjetas }] = await Promise.all([
    supabase.from('temas').select('*, asignaturas(nombre, icono)').order('orden'),
    temaId
      ? supabase.from('tarjetas').select('*').eq('tema_id', temaId).order('orden')
      : supabase.from('tarjetas').select('*').order('orden'),
  ])
  return { temas: temas ?? [], tarjetas: tarjetas ?? [] }
}

export default async function TarjetasPage({
  searchParams,
}: {
  searchParams: Promise<{ temaId?: string }>
}) {
  const { temaId } = await searchParams
  const { temas, tarjetas } = await getData(temaId)

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin/dashboard/temas" className="text-slate-400 hover:text-slate-600 text-2xl">
            ←
          </Link>
          <h1 className="text-3xl font-bold text-slate-800">Tarjetas</h1>
        </div>
        <TarjetasManager temas={temas as any} tarjetas={tarjetas} selectedTemaId={temaId} />
      </div>
    </main>
  )
}
