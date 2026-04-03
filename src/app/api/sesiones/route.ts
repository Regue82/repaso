import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

export async function POST(request: NextRequest) {
  const { tema_id, total, aciertos, fallos, ronda } = await request.json()

  if (!tema_id || total == null || aciertos == null || fallos == null) {
    return NextResponse.json({ error: 'Datos incompletos' }, { status: 400 })
  }

  const supabase = createServerClient()
  const { error } = await supabase
    .from('sesiones')
    .insert({ tema_id, total, aciertos, fallos, ronda })

  if (error) return NextResponse.json({ error }, { status: 500 })

  return NextResponse.json({ ok: true })
}
