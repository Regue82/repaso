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

  function handleFlip() {
    setFlipped((f) => !f)
  }

  async function guardarSesion(finalAciertos: number, finalFallos: number, rondaActual: number) {
    await fetch('/api/sesiones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tema_id: temaId,
        total: deck.length,
        aciertos: finalAciertos,
        fallos: finalFallos,
        ronda: rondaActual,
      }),
    })
  }

  function handleAnswer(sabia: boolean) {
    const newAciertos = sabia ? conocidas + 1 : conocidas
    const newFailed = sabia ? failedCards : [...failedCards, deck[index]]

    if (sabia) {
      setConocidas((n) => n + 1)
    } else {
      setFailedCards((prev) => [...prev, deck[index]])
    }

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
      <div className="text-center py-20 text-slate-400">
        <p className="text-lg mb-4">No hay tarjetas en este tema.</p>
        <Link href={backHref} className="text-indigo-500 underline">Volver</Link>
      </div>
    )
  }

  if (finished) {
    const allCorrect = failedCards.length === 0
    const pct = Math.round((conocidas / total) * 100)

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-lg p-8 text-center">

          {round > 1 && (
            <p className="text-sm text-slate-400 mb-2">Repaso {round}</p>
          )}

          <div className="text-6xl mb-4">
            {allCorrect ? '🎉' : pct >= 80 ? '👍' : '💪'}
          </div>

          <h2 className="text-2xl font-bold text-slate-800 mb-2">
            {allCorrect ? '¡Todo correcto!' : '¡Sesión terminada!'}
          </h2>
          <p className="text-slate-500 mb-6">{temaName}</p>

          <div className="flex justify-center gap-8 mb-8">
            <div className="text-center">
              <p className="text-3xl font-bold text-green-500">{conocidas}</p>
              <p className="text-sm text-slate-400">Lo sabía</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-amber-500">{failedCards.length}</p>
              <p className="text-sm text-slate-400">A repasar</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-indigo-500">{pct}%</p>
              <p className="text-sm text-slate-400">Aciertos</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            {!allCorrect && (
              <button
                onClick={handleRepasarFallos}
                className="w-full py-4 rounded-2xl text-white font-semibold text-lg transition-opacity hover:opacity-90 active:scale-95"
                style={{ backgroundColor: color }}
              >
                Repasar fallos ({failedCards.length})
              </button>
            )}

            <button
              onClick={handleRestartAll}
              className={`w-full py-4 rounded-2xl font-semibold text-lg active:scale-95 transition-all ${
                allCorrect
                  ? 'text-white hover:opacity-90'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
              style={allCorrect ? { backgroundColor: color } : {}}
            >
              {allCorrect ? 'Repetir sesión completa' : 'Empezar desde el principio'}
            </button>

            <Link
              href={backHref}
              className="w-full py-4 rounded-2xl border border-slate-200 text-slate-600 font-semibold text-lg text-center hover:bg-slate-50 active:scale-95 transition-all"
            >
              Volver a temas
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-between px-4 py-8">
      {/* Header */}
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between mb-6">
          <Link href={backHref} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">
            ←
          </Link>
          <div className="text-center">
            <span className="text-sm font-medium text-slate-500">
              {index + 1} / {total}
            </span>
            {round > 1 && (
              <p className="text-xs text-amber-500 font-medium">Repaso {round}</p>
            )}
          </div>
          <div className="w-8" />
        </div>

        {/* Barra de progreso */}
        <div className="w-full bg-slate-200 rounded-full h-2 mb-8">
          <div
            className="h-2 rounded-full transition-all duration-300"
            style={{ width: `${(index / total) * 100}%`, backgroundColor: color }}
          />
        </div>
      </div>

      {/* Tarjeta */}
      <div className="w-full max-w-md flex-1 flex items-center justify-center">
        <div className="w-full perspective">
          <div
            className={`flip-card relative w-full ${flipped ? 'flipped' : ''}`}
            style={{ minHeight: '300px' }}
          >
            {/* Frente */}
            <div
              className="flip-card-front absolute inset-0 bg-white rounded-3xl shadow-lg border-t-4 flex flex-col items-center justify-center p-8 cursor-pointer"
              style={{ borderTopColor: color }}
              onClick={handleFlip}
            >
              <p className="text-xs uppercase tracking-widest text-slate-400 mb-4">Verbo</p>
              <p className="text-4xl font-bold text-slate-800 text-center">{current.frente}</p>
              <p className="text-slate-300 text-sm mt-6">Toca para ver la respuesta</p>
            </div>

            {/* Reverso */}
            <div
              className="flip-card-back absolute inset-0 rounded-3xl shadow-lg flex flex-col items-center justify-center p-8 cursor-pointer"
              style={{ backgroundColor: color }}
              onClick={handleFlip}
            >
              <p className="text-xs uppercase tracking-widest text-white/60 mb-4">Respuesta</p>
              <p className="text-4xl font-bold text-white text-center">{current.reverso}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Botones de respuesta */}
      <div className="w-full max-w-md mt-8">
        {flipped ? (
          <div className="flex gap-4">
            <button
              onClick={() => handleAnswer(false)}
              className="flex-1 py-5 rounded-2xl border-2 border-amber-300 bg-amber-50 text-amber-700 font-semibold text-lg hover:bg-amber-100 active:scale-95 transition-all"
            >
              A repasar
            </button>
            <button
              onClick={() => handleAnswer(true)}
              className="flex-1 py-5 rounded-2xl border-2 border-green-300 bg-green-50 text-green-700 font-semibold text-lg hover:bg-green-100 active:scale-95 transition-all"
            >
              Lo sabía ✓
            </button>
          </div>
        ) : (
          <button
            onClick={handleFlip}
            className="w-full py-5 rounded-2xl text-white font-semibold text-lg hover:opacity-90 active:scale-95 transition-all"
            style={{ backgroundColor: color }}
          >
            Ver respuesta
          </button>
        )}
      </div>
    </div>
  )
}
