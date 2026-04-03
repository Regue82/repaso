import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

function isAdmin(request: NextRequest) {
  return request.cookies.get('admin-token')?.value === 'authenticated'
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ tarjetaId: string }> }
) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { tarjetaId } = await params
  const supabase = createServerClient()

  await supabase.from('tarjetas').delete().eq('id', tarjetaId)

  return NextResponse.json({ ok: true })
}
