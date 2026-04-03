import Link from 'next/link'
import { createServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

async function getSesiones() {
  const supabase = createServerClient()

  const { data: sesiones } = await supabase
    .from('sesiones')
    .select('*, temas(nombre, asignaturas(nombre, icono, color))')
    .order('fecha', { ascending: false })
    .limit(200)

  return sesiones ?? []
}

function formatFecha(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function PctBadge({ pct }: { pct: number }) {
  const color =
    pct >= 80 ? 'bg-green-100 text-green-700' :
    pct >= 50 ? 'bg-amber-100 text-amber-700' :
                'bg-red-100 text-red-600'
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${color}`}>
      {pct}%
    </span>
  )
}

export default async function ProgresoPage() {
  const sesiones = await getSesiones()

  // Agrupar por tema para el resumen
  const resumenPorTema = sesiones.reduce<Record<string, {
    temaName: string
    asigName: string
    asigIcono: string
    color: string
    totalSesiones: number
    ultimaFecha: string
    ultimoPct: number
  }>>((acc, s) => {
    const tema = s.temas as any
    if (!tema) return acc
    const temaId = (s as any).tema_id
    const pct = Math.round((s.aciertos / s.total) * 100)
    if (!acc[temaId]) {
      acc[temaId] = {
        temaName: tema.nombre,
        asigName: tema.asignaturas?.nombre ?? '',
        asigIcono: tema.asignaturas?.icono ?? '📚',
        color: tema.asignaturas?.color ?? '#6366f1',
        totalSesiones: 0,
        ultimaFecha: s.fecha,
        ultimoPct: pct,
      }
    }
    acc[temaId].totalSesiones++
    return acc
  }, {})

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/admin/dashboard" className="text-slate-400 hover:text-slate-600 text-2xl">←</Link>
          <h1 className="text-3xl font-bold text-slate-800">Progreso</h1>
        </div>

        {sesiones.length === 0 && (
          <div className="text-center text-slate-400 py-20">
            <p className="text-lg">Aún no hay sesiones registradas.</p>
            <p className="text-sm mt-2">Las sesiones se guardan automáticamente al terminar cada ronda.</p>
          </div>
        )}

        {/* Resumen por tema */}
        {Object.keys(resumenPorTema).length > 0 && (
          <div className="mb-10">
            <h2 className="text-lg font-semibold text-slate-600 mb-3">Resumen por tema</h2>
            <div className="flex flex-col gap-3">
              {Object.entries(resumenPorTema).map(([temaId, r]) => (
                <div
                  key={temaId}
                  className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4"
                  style={{ borderLeftColor: r.color, borderLeftWidth: '4px' }}
                >
                  <span className="text-2xl">{r.asigIcono}</span>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800">{r.temaName}</p>
                    <p className="text-sm text-slate-400">{r.asigName}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-400">{r.totalSesiones} sesión{r.totalSesiones !== 1 ? 'es' : ''}</p>
                    <PctBadge pct={r.ultimoPct} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Historial completo */}
        {sesiones.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-slate-600 mb-3">Historial completo</h2>
            <div className="flex flex-col gap-2">
              {sesiones.map((s) => {
                const tema = s.temas as any
                const pct = Math.round((s.aciertos / s.total) * 100)
                return (
                  <div key={s.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
                    <span className="text-xl">{tema?.asignaturas?.icono ?? '📚'}</span>
                    <div className="flex-1">
                      <p className="font-medium text-slate-800 text-sm">{tema?.nombre ?? '—'}</p>
                      <p className="text-xs text-slate-400">{formatFecha(s.fecha)}</p>
                    </div>
                    {s.ronda > 1 && (
                      <span className="text-xs bg-amber-100 text-amber-600 px-2 py-0.5 rounded-full font-medium">
                        Repaso {s.ronda}
                      </span>
                    )}
                    <div className="flex items-center gap-3 text-sm">
                      <span className="text-green-600 font-semibold">✓ {s.aciertos}</span>
                      <span className="text-red-400 font-semibold">✗ {s.fallos}</span>
                      <PctBadge pct={pct} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
