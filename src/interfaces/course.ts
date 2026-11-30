export interface Course {
  id: number | string
  title: string
  cover: string
  rating: number
  ratingCount: number
  price: number
  category: string
  categoryId?: number | null
  subjectId?: number | null
  description?: string
  level?: string
  lessonTypes?: string[]
  createdAt?: string
  durationSeconds?: number | null
}
