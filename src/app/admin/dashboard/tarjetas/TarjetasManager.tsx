'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Tarjeta } from '@/lib/database.types'

interface TemaConAsignatura {
  id: string
  nombre: string
  asignaturas: { nombre: string; icono: string } | null
}

interface Props {
  temas: TemaConAsignatura[]
  tarjetas: Tarjeta[]
  selectedTemaId?: string
}

export default function TarjetasManager({ temas, tarjetas, selectedTemaId }: Props) {
  const router = useRouter()
  const [temaId, setTemaId] = useState(selectedTemaId ?? temas[0]?.id ?? '')
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [bulkMode, setBulkMode] = useState(false)
  const [frente, setFrente] = useState('')
  const [reverso, setReverso] = useState('')
  const [bulkText, setBulkText] = useState('')

  const temaActual = temas.find((t) => t.id === temaId)
  const tarjetasDelTema = tarjetas.filter((t) => t.tema_id === temaId)

  function handleTemaChange(id: string) {
    setTemaId(id)
    router.push(`/admin/dashboard/tarjetas?temaId=${id}`)
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!frente || !reverso || !temaId) return
    setLoading(true)

    await fetch('/api/admin/tarjetas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tema_id: temaId, tarjetas: [{ frente, reverso }] }),
    })

    setFrente('')
    setReverso('')
    setLoading(false)
    router.refresh()
  }

  async function handleBulkCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!bulkText || !temaId) return
    setLoading(true)

    const lines = bulkText
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.includes('|'))
      .map((l) => {
        const [frente, ...rest] = l.split('|')
        return { frente: frente.trim(), reverso: rest.join('|').trim() }
      })
      .filter((t) => t.frente && t.reverso)

    if (lines.length > 0) {
      await fetch('/api/admin/tarjetas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tema_id: temaId, tarjetas: lines }),
      })
    }

    setBulkText('')
    setShowForm(false)
    setBulkMode(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta tarjeta?')) return
    await fetch(`/api/admin/tarjetas/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <div>
      {/* Selector de tema */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-slate-600 mb-2">Tema seleccionado</label>
        <select
          value={temaId}
          onChange={(e) => handleTemaChange(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 bg-white"
        >
          {temas.map((t) => (
            <option key={t.id} value={t.id}>
              {t.asignaturas?.icono} {t.nombre} ({t.asignaturas?.nombre})
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => { setShowForm(true); setBulkMode(false) }}
          className="px-5 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
        >
          + Añadir tarjeta
        </button>
        <button
          onClick={() => { setShowForm(true); setBulkMode(true) }}
          className="px-5 py-3 bg-slate-700 text-white rounded-xl font-semibold hover:bg-slate-800 transition-colors"
        >
          Carga masiva
        </button>
        {showForm && (
          <button
            onClick={() => setShowForm(false)}
            className="px-5 py-3 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors"
          >
            Cancelar
          </button>
        )}
      </div>

      {showForm && !bulkMode && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Frente (pregunta) *</label>
            <input
              value={frente}
              onChange={(e) => setFrente(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
              placeholder="Ej: go"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Reverso (respuesta) *</label>
            <input
              value={reverso}
              onChange={(e) => setReverso(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
              placeholder="Ej: went / gone"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !frente || !reverso}
            className="py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Guardando...' : 'Crear tarjeta'}
          </button>
        </form>
      )}

      {showForm && bulkMode && (
        <form onSubmit={handleBulkCreate} className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">
              Pega las tarjetas — una por línea en formato: <code className="bg-slate-100 px-1 rounded">frente | reverso</code>
            </label>
            <textarea
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400 font-mono text-sm"
              rows={10}
              placeholder={`go | went / gone\nbe | was/were / been\nhave | had / had\ndo | did / done`}
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || !bulkText}
            className="py-3 rounded-xl bg-slate-700 text-white font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Importando...' : 'Importar tarjetas'}
          </button>
        </form>
      )}

      {/* Lista de tarjetas */}
      <div className="flex flex-col gap-2">
        {tarjetasDelTema.map((t) => (
          <div key={t.id} className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4">
            <div className="flex-1 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-400 mb-1">Frente</p>
                <p className="font-semibold text-slate-800">{t.frente}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 mb-1">Reverso</p>
                <p className="text-slate-600">{t.reverso}</p>
              </div>
            </div>
            <button
              onClick={() => handleDelete(t.id)}
              className="px-3 py-2 text-sm bg-red-50 rounded-xl text-red-500 hover:bg-red-100 transition-colors flex-shrink-0"
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>

      {tarjetasDelTema.length === 0 && temaId && (
        <p className="text-center text-slate-400 mt-8">
          No hay tarjetas en este tema. ¡Añade la primera!
        </p>
      )}

      <div className="mt-4 text-sm text-slate-400 text-right">
        {tarjetasDelTema.length} tarjeta{tarjetasDelTema.length !== 1 ? 's' : ''} en este tema
      </div>
    </div>
  )
}
