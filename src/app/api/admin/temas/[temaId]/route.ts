import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@/lib/supabase-server'

function isAdmin(request: NextRequest) {
  return request.cookies.get('admin-token')?.value === 'authenticated'
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ temaId: string }> }
) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { temaId } = await params
  const body = await request.json()
  const supabase = createServerClient()

  await supabase.from('temas').update(body).eq('id', temaId)

  return NextResponse.json({ ok: true })
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ temaId: string }> }
) {
  if (!isAdmin(request)) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { temaId } = await params
  const supabase = createServerClient()

  await supabase.from('temas').delete().eq('id', temaId)

  return NextResponse.json({ ok: true })
}
