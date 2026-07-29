import { getPublishedScholarships } from "@/lib/scholarship-db"
import { BeasiswaClient } from "./beasiswa-client"

export default async function Page() {
  const scholarships = await getPublishedScholarships()

  return <BeasiswaClient initialScholarships={scholarships} />
}
