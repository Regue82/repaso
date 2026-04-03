import Link from 'next/link'
import { createServerClient } from '@/lib/supabase-server'
import CursosManager from './CursosManager'

export const dynamic = 'force-dynamic'

async function getCursos() {
  const supabase = createServerClient()
  const { data } = await supabase.from('cursos').select('*').order('orden')
  return data ?? []
}

export default async function CursosPage() {
  const cursos = await getCursos()
  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin/dashboard" className="text-slate-400 hover:text-slate-600 text-2xl">←</Link>
          <h1 className="text-3xl font-bold text-slate-800">Cursos</h1>
        </div>
        <CursosManager cursos={cursos} />
      </div>
    </main>
  )
}
