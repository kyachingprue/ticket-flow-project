import Link from "next/link";

export function AdminPagination({
  basePath,
  page,
  totalPages,
  query
}: {
  basePath: string;
  page: number;
  totalPages: number;
  query: Record<string, string | undefined>;
}) {
  function pageHref(targetPage: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value) params.set(key, value);
    }
    params.set("page", String(targetPage));
    return `${basePath}?${params.toString()}`;
  }

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-base-300 px-4 py-4 sm:px-5">
      <p className="text-sm text-base-content/55">Page {page} of {totalPages}</p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link className="btn btn-neutral btn-sm" href={pageHref(page - 1)}>Previous</Link>
        ) : (
          <span className="btn btn-neutral btn-sm pointer-events-none opacity-45" aria-disabled="true">Previous</span>
        )}
        {page < totalPages ? (
          <Link className="btn btn-neutral btn-sm" href={pageHref(page + 1)}>Next</Link>
        ) : (
          <span className="btn btn-neutral btn-sm pointer-events-none opacity-45" aria-disabled="true">Next</span>
        )}
      </div>
    </nav>
  );
}
