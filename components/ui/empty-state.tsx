import { Button } from "@/components/ui/button"

type EmptyStateProps = {
  title: string
  description?: string
  action?: string
  onAction?: () => void
}

export function EmptyState({ title, description, action, onAction }: EmptyStateProps) {
  return (
    <div className="rounded-xl border bg-card p-6 text-center">
      <p className="font-medium">{title}</p>
      {description && <p className="mt-2 text-sm text-muted-foreground">{description}</p>}
      {action && <Button className="mt-4" variant="outline" onClick={onAction}>{action}</Button>}
    </div>
  )
}
