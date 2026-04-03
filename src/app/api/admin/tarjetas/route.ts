import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

function isAdmin(request: NextRequest) {
  return request.cookies.get('admin-token')?.value === 'authenticated'
}

export async function POST(request: NextRequest) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { tema_id, tarjetas } = await request.json()
  const supabase = createServerClient()

  const rows = tarjetas.map((t: { frente: string; reverso: string }, i: number) => ({
    tema_id,
    frente: t.frente,
    reverso: t.reverso,
    orden: i,
  }))

  const { error } = await supabase.from('tarjetas').insert(rows)

  if (error) return NextResponse.json({ error }, { status: 500 })

  return NextResponse.json({ ok: true })
}
