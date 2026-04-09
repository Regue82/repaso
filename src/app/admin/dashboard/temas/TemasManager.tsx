'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { Tema, Asignatura, Curso, CursoTema } from '@/lib/database.types'

interface Props {
  temas: Tema[]
  asignaturas: Asignatura[]
  cursos: Curso[]
  cursoTemas: CursoTema[]
}

export default function TemasManager({ temas, asignaturas, cursos, cursoTemas }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    asignatura_id: asignaturas[0]?.id ?? '',
    tipo: 'flashcard' as 'flashcard' | 'multiple_choice' | 'escritura',
    cursoIds: [] as string[],
  })

  function getAsignatura(id: string) {
    return asignaturas.find((a) => a.id === id)
  }

  function getCursosForTema(temaId: string) {
    const ids = cursoTemas.filter((ct) => ct.tema_id === temaId).map((ct) => ct.curso_id)
    return cursos.filter((c) => ids.includes(c.id)).map((c) => c.nombre)
  }

  function toggleCurso(id: string) {
    setForm((f) => ({
      ...f,
      cursoIds: f.cursoIds.includes(id)
        ? f.cursoIds.filter((c) => c !== id)
        : [...f.cursoIds, id],
    }))
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!form.nombre || !form.asignatura_id) return
    setLoading(true)

    const res = await fetch('/api/admin/temas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (res.ok) {
      setForm({ nombre: '', descripcion: '', asignatura_id: asignaturas[0]?.id ?? '', tipo: 'flashcard', cursoIds: [] })
      setShowForm(false)
      router.refresh()
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('¿Eliminar este tema y todas sus tarjetas?')) return
    await fetch(`/api/admin/temas/${id}`, { method: 'DELETE' })
    router.refresh()
  }

  return (
    <div>
      <button
        onClick={() => setShowForm((v) => !v)}
        className="mb-6 px-5 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition-colors"
      >
        {showForm ? 'Cancelar' : '+ Nuevo tema'}
      </button>

      {showForm && (
        <form onSubmit={handleCreate} className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex flex-col gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Nombre del tema *</label>
            <input
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
              placeholder="Ej: Verbos irregulares"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Descripción (opcional)</label>
            <input
              value={form.descripcion}
              onChange={(e) => setForm((f) => ({ ...f, descripcion: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
              placeholder="Breve descripción"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-1">Asignatura *</label>
            <select
              value={form.asignatura_id}
              onChange={(e) => setForm((f) => ({ ...f, asignatura_id: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-indigo-400"
            >
              {asignaturas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.icono} {a.nombre}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">Tipo de ejercicio *</label>
            <div className="flex gap-3">
              {[
                { value: 'flashcard', label: 'Flashcard', desc: 'Voltear tarjeta' },
                        { value: 'multiple_choice', label: 'Opción múltiple', desc: 'Elegir entre 3 opciones' },
                { value: 'escritura', label: 'Escritura', desc: 'Escribir la respuesta' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, tipo: opt.value as 'flashcard' | 'multiple_choice' | 'escritura' }))}
                  className={`flex-1 py-3 px-4 rounded-xl border-2 text-sm font-medium text-left transition-colors ${
                    form.tipo === opt.value
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  <p className="font-semibold">{opt.label}</p>
                  <p className={`text-xs mt-0.5 ${form.tipo === opt.value ? 'text-indigo-200' : 'text-slate-400'}`}>{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-600 mb-2">Cursos donde aparece *</label>
            <div className="flex flex-wrap gap-2">
              {cursos.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCurso(c.id)}
                  className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-colors ${
                    form.cursoIds.includes(c.id)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300'
                  }`}
                >
                  {c.nombre}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !form.nombre || !form.asignatura_id || form.cursoIds.length === 0}
            className="py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Guardando...' : 'Crear tema'}
          </button>
        </form>
      )}

      <div className="flex flex-col gap-3">
        {temas.map((tema) => {
          const asig = getAsignatura(tema.asignatura_id)
          const cursosNombres = getCursosForTema(tema.id)
          return (
            <div key={tema.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
              <span className="text-2xl">{asig?.icono ?? '📚'}</span>
              <div className="flex-1">
                <p className="font-semibold text-slate-800 mb-1">{tema.nombre}</p>
                <p className="text-sm text-slate-400 mb-2">
                  {asig?.nombre} · {cursosNombres.join(', ') || 'Sin curso'}
                </p>
                <select
                  value={tema.tipo}
                  onChange={async (e) => {
                    await fetch(`/api/admin/temas/${tema.id}`, {
                      method: 'PATCH',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ tipo: e.target.value }),
                    })
                    router.refresh()
                  }}
                  className="text-xs px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 text-slate-600 focus:outline-none focus:border-indigo-400"
                >
                  <option value="flashcard">Flashcard</option>
                  <option value="multiple_choice">Opción múltiple</option>
                  <option value="escritura">Escritura</option>
                </select>
              </div>
              <div className="flex gap-2">
                <a
                  href={`/admin/dashboard/tarjetas?temaId=${tema.id}`}
                  className="px-3 py-2 text-sm bg-slate-100 rounded-xl text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  Tarjetas
                </a>
                <button
                  onClick={() => handleDelete(tema.id)}
                  className="px-3 py-2 text-sm bg-red-50 rounded-xl text-red-500 hover:bg-red-100 transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {temas.length === 0 && (
        <p className="text-center text-slate-400 mt-8">No hay temas todavía.</p>
      )}
    </div>
  )
}
