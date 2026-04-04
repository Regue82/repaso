'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { Tarjeta } from '@/lib/database.types'

interface Props {
  tarjetas: Tarjeta[]
  temaId: string
  temaName: string
  backHref: string
  color: string
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function FlashCardSession({ tarjetas, temaId, temaName, backHref, color }: Props) {
  const [deck, setDeck] = useState<Tarjeta[]>(() => shuffle(tarjetas))
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [conocidas, setConocidas] = useState(0)
  const [failedCards, setFailedCards] = useState<Tarjeta[]>([])
  const [finished, setFinished] = useState(false)
  const [round, setRound] = useState(1)

  const current = deck[index]
  const total = deck.length
  const progress = index / total

  async function guardarSesion(finalAciertos: number, finalFallos: number, rondaActual: number) {
    await fetch('/api/sesiones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tema_id: temaId, total: deck.length, aciertos: finalAciertos, fallos: finalFallos, ronda: rondaActual }),
    })
  }

  function handleAnswer(sabia: boolean) {
    const newAciertos = sabia ? conocidas + 1 : conocidas
    const newFailed = sabia ? failedCards : [...failedCards, deck[index]]

    if (sabia) setConocidas((n) => n + 1)
    else setFailedCards((prev) => [...prev, deck[index]])

    if (index + 1 >= total) {
      guardarSesion(newAciertos, newFailed.length, round)
      setFinished(true)
    } else {
      setIndex((i) => i + 1)
      setFlipped(false)
    }
  }

  function handleRepasarFallos() {
    setDeck(shuffle(failedCards))
    setIndex(0)
    setFlipped(false)
    setConocidas(0)
    setFailedCards([])
    setFinished(false)
    setRound((r) => r + 1)
  }

  function handleRestartAll() {
    setDeck(shuffle(tarjetas))
    setIndex(0)
    setFlipped(false)
    setConocidas(0)
    setFailedCards([])
    setFinished(false)
    setRound(1)
  }

