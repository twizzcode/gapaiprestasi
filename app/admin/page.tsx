export default function AdminPage() {
  return (
    <div className="flex flex-1 flex-col gap-8 px-4 py-12 md:px-8">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard Admin</h1>
        <p className="mt-2 text-muted-foreground">
          Kelola konten lomba dan lomba bergengsi
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Total Lomba</h3>
          <p className="mt-2 text-3xl font-semibold">0</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Lomba Bergengsi</h3>
          <p className="mt-2 text-3xl font-semibold">0</p>
        </div>
        <div className="rounded-lg border bg-card p-6">
          <h3 className="text-sm font-medium text-muted-foreground">Total Views</h3>
          <p className="mt-2 text-3xl font-semibold">0</p>
        </div>
      </div>
    </div>
  )
}
