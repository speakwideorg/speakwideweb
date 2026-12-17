import { getChatThreadsApi } from '@/api/functions/sessionChat.api';
import { queryKeys } from '@/config/constants';
import { IChatThread, IChatThreadsRes } from '@/typescript/interface/sessionChat.interface';
import { InfiniteData, QueryClient, useInfiniteQuery } from '@tanstack/react-query';

export const threadsPageSize = 20;

/** Item 4: paginated chat threads (GET /chat/sessions). */
export const useChatThreads = (enabled = true) =>
  useInfiniteQuery({
    queryKey: queryKeys.chatThreads,
    queryFn: ({ pageParam = 1 }) => getChatThreadsApi({ page: pageParam, limit: threadsPageSize }),
    initialPageParam: 1,
    getNextPageParam: lastPage => {
      const page = Number(lastPage?.page) || 1;
      const pages = Number(lastPage?.pages) || 1;
      return page < pages ? page + 1 : undefined;
    },
    enabled,
    retry: false,
  });

/**
 * Updates one thread in the cached list. Returns false when the thread is not
 * loaded (the caller then refetches the list so it appears).
 */
export const updateThreadInCache = (
  queryClient: QueryClient,
  sessionId: string,
  updater: (thread: IChatThread) => IChatThread
) => {
  let found = false;
  queryClient.setQueryData<InfiniteData<IChatThreadsRes>>(queryKeys.chatThreads, old => {
    if (!old?.pages) return old;
    return {
      ...old,
      pages: old.pages.map(page => ({
        ...page,
        data: (page.data || []).map(thread => {
          if (thread.sessionId !== sessionId) return thread;
          found = true;
          return updater(thread);
        }),
      })),
    };
  });
  return found;
};
