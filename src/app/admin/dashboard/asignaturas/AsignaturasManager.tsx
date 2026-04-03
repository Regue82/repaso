'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Asignatura } from '@/lib/database.types'

const COLORES = [
  { label: 'Azul', value: '#3b82f6' },
  { label: 'Verde', value: '#10b981' },
  { label: 'Amarillo', value: '#f59e0b' },
  { label: 'Morado', value: '#8b5cf6' },
  { label: 'Rosa', value: '#ec4899' },
  { label: 'Naranja', value: '#f97316' },
  { label: 'Rojo', value: '#ef4444' },
  { label: 'Cian', value: '#06b6d4' },
]

export default function AsignaturasManager({ asignaturas }: { asignaturas: Asignatura[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ nombre: '', icono: '📚', color: '#3b82f6' })

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/admin/asignaturas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, orden: asignaturas.length + 1 }),
    })
    setForm({ nombre: '', icono: '📚', color: '#3b82f6' })
    setShowForm(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta asignatura? Se eliminarán también sus temas y tarjetas.')) return
    await fetch(`/api/admin/asignaturas/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <div>
      <button
        onClick={() => setShowForm((v) => !v)}
        className="mb-6 px-5 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
      >
        {showForm ? 'Cancelar' : '+ Nueva asignatura'}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Nombre *</label>
            <input
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
              placeholder="Ej: Historia"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Icono (emoji)</label>
            <input
              value={form.icono}
              onChange={(e) => setForm((f) => ({ ...f, icono: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
              placeholder="📚"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">Color</label>
            <div className="flex flex-wrap gap-2">
              {COLORES.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, color: c.value }))}
                  className={`w-9 h-9 rounded-full border-4 transition-all ${form.color === c.value ? 'border-slate-400 scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c.value }}
                  title={c.label}
                />
              ))}
            </div>
          </div>
          <button type="submit" disabled={loading} className="py-3 rounded-xl bg-indigo-600 text-white font-semibold disabled:opacity-50">
            {loading ? 'Guardando...' : 'Crear asignatura'}
          </button>
        </form>
      )}

      <div className="flex flex-col gap-3">
        {asignaturas.map((a) => (
          <div
            key={a.id}
            className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4"
            style={{ borderLeftColor: a.color, borderLeftWidth: '4px' }}
          >
            <span className="text-3xl">{a.icono}</span>
            <span className="flex-1 font-semibold text-slate-800">{a.nombre}</span>
            <div className="w-5 h-5 rounded-full" style={{ backgroundColor: a.color }} />
            <button
              onClick={() => handleDelete(a.id)}
              className="px-3 py-2 text-sm bg-red-50 rounded-xl text-red-500 hover:bg-red-100 transition-colors"
            >
              Eliminar
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
