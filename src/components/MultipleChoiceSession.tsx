'use client'

import { useState, useEffect } from 'react'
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

function generateOptions(frente: string, correctAnswer: number): number[] {
  const match = frente.match(/(\d+)\s*[×x\*]\s*(\d+)/)
  const a = match ? parseInt(match[1]) : 1
  const b = match ? parseInt(match[2]) : 1

  const candidates = new Set<number>()
  for (const delta of [-2, -1, 1, 2]) {
    const n = b + delta
    if (n >= 1 && n <= 10) candidates.add(a * n)
  }
  for (const delta of [-3, 3, -4, 4]) {
    if (candidates.size >= 5) break
    const val = correctAnswer + delta
    if (val > 0 && val !== correctAnswer) candidates.add(val)
  }
  candidates.delete(correctAnswer)
  return shuffle([correctAnswer, ...shuffle([...candidates]).slice(0, 2)])
}

type AnswerState = 'idle' | 'correct' | 'wrong'

export default function MultipleChoiceSession({ tarjetas, temaId, temaName, backHref, color }: Props) {
  const [deck, setDeck] = useState<Tarjeta[]>(() => shuffle(tarjetas))
  const [index, setIndex] = useState(0)
  const [answerState, setAnswerState] = useState<AnswerState>('idle')
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [aciertos, setAciertos] = useState(0)
  const [failedCards, setFailedCards] = useState<Tarjeta[]>([])
  const [finished, setFinished] = useState(false)
  const [round, setRound] = useState(1)
  const [options, setOptions] = useState<number[]>([])

  const current = deck[index]
  const total = deck.length
  const correctAnswer = parseInt(current?.reverso ?? '0', 10)

  useEffect(() => {
    if (current) {
      setOptions(generateOptions(current.frente, parseInt(current.reverso, 10)))
      setAnswerState('idle')
      setSelectedOption(null)
    }
  }, [index, round, current])

  async function guardarSesion(finalAciertos: number, finalFallos: number, rondaActual: number) {
    await fetch('/api/sesiones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tema_id: temaId, total: deck.length, aciertos: finalAciertos, fallos: finalFallos, ronda: rondaActual }),
    })
  }

  function handleSelect(option: number) {
    if (answerState !== 'idle') return
    const isCorrect = option === correctAnswer
    setSelectedOption(option)
    setAnswerState(isCorrect ? 'correct' : 'wrong')

    const newAciertos = isCorrect ? aciertos + 1 : aciertos
    const newFailed = isCorrect ? failedCards : [...failedCards, current]
    if (isCorrect) setAciertos((n) => n + 1)
    else setFailedCards((prev) => [...prev, current])

    setTimeout(() => {
      if (index + 1 >= total) {
        guardarSesion(newAciertos, newFailed.length, round)
        setFinished(true)
      } else {
        setIndex((i) => i + 1)
      }
    }, 900)
  }

  function handleRepasarFallos() {
    setDeck(shuffle(failedCards))
    setIndex(0)
    setAciertos(0)
    setFailedCards([])
    setFinished(false)
    setRound((r) => r + 1)
  }

  function handleRestartAll() {
    setDeck(shuffle(tarjetas))
    setIndex(0)
    setAciertos(0)
    setFailedCards([])
    setFinished(false)
    setRound(1)
  }

  if (tarjetas.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center px-5">
        <div className="text-center bg-white rounded-3xl card-shadow p-10">
          <p className="text-4xl mb-3">📭</p>
          <p className="text-xl font-bold text-ink mb-4">Sin tarjetas</p>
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
    const pct = Math.round((aciertos / total) * 100)
    const emoji = allCorrect ? '🎉' : pct >= 80 ? '🌟' : pct >= 50 ? '👍' : '💪'

    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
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

            <div className="flex justify-center gap-6 mb-6">
              <div className="text-center">
                <p className="text-3xl font-black text-emerald-500">{aciertos}</p>
                <p className="text-xs font-bold text-muted mt-1">Aciertos</p>
              </div>
              <div className="w-px bg-slate-100" />
              <div className="text-center">
                <p className="text-3xl font-black text-rose-400">{failedCards.length}</p>
                <p className="text-xs font-bold text-muted mt-1">Fallos</p>
              </div>
              <div className="w-px bg-slate-100" />
              <div className="text-center">
                <p className="text-3xl font-black" style={{ color }}>{pct}%</p>
                <p className="text-xs font-bold text-muted mt-1">Nota</p>
              </div>
            </div>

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
                  className="w-full py-4 rounded-2xl text-white font-extrabold text-lg active:scale-95 transition-all hover:-translate-y-0.5"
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

        <div className="w-full bg-white/70 rounded-full h-2.5 mb-8 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(index / total) * 100}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="max-w-lg mx-auto w-full mb-6">
        <div
          className="w-full bg-white rounded-3xl card-shadow-lg flex flex-col items-center justify-center p-10 text-center"
          style={{ borderTop: `5px solid ${color}` }}
        >
          <p
            className="text-xs font-black uppercase tracking-widest mb-5 px-3 py-1 rounded-full"
            style={{ backgroundColor: `${color}15`, color }}
          >
            ¿Cuánto es?
          </p>
          <p className="text-6xl font-black text-ink">{current.frente}</p>
        </div>
      </div>

      {/* Options */}
      <div className="max-w-lg mx-auto w-full flex-1">
        <div className="grid grid-cols-3 gap-3">
          {options.map((option, i) => {
            const isSelected = selectedOption === option
            const isCorrectOpt = option === correctAnswer

            let bg = 'bg-white'
            let border = 'border-slate-200'
            let textColor = 'text-ink'
            let shadow = 'card-shadow'

            if (answerState !== 'idle') {
              if (isCorrectOpt) {
                bg = 'bg-emerald-500'
                border = 'border-emerald-500'
                textColor = 'text-white'
                shadow = ''
              } else if (isSelected) {
                bg = 'bg-rose-400'
                border = 'border-rose-400'
                textColor = 'text-white'
                shadow = ''
              } else {
                bg = 'bg-slate-50'
                border = 'border-slate-100'
                textColor = 'text-slate-300'
                shadow = ''
              }
            }

            return (
              <button
                key={option}
                onClick={() => handleSelect(option)}
                disabled={answerState !== 'idle'}
                className={`py-7 rounded-3xl border-2 text-4xl font-black transition-all active:scale-95 ${bg} ${border} ${textColor} ${shadow}`}
                style={{
                  animationDelay: `${i * 60}ms`,
                  ...(answerState === 'idle' ? { borderColor: `${color}30` } : {}),
                }}
              >
                {option}
              </button>
            )
          })}
        </div>

        {/* Feedback message */}
        <div className={`text-center mt-5 transition-all duration-300 ${answerState === 'idle' ? 'opacity-0' : 'opacity-100'}`}>
          {answerState === 'correct' && <p className="text-emerald-600 font-extrabold text-lg">¡Correcto! 🎉</p>}
          {answerState === 'wrong' && <p className="text-rose-500 font-extrabold text-lg">Era el {correctAnswer} 😅</p>}
        </div>
      </div>

      <div className="h-6" />
    </div>
  )
}
