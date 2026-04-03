import Link from 'next/link'
import { createServerClient } from '@/lib/supabase-server'
import AsignaturasManager from './AsignaturasManager'

export const dynamic = 'force-dynamic'

async function getAsignaturas() {
  const supabase = createServerClient()
  const { data } = await supabase.from('asignaturas').select('*').order('orden')
  return data ?? []
}

export default async function AsignaturasPage() {
  const asignaturas = await getAsignaturas()
  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin/dashboard" className="text-slate-400 hover:text-slate-600 text-2xl">←</Link>
          <h1 className="text-3xl font-bold text-slate-800">Asignaturas</h1>
        </div>
        <AsignaturasManager asignaturas={asignaturas} />
      </div>
    </main>
  )
}
