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
  const { bg, text } =
    pct >= 80 ? { bg: '#E6F5EF', text: '#1A7A50' } :
    pct >= 50 ? { bg: '#FEF9E6', text: '#7A5A0A' } :
                { bg: '#FEF1F0', text: '#C04040' }
  return (
    <span
      className="inline-block px-2.5 py-0.5 rounded-full text-xs font-black"
      style={{ backgroundColor: bg, color: text }}
    >
      {pct}%
    </span>
  )
}

export default async function ProgresoPage() {
  const sesiones = await getSesiones()

  const resumenPorTema = sesiones.reduce<Record<string, {
    temaName: string; asigName: string; asigIcono: string; color: string;
    totalSesiones: number; ultimaFecha: string; ultimoPct: number;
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
        color: tema.asignaturas?.color ?? '#5BAD8E',
        totalSesiones: 0,
        ultimaFecha: s.fecha,
        ultimoPct: pct,
      }
    }
    acc[temaId].totalSesiones++
    return acc
  }, {})

  return (
    <main className="min-h-screen px-5 py-10">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Link
            href="/admin/dashboard"
            className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white card-shadow text-xl font-bold text-muted hover:text-ink transition-colors"
          >
            ←
          </Link>
          <div>
            <p className="text-xs font-black uppercase tracking-widest text-muted">Admin</p>
            <h1 className="text-2xl font-black text-ink">Progreso del alumno</h1>
          </div>
        </div>

        {sesiones.length === 0 && (
          <div className="text-center bg-white rounded-3xl card-shadow py-16 px-8">
            <p className="text-5xl mb-4">🌱</p>
            <p className="text-xl font-black text-ink mb-1">Aún sin sesiones</p>
            <p className="text-muted font-semibold text-sm">Las sesiones se guardan automáticamente al terminar cada ronda</p>
          </div>
        )}

        {/* Summary by topic */}
        {Object.keys(resumenPorTema).length > 0 && (
          <section className="mb-8">
            <h2 className="text-xs font-black uppercase tracking-widest text-muted mb-4">Resumen por tema</h2>
            <div className="flex flex-col gap-3">
              {Object.entries(resumenPorTema).map(([temaId, r]) => (
                <div
                  key={temaId}
                  className="bg-white rounded-3xl card-shadow p-5 flex items-center gap-4"
                  style={{ borderLeft: `4px solid ${r.color}` }}
                >
                  <span
                    className="flex items-center justify-center w-12 h-12 rounded-2xl text-2xl flex-shrink-0"
                    style={{ backgroundColor: `${r.color}18` }}
                  >
                    {r.asigIcono}
                  </span>
                  <div className="flex-1">
                    <p className="font-extrabold text-ink leading-snug">{r.temaName}</p>
                    <p className="text-sm font-semibold text-muted">{r.asigName} · {r.totalSesiones} sesión{r.totalSesiones !== 1 ? 'es' : ''}</p>
                  </div>
                  <PctBadge pct={r.ultimoPct} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Full history */}
        {sesiones.length > 0 && (
          <section>
            <h2 className="text-xs font-black uppercase tracking-widest text-muted mb-4">Historial completo</h2>
            <div className="flex flex-col gap-2">
              {sesiones.map((s) => {
                const tema = s.temas as any
                const pct = Math.round((s.aciertos / s.total) * 100)
                const temaColor = tema?.asignaturas?.color ?? '#5BAD8E'
                return (
                  <div key={s.id} className="bg-white rounded-2xl card-shadow px-5 py-4 flex items-center gap-4">
                    <span
                      className="flex items-center justify-center w-10 h-10 rounded-xl text-xl flex-shrink-0"
                      style={{ backgroundColor: `${temaColor}18` }}
                    >
                      {tema?.asignaturas?.icono ?? '📚'}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-ink text-sm truncate">{tema?.nombre ?? '—'}</p>
                      <p className="text-xs font-semibold text-muted">{formatFecha(s.fecha)}</p>
                    </div>
                    {s.ronda > 1 && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-600 flex-shrink-0">
                        Repaso {s.ronda}
                      </span>
                    )}
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-sm font-black text-emerald-500">✓ {s.aciertos}</span>
                      <span className="text-sm font-black text-rose-400">✗ {s.fallos}</span>
                      <PctBadge pct={pct} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
