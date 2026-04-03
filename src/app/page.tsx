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

export default async function Home() {
  const cursos = await getCursos()

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <div className="text-6xl mb-4">📚</div>
          <h1 className="text-4xl font-bold text-slate-800 mb-2">¡Hola!</h1>
          <p className="text-xl text-slate-500">¿En qué curso estás?</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {cursos.map((curso) => (
            <Link
              key={curso.id}
              href={`/curso/${curso.id}`}
              className="flex flex-col items-center justify-center bg-white rounded-2xl shadow-sm border border-slate-200 p-6 text-center hover:shadow-md hover:border-indigo-300 hover:-translate-y-0.5 transition-all active:scale-95 min-h-[100px]"
            >
              <span className="text-2xl font-bold text-indigo-600">{curso.nombre}</span>
            </Link>
          ))}
        </div>

        {cursos.length === 0 && (
          <div className="text-center text-slate-400 mt-8">
            <p>Aún no hay cursos configurados.</p>
            <Link href="/admin" className="text-indigo-500 underline mt-2 inline-block">
              Ir al panel admin
            </Link>
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            href="/admin"
            className="text-sm text-slate-300 hover:text-slate-500 transition-colors"
          >
            Panel de administración
          </Link>
        </div>
      </div>
    </main>
  )
}
