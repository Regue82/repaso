import Link from 'next/link'
import { createServerClient } from '@/lib/supabase-server'
import TemasManager from './TemasManager'

export const dynamic = 'force-dynamic'

async function getData() {
  const supabase = createServerClient()
  const [{ data: temas }, { data: asignaturas }, { data: cursos }, { data: cursoTemas }] =
    await Promise.all([
      supabase.from('temas').select('*').order('orden'),
      supabase.from('asignaturas').select('*').order('orden'),
      supabase.from('cursos').select('*').order('orden'),
      supabase.from('curso_tema').select('*'),
    ])
  return {
    temas: temas ?? [],
    asignaturas: asignaturas ?? [],
    cursos: cursos ?? [],
    cursoTemas: cursoTemas ?? [],
  }
}

export default async function TemasPage() {
  const data = await getData()

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin/dashboard" className="text-slate-400 hover:text-slate-600 text-2xl">
            ←
          </Link>
          <h1 className="text-3xl font-bold text-slate-800">Temas</h1>
        </div>
        <TemasManager {...data} />
      </div>
    </main>
  )
}
