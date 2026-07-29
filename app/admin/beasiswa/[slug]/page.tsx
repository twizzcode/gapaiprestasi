import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { AdminScholarshipEditClient } from "@/components/scholarship/admin/edit-client"
import { getScholarshipBySlug } from "@/lib/scholarship-db"

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const scholarship = await getScholarshipBySlug(slug)
  if (!scholarship) return {}

  return { title: `Edit ${scholarship.title}`, description: `Kelola data beasiswa ${scholarship.title}.` }
}

export default async function Page({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ tab?: string }> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams])
  const scholarship = await getScholarshipBySlug(slug)
  if (!scholarship) notFound()

  return <AdminScholarshipEditClient initialScholarship={scholarship} activeTab={query.tab} />
}
