"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Skeleton } from "@/components/ui/skeleton";
import ProductItem from "@/components/core/products/productItem";
import useDebounce from "@/hooks/core/helpers/useDebounce";
import { useGetProducts } from "@/hooks/useProductQuery";
import { getVisiblePages } from "@/lib/utils";


export default function Products() {
  const router = useRouter();
  const PER_PAGE = 8;
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 500);

  const {
    data,
    isLoading,
    isFetching,
    error,
    refetch,
  } = useGetProducts({
    page,
    per_page: PER_PAGE,
    search_query: debouncedSearch,
  });

  useEffect(() => {
    refetch();
  }, [page, debouncedSearch]);

  const products = data?.data ?? [];

  const meta = data?.meta ?? {
    page: 1,
    perPage: PER_PAGE,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  };

  const visiblePages = getVisiblePages(
    meta.page,
    meta.totalPages,
  );

  const changePage = (nextPage: number) => {
    if (
      nextPage < 1 ||
      nextPage > meta.totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 p-6 text-center">
        <p className="text-muted-foreground">
          Something went wrong while loading products.
        </p>

        <Button onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center gap-3">
        <Input
          placeholder="Search products..."
          value={search}
          onChange={(event) =>
            setSearch(event.target.value)
          }
        />

        {isFetching && !isLoading && (
          <span className="whitespace-nowrap text-sm text-muted-foreground">
            Updating...
          </span>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({
            length: PER_PAGE,
          }).map((_, index) => (
            <Skeleton
              key={index}
              className="h-64 w-full rounded-lg"
            />
          ))}
        </div>
      ) : products?.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">
          No products found
          {debouncedSearch
            ? ` for "${debouncedSearch}"`
            : ""}
          .
        </p>
      ) : (
        <>
          <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Showing{" "}
              {(meta.page - 1) * meta.perPage + 1}–
              {Math.min(
                meta.page * meta.perPage,
                meta.total,
              )}{" "}
              of {meta.total} products
            </span>

            <span>
              Page {meta.page} of {meta.totalPages}
            </span>
          </div>

          <div
            className={`grid grid-cols-1 gap-6 transition-opacity sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 ${
              isFetching ? "opacity-60" : "opacity-100"
            }`}
          >
            {products?.map((product:any) => (
              <ProductItem
                key={product.id}
                product={product}
                refetchProducts={refetch}
                onNavigate={() =>
                  router.push(
                    `/products/${product.id}`,
                  )
                }
              />
            ))}
          </div>
        </>
      )}

      {meta.totalPages > 1 && (
        <Pagination className="mt-8 justify-end">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                aria-disabled={
                  !meta.hasPreviousPage
                }
                className={
                  !meta.hasPreviousPage
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
                onClick={(event) => {
                  event.preventDefault();
                  changePage(meta.page - 1);
                }}
              />
            </PaginationItem>

            {visiblePages.map((item, index) => {
              if (item === "ellipsis") {
                return (
                  <PaginationItem
                    key={`ellipsis-${index}`}
                  >
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }

              return (
                <PaginationItem key={item}>
                  <PaginationLink
                    href="#"
                    isActive={item === meta.page}
                    onClick={(event) => {
                      event.preventDefault();
                      changePage(item);
                    }}
                  >
                    {item}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                href="#"
                aria-disabled={!meta.hasNextPage}
                className={
                  !meta.hasNextPage
                    ? "pointer-events-none opacity-50"
                    : undefined
                }
                onClick={(event) => {
                  event.preventDefault();
                  changePage(meta.page + 1);
                }}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
