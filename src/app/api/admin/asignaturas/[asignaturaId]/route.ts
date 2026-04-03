import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

function isAdmin(r: NextRequest) {
  return r.cookies.get('admin-token')?.value === 'authenticated'
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ asignaturaId: string }> }
) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { asignaturaId } = await params
  const supabase = createServerClient()
  await supabase.from('asignaturas').delete().eq('id', asignaturaId)
  return NextResponse.json({ ok: true })
}
