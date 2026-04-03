import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'
import { cookies } from 'next/headers'

function isAdmin(request: NextRequest) {
  return request.cookies.get('admin-token')?.value === 'authenticated'
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { nombre, descripcion, asignatura_id, tipo = 'flashcard', cursoIds } = await request.json()
  const supabase = createServerClient()

  const { data: tema, error } = await supabase
    .from('temas')
    .insert({ nombre, descripcion: descripcion || null, asignatura_id, tipo, orden: 0 })
    .select()
    .single()

  if (error || !tema) return NextResponse.json({ error }, { status: 500 })

  // Asociar a cursos
  if (cursoIds?.length) {
    await supabase.from('curso_tema').insert(
      cursoIds.map((curso_id: string) => ({ curso_id, tema_id: tema.id }))
    )
  }

  return NextResponse.json({ ok: true, tema })
}
