import { CompetitionModalPage } from "../../../lomba/[slug]/competition-modal-page"

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params

  return <CompetitionModalPage slug={slug} />
}
