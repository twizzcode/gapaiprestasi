export type Training = {
  name: string
  slug: string
  type: string
  format: string
  organizer: string
  description: string
  participant: string
  fee: string
  location: string
  deadline: string
  likes: number
  views: string
}

export const trainings: Training[] = []

export function getTrainingBySlug(slug: string) {
  return trainings.find((training) => training.slug === slug)
}
