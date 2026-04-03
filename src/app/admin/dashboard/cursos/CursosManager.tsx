'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Curso } from '@/lib/database.types'

export default function CursosManager({ cursos }: { cursos: Curso[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [nombre, setNombre] = useState('')
  const [orden, setOrden] = useState(cursos.length + 1)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/admin/cursos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, orden }),
    })
    setNombre('')
    setShowForm(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este curso?')) return
    await fetch(`/api/admin/cursos/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <div>
      <button
        onClick={() => setShowForm((v) => !v)}
        className="mb-6 px-5 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
      >
        {showForm ? 'Cancelar' : '+ Nuevo curso'}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Nombre *</label>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
              placeholder="Ej: 5º Primaria"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Orden</label>
            <input
              type="number"
              value={orden}
              onChange={(e) => setOrden(Number(e.target.value))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
            />
          </div>
          <button type="submit" disabled={loading} className="py-3 rounded-xl bg-indigo-600 text-white font-semibold disabled:opacity-50">
            {loading ? 'Guardando...' : 'Crear curso'}
          </button>
        </form>
      )}

      <div className="flex flex-col gap-3">
        {cursos.map((c) => (
          <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
            <span className="text-2xl font-bold text-indigo-600 w-8">{c.orden}</span>
            <span className="flex-1 font-semibold text-slate-800">{c.nombre}</span>
            <button
              onClick={() => handleDelete(c.id)}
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
