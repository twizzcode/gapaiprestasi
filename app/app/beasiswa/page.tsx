export default function Page() {
  return (
    <div className="flex flex-1 flex-col px-4 py-12 md:py-20">
      <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <span className="rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          Beasiswa Gerbang Prestasi
        </span>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight text-balance md:text-6xl">
          Dapatkan Beasiswamu
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground md:text-lg">
          Temukan informasi beasiswa untuk pelajar dan mahasiswa di Gerbang Prestasi.
        </p>
      </section>
    </div>
  )
}
