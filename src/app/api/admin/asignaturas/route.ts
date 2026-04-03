import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

function isAdmin(r: NextRequest) {
  return r.cookies.get('admin-token')?.value === 'authenticated'
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { nombre, icono, color, orden } = await request.json()
  const supabase = createServerClient()
  const { error } = await supabase.from('asignaturas').insert({ nombre, icono, color, orden })
  if (error) return NextResponse.json({ error }, { status: 500 })
  return NextResponse.json({ ok: true })
}
