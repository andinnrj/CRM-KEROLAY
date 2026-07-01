import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        // Cache between the 15s polls so remounts don't re-fetch instantly
        staleTime: 12_000,
        gcTime: 5 * 60_000,
        // Avoid refetch storms when user switches tabs/apps on mobile
        refetchOnWindowFocus: false,
        refetchOnReconnect: "always",
        refetchIntervalInBackground: false,
        retry: 1,
      },
    },
  });

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
  });

  return router;
};
