import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { pageNumbers } from "@/lib/competition/utils"

export function PrestigiousPagination({ page, totalPages, href }: { page: number; totalPages: number; href: (page: number) => string }) {
  const visiblePages = pageNumbers(page, totalPages)

  return (
    <Pagination>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious aria-disabled={page === 1} className={page === 1 ? "pointer-events-none opacity-50" : undefined} href={href(Math.max(1, page - 1))} text="Sebelumnya" />
        </PaginationItem>
        {visiblePages.map((pageNumber) => (
          <PaginationItem key={pageNumber}>
            <PaginationLink href={href(pageNumber)} isActive={pageNumber === page}>{pageNumber}</PaginationLink>
          </PaginationItem>
        ))}
        <PaginationItem>
          <PaginationNext aria-disabled={page === totalPages} className={page === totalPages ? "pointer-events-none opacity-50" : undefined} href={href(Math.min(totalPages, page + 1))} text="Selanjutnya" />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  )
}
