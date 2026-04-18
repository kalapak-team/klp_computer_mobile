import { useState, useCallback } from 'react';

interface UsePaginationOptions {
  initialPage?: number;
  perPage?: number;
}

export const usePagination = (options?: UsePaginationOptions) => {
  const { initialPage = 1, perPage = 20 } = options ?? {};

  const [page, setPage] = useState(initialPage);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadMore = useCallback(
    async <T>(fetchFn: (page: number) => Promise<T[]>) => {
      if (!hasMore || isLoadingMore) return [];

      setIsLoadingMore(true);
      try {
        const data = await fetchFn(page);
        if (data.length < perPage) {
          setHasMore(false);
        }
        setPage((prev) => prev + 1);
        return data;
      } finally {
        setIsLoadingMore(false);
      }
    },
    [page, hasMore, isLoadingMore, perPage],
  );

  const reset = useCallback(() => {
    setPage(initialPage);
    setHasMore(true);
    setIsLoadingMore(false);
  }, [initialPage]);

  return {
    page,
    hasMore,
    isLoadingMore,
    loadMore,
    reset,
  };
};
