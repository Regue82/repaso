export interface Database {
  public: {
    Tables: {
      cursos: {
        Row: Curso
        Insert: Omit<Curso, 'id' | 'created_at'>
        Update: Partial<Omit<Curso, 'id' | 'created_at'>>
      }
      asignaturas: {
        Row: Asignatura
        Insert: Omit<Asignatura, 'id' | 'created_at'>
        Update: Partial<Omit<Asignatura, 'id' | 'created_at'>>
      }
      temas: {
        Row: Tema
        Insert: Omit<Tema, 'id' | 'created_at'>
        Update: Partial<Omit<Tema, 'id' | 'created_at'>>
      }
      curso_tema: {
        Row: CursoTema
        Insert: CursoTema
        Update: CursoTema
      }
      tarjetas: {
        Row: Tarjeta
        Insert: Omit<Tarjeta, 'id' | 'created_at'>
        Update: Partial<Omit<Tarjeta, 'id' | 'created_at'>>
      }
    }
  }
}

export interface Curso {
  id: string
  nombre: string
  orden: number
  created_at: string
}

export interface Asignatura {
  id: string
  nombre: string
  icono: string
  color: string
  orden: number
  created_at: string
}

export type TipoTema = 'flashcard' | 'multiple_choice' | 'escritura'

export interface Tema {
  id: string
  asignatura_id: string
  nombre: string
  descripcion: string | null
  tipo: TipoTema
  orden: number
  created_at: string
}

export interface CursoTema {
  curso_id: string
  tema_id: string
}

export interface Tarjeta {
  id: string
  tema_id: string
  frente: string
  reverso: string
  orden: number
  created_at: string
}