  if (tarjetas.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5">
        <div className="text-center bg-white rounded-3xl card-shadow p-10">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-xl font-bold text-ink mb-1">Sin tarjetas</p>
          <p className="text-muted mb-5">Este tema aún no tiene contenido</p>
          <Link href={backHref} className="inline-block px-5 py-3 rounded-2xl text-white font-bold" style={{ backgroundColor: color }}>
            Volver
          </Link>
        </div>
      </div>
    )
  }

  /* ── FINISHED SCREEN ─────────────────────────── */
  if (finished) {
    const allCorrect = failedCards.length === 0
    const pct = Math.round((conocidas / total) * 100)
    const emoji = allCorrect ? '🎉' : pct >= 80 ? '🌟' : pct >= 50 ? '👍' : '💪'

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          {/* Result card */}
          <div className="bg-white rounded-3xl card-shadow-lg p-8 text-center mb-4">
            {round > 1 && (
              <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-600 mb-3">
                Repaso {round}
              </span>
            )}
            <div className="text-6xl mb-4 float">{emoji}</div>
            <h2 className="text-2xl font-black text-ink mb-1">
              {allCorrect ? '¡Todo correcto!' : '¡Sesión terminada!'}
            </h2>
            <p className="text-muted font-semibold mb-6">{temaName}</p>

            {/* Stats */}
            <div className="flex justify-center gap-6 mb-6">
              <div className="text-center">
                <p className="text-3xl font-black text-emerald-500">{conocidas}</p>
                <p className="text-xs font-bold text-muted mt-1">Lo sabía</p>
              </div>
              <div className="w-px bg-slate-100" />
              <div className="text-center">
                <p className="text-3xl font-black text-rose-400">{failedCards.length}</p>
                <p className="text-xs font-bold text-muted mt-1">A repasar</p>
              </div>
              <div className="w-px bg-slate-100" />
              <div className="text-center">
                <p className="text-3xl font-black" style={{ color }}>{pct}%</p>
                <p className="text-xs font-bold text-muted mt-1">Nota</p>
              </div>
            </div>

            {/* Progress bar */}
            <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6">
              <div
                className="h-2.5 rounded-full transition-all duration-700"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </div>

            <div className="flex flex-col gap-3">
              {!allCorrect && (
                <button
                  onClick={handleRepasarFallos}
                  className="w-full py-4 rounded-2xl text-white font-extrabold text-lg transition-all hover:opacity-90 active:scale-95"
                  style={{ background: `linear-gradient(135deg, ${color}, ${color}BB)` }}
                >
                  Repasar fallos ({failedCards.length}) →
                </button>
              )}
              <button
                onClick={handleRestartAll}
                className={`w-full py-4 rounded-2xl font-extrabold text-lg active:scale-95 transition-all ${
                  allCorrect ? 'text-white' : 'bg-slate-50 text-muted border border-slate-200'
                }`}
                style={allCorrect ? { background: `linear-gradient(135deg, ${color}, ${color}BB)` } : {}}
              >
                {allCorrect ? 'Repetir sesión completa' : 'Empezar desde el principio'}
              </button>
              <Link
                href={backHref}
                className="w-full py-4 rounded-2xl bg-slate-50 border border-slate-200 text-muted font-bold text-lg text-center active:scale-95 transition-all"
              >
                Volver a temas
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ── STUDY SCREEN ────────────────────────────── */
  return (
    <div className="min-h-screen flex flex-col px-5 py-8">

      {/* Header */}
      <div className="max-w-lg mx-auto w-full">
        <div className="flex items-center justify-between mb-5">
          <Link
            href={backHref}
            className="flex items-center justify-center w-11 h-11 rounded-2xl bg-white card-shadow text-xl font-bold text-muted hover:text-ink transition-colors"
          >
            ←
          </Link>
          <div className="text-center">
            <p className="text-sm font-extrabold text-ink">{index + 1} <span className="text-muted font-semibold">/ {total}</span></p>
            {round > 1 && <p className="text-xs font-bold text-amber-500">Repaso {round}</p>}
          </div>
          <div className="w-11" />
        </div>

        {/* Progress bar */}
        <div className="w-full bg-white/70 rounded-full h-2.5 mb-8 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{
              width: `${progress * 100}%`,
              background: `linear-gradient(90deg, ${color}88, ${color})`,
            }}
          />
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 flex items-center justify-center max-w-lg mx-auto w-full">
        <div className="w-full perspective">
          <div
            className={`flip-card relative w-full cursor-pointer ${flipped ? 'flipped' : ''}`}
            style={{ minHeight: '320px' }}
            onClick={() => setFlipped((f) => !f)}
          >
            {/* Front */}
            <div
              className="flip-card-front absolute inset-0 bg-white rounded-3xl card-shadow-lg flex flex-col items-center justify-center p-10"
              style={{ borderTop: `5px solid ${color}` }}
            >
              <p
                className="text-xs font-black uppercase tracking-widest mb-5 px-3 py-1 rounded-full"
                style={{ backgroundColor: `${color}15`, color }}
              >
                Frente
              </p>
              <p className="text-5xl font-black text-ink text-center leading-tight">{current.frente}</p>
              <p className="text-muted/60 text-sm font-semibold mt-8">Toca para ver la respuesta</p>
            </div>

            {/* Back */}
            <div
              className="flip-card-back absolute inset-0 rounded-3xl card-shadow-lg flex flex-col items-center justify-center p-10"
              style={{ background: `linear-gradient(145deg, ${color}EE, ${color})` }}
            >
              <p className="text-xs font-black uppercase tracking-widest mb-5 px-3 py-1 rounded-full bg-white/20 text-white">
                Respuesta
              </p>
              <p className="text-5xl font-black text-white text-center leading-tight">{current.reverso}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="max-w-lg mx-auto w-full mt-8">
        {flipped ? (
          <div className="flex gap-4">
            <button
              onClick={() => handleAnswer(false)}
              className="flex-1 py-5 rounded-3xl font-extrabold text-lg transition-all active:scale-95 hover:-translate-y-0.5"
              style={{ backgroundColor: '#FFF1F0', border: '2px solid #FECACA', color: '#E05252' }}
            >
              A repasar 😅
            </button>
            <button
              onClick={() => handleAnswer(true)}
              className="flex-1 py-5 rounded-3xl font-extrabold text-lg transition-all active:scale-95 hover:-translate-y-0.5"
              style={{ backgroundColor: '#F0FDF4', border: '2px solid #A7F3D0', color: '#1A7A50' }}
            >
              ¡Lo sabía! ✓
            </button>
          </div>
        ) : (
          <button
            onClick={() => setFlipped(true)}
            className="w-full py-5 rounded-3xl text-white font-extrabold text-xl transition-all active:scale-95 hover:-translate-y-0.5"
            style={{ background: `linear-gradient(135deg, ${color}, ${color}CC)` }}
          >
            Ver respuesta
          </button>
        )}
      </div>
    </div>
  )
}
