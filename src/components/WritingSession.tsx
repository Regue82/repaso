'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import type { Tarjeta } from '@/lib/database.types'

interface Props {
  tarjetas: Tarjeta[]
  temaId: string
  temaName: string
  backHref: string
  color: string
}

const LABELS = ['Infinitivo', 'Pasado', 'Participio', 'Traducción']

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function normalize(s: string) {
  return s.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

function parseVerb(reverso: string): string[] | null {
  const p = reverso.split('|').map(s => s.trim())
  return p.length === 4 ? p : null
}

type AnswerState = 'idle' | 'correct' | 'almost' | 'wrong'
type FieldResult = 'idle' | 'correct' | 'almost' | 'wrong'

const EMPTY_INPUTS = ['', '', '', '']
const EMPTY_RESULTS: FieldResult[] = ['idle', 'idle', 'idle', 'idle']

function nextGiveIndex(current = -1): number {
  // Pick a random index different from current to avoid same field twice in a row
  let next = Math.floor(Math.random() * 4)
  if (next === current) next = (next + 1) % 4
  return next
}

export default function WritingSession({ tarjetas, temaId, temaName, backHref, color }: Props) {
  const [deck, setDeck] = useState(() => shuffle(tarjetas))
  const [index, setIndex] = useState(0)
  const [giveIndex, setGiveIndex] = useState(() => Math.floor(Math.random() * 4))
  const [inputs, setInputs] = useState<string[]>([...EMPTY_INPUTS])
  const [simpleInput, setSimpleInput] = useState('')
  const [answerState, setAnswerState] = useState<AnswerState>('idle')
  const [fieldResults, setFieldResults] = useState<FieldResult[]>([...EMPTY_RESULTS])
  const [aciertos, setAciertos] = useState(0)
  const [failedCards, setFailedCards] = useState<Tarjeta[]>([])
  const [finished, setFinished] = useState(false)
  const [round, setRound] = useState(1)

  const simpleRef = useRef<HTMLInputElement>(null)
  const fieldRefs = useRef<(HTMLInputElement | null)[]>([null, null, null, null])

  const current = deck[index]
  const total = deck.length
  const verbParts = current ? parseVerb(current.reverso) : null

  useEffect(() => {
    if (answerState !== 'idle') return
    if (verbParts) {
      const first = [0, 1, 2, 3].find(i => i !== giveIndex)
      if (first !== undefined) fieldRefs.current[first]?.focus()
    } else {
      simpleRef.current?.focus()
    }
  }, [index, answerState]) // eslint-disable-line react-hooks/exhaustive-deps

  async function saveSession(a: number, f: number, r: number) {
    await fetch('/api/sesiones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tema_id: temaId, total: deck.length, aciertos: a, fallos: f, ronda: r }),
    })
  }

  function advanceCard(newAciertos = aciertos, newFailed = failedCards) {
    if (index + 1 >= total) {
      saveSession(newAciertos, newFailed.length, round)
      setFinished(true)
    } else {
      setIndex(i => i + 1)
      setGiveIndex(g => nextGiveIndex(g))
      setInputs([...EMPTY_INPUTS])
      setSimpleInput('')
      setAnswerState('idle')
      setFieldResults([...EMPTY_RESULTS])
    }
  }

  function checkVerb() {
    if (!verbParts || answerState !== 'idle') return
    const studentFields = [0, 1, 2, 3].filter(i => i !== giveIndex)
    if (studentFields.some(i => !inputs[i].trim())) return

    const results: FieldResult[] = [0, 1, 2, 3].map((i) => {
      if (i === giveIndex) return 'correct'
      const val = inputs[i]
      const exact = val.trim().toLowerCase() === verbParts[i].toLowerCase()
      if (exact) return 'correct'
      if (normalize(val) === normalize(verbParts[i])) return 'almost'
      return 'wrong'
    })

    setFieldResults(results)

    const hasWrong = results.some(r => r === 'wrong')
    const hasAlmost = results.some(r => r === 'almost')
    const state: AnswerState = hasWrong ? 'wrong' : hasAlmost ? 'almost' : 'correct'
    setAnswerState(state)

    const isSuccess = !hasWrong
    const newAciertos = isSuccess ? aciertos + 1 : aciertos
    const newFailed = isSuccess ? failedCards : [...failedCards, current]
    if (isSuccess) setAciertos(n => n + 1)
    else setFailedCards(prev => [...prev, current])

    if (state === 'correct') setTimeout(() => advanceCard(newAciertos, newFailed), 900)
  }

  function checkSimple() {
    if (answerState !== 'idle' || !simpleInput.trim()) return
    const correct = current.reverso.trim()
    const exact = simpleInput.trim().toLowerCase() === correct.toLowerCase()
    const almost = normalize(simpleInput) === normalize(correct)
    const state: AnswerState = exact ? 'correct' : almost ? 'almost' : 'wrong'
    setAnswerState(state)

    const isSuccess = exact || almost
    const newAciertos = isSuccess ? aciertos + 1 : aciertos
    const newFailed = isSuccess ? failedCards : [...failedCards, current]
    if (isSuccess) setAciertos(n => n + 1)
    else setFailedCards(prev => [...prev, current])

    if (state === 'correct') setTimeout(() => advanceCard(newAciertos, newFailed), 800)
  }

  function handleNext() {
    advanceCard()
  }

  function handleRepasarFallos() {
    setDeck(shuffle(failedCards))
    setIndex(0)
    setGiveIndex(Math.floor(Math.random() * 4))
    setInputs([...EMPTY_INPUTS])
    setSimpleInput('')
    setAnswerState('idle')
    setFieldResults([...EMPTY_RESULTS])
    setAciertos(0)
    setFailedCards([])
    setFinished(false)
    setRound(r => r + 1)
  }

  function handleRestartAll() {
    setDeck(shuffle(tarjetas))
    setIndex(0)
    setGiveIndex(Math.floor(Math.random() * 4))
    setInputs([...EMPTY_INPUTS])
    setSimpleInput('')
    setAnswerState('idle')
    setFieldResults([...EMPTY_RESULTS])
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
              <div className="h-2.5 rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: color }} />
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
                className={`w-full py-4 rounded-2xl font-extrabold text-lg active:scale-95 transition-all ${allCorrect ? 'text-white' : 'bg-slate-50 text-muted border border-slate-200'}`}
                style={allCorrect ? { background: `linear-gradient(135deg, ${color}, ${color}BB)` } : {}}
              >
                {allCorrect ? 'Repetir sesión completa' : 'Empezar desde el principio'}
              </button>
              <Link href={backHref} className="w-full py-4 rounded-2xl bg-slate-50 border border-slate-200 text-muted font-bold text-lg text-center active:scale-95 transition-all">
                Volver a temas
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  /* ── STUDY SCREEN ────────────────────────────── */
  const revealed = answerState !== 'idle'

  return (
    <div className="min-h-screen flex flex-col px-[100px] py-8">

      {/* Header */}
      <div className="w-full">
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

        <div className="w-full bg-white/70 rounded-full h-2.5 mb-6 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out"
            style={{ width: `${(index / total) * 100}%`, background: `linear-gradient(90deg, ${color}88, ${color})` }}
          />
        </div>
      </div>

      {/* Verb fields grid */}
      {verbParts ? (
        <div className="w-full flex-1 flex flex-col gap-4">
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map(i => {
              const isGiven = i === giveIndex
              const result = fieldResults[i]

              // Given field always shown with accent color
              if (isGiven) {
                return (
                  <div key={i} className="flex flex-col gap-1.5">
                    <p className="text-xs font-black uppercase tracking-wider px-1" style={{ color }}>
                      {LABELS[i]}
                    </p>
                    <div
                      className="w-full rounded-2xl px-4 py-4 text-lg font-extrabold text-center border-2"
                      style={{ backgroundColor: `${color}12`, borderColor: color, color }}
                    >
                      {verbParts[i]}
                    </div>
                  </div>
                )
              }

              // Student input fields
              const borderColor = !revealed ? `${color}30`
                : result === 'correct' ? '#10b981'
                : result === 'almost' ? '#f59e0b'
                : '#f43f5e'
              const bgColor = !revealed ? 'white'
                : result === 'correct' ? '#f0fdf4'
                : result === 'almost' ? '#fffbeb'
                : '#fff1f2'
              const textColor = !revealed ? '#1e293b'
                : result === 'correct' ? '#065f46'
                : result === 'almost' ? '#92400e'
                : '#9f1239'

              return (
                <div key={i} className="flex flex-col gap-1.5">
                  <p className="text-xs font-black uppercase tracking-wider px-1" style={{ color: '#94a3b8' }}>
                    {LABELS[i]}
                  </p>
                  <div className="relative">
                    <input
                      ref={el => { fieldRefs.current[i] = el }}
                      type="text"
                      value={inputs[i]}
                      onChange={e => {
                        if (revealed) return
                        const next = [...inputs]
                        next[i] = e.target.value
                        setInputs(next)
                      }}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          if (!revealed) checkVerb()
                          else if (answerState !== 'correct') handleNext()
                        }
                      }}
                      readOnly={revealed}
                      placeholder={LABELS[i]}
                      className="w-full rounded-2xl px-4 py-4 text-lg font-bold text-center border-2 outline-none transition-all placeholder:text-slate-300 placeholder:font-normal placeholder:text-base"
                      style={{ backgroundColor: bgColor, borderColor, color: textColor, caretColor: color }}
                      autoComplete="off"
                      autoCorrect="off"
                      autoCapitalize="off"
                      spellCheck={false}
                    />
                    {revealed && result === 'correct' && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-black">✓</span>
                      </div>
                    )}
                    {revealed && result === 'almost' && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-black">~</span>
                      </div>
                    )}
                    {revealed && result === 'wrong' && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-rose-400 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-black">✕</span>
                      </div>
                    )}
                  </div>
                  {/* Mostrar respuesta correcta debajo si falló */}
                  {revealed && (result === 'wrong' || result === 'almost') && (
                    <div className="text-center px-1">
                      <p className="text-xs font-semibold text-slate-400 leading-tight">correcto:</p>
                      <p className="text-sm font-extrabold" style={{ color }}>{verbParts[i]}</p>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {revealed && answerState !== 'correct' && (
            <div className={`rounded-2xl px-5 py-3 text-center border ${answerState === 'almost' ? 'bg-amber-50 border-amber-200' : 'bg-rose-50 border-rose-200'}`}>
              <p className={`font-extrabold text-sm ${answerState === 'almost' ? 'text-amber-700' : 'text-rose-600'}`}>
                {answerState === 'almost' ? 'Casi — fíjate en la ortografía' : 'Incorrecto — los campos en rojo muestran la respuesta correcta'}
              </p>
            </div>
          )}

          {!revealed ? (
            <button
              onClick={checkVerb}
              disabled={[0,1,2,3].filter(i => i !== giveIndex).some(i => !inputs[i].trim())}
              className="w-full py-5 rounded-3xl text-white font-extrabold text-xl transition-all active:scale-95 hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100 disabled:hover:translate-y-0"
              style={{ background: `linear-gradient(135deg, ${color}, ${color}CC)` }}
            >
              Comprobar
            </button>
          ) : answerState !== 'correct' ? (
            <button
              onClick={handleNext}
              className="w-full py-5 rounded-3xl font-extrabold text-xl bg-slate-50 border-2 border-slate-200 text-muted transition-all active:scale-95 hover:-translate-y-0.5"
            >
              Siguiente →
            </button>
          ) : null}
        </div>
      ) : (
        /* ── SIMPLE TEXT MODE ── */
        <div className="w-full flex-1 flex flex-col gap-4">
          <div
            className="w-full bg-white rounded-3xl card-shadow-lg flex flex-col items-center justify-center py-7 px-8 text-center mb-2"
            style={{ borderTop: `5px solid ${color}` }}
          >
            <p className="text-xs font-black uppercase tracking-widest mb-3 px-3 py-1 rounded-full" style={{ backgroundColor: `${color}15`, color }}>
              Escribe la respuesta
            </p>
            <p className="text-4xl font-black text-ink">{current.frente}</p>
          </div>

          <div
            className={`rounded-3xl border-2 overflow-hidden transition-all ${
              !revealed ? 'bg-white' : answerState === 'correct' ? 'bg-emerald-50 border-emerald-300' : answerState === 'almost' ? 'bg-amber-50 border-amber-300' : 'bg-rose-50 border-rose-300'
            }`}
            style={!revealed ? { borderColor: `${color}40` } : {}}
          >
            <input
              ref={simpleRef}
              type="text"
              value={simpleInput}
              onChange={e => !revealed && setSimpleInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  if (!revealed) checkSimple()
                  else if (answerState !== 'correct') handleNext()
                }
              }}
              readOnly={revealed}
              placeholder="Escribe aquí..."
              className={`w-full px-6 py-5 text-2xl font-bold bg-transparent outline-none placeholder:text-slate-300 ${
                !revealed ? 'text-ink' : answerState === 'correct' ? 'text-emerald-700' : answerState === 'almost' ? 'text-amber-700' : 'text-rose-700'
              }`}
              style={!revealed ? { caretColor: color } : {}}
              autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
            />
          </div>

          {revealed && answerState !== 'correct' && (
            <div className={`rounded-2xl px-5 py-4 border ${answerState === 'almost' ? 'bg-amber-50 border-amber-200' : 'bg-rose-50 border-rose-200'}`}>
              <p className={`font-extrabold text-sm mb-1 ${answerState === 'almost' ? 'text-amber-700' : 'text-rose-600'}`}>
                {answerState === 'almost' ? 'Fíjate en la ortografía' : 'Incorrecto'}
              </p>
              <p className="text-ink font-bold text-lg">Respuesta: <span style={{ color }}>{current.reverso.trim()}</span></p>
            </div>
          )}

          {!revealed ? (
            <button
              onClick={checkSimple}
              disabled={!simpleInput.trim()}
              className="w-full py-5 rounded-3xl text-white font-extrabold text-xl transition-all active:scale-95 hover:-translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{ background: `linear-gradient(135deg, ${color}, ${color}CC)` }}
            >
              Comprobar
            </button>
          ) : answerState !== 'correct' ? (
            <button
              onClick={handleNext}
              className="w-full py-5 rounded-3xl font-extrabold text-xl bg-slate-50 border-2 border-slate-200 text-muted transition-all active:scale-95 hover:-translate-y-0.5"
            >
              Siguiente →
            </button>
          ) : null}
        </div>
      )}

      <div className="h-6" />
    </div>
  )
}
