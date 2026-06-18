import { useQuery } from "@tanstack/react-query";
import { fetchPDs } from "@/services/sheets";
import { applyOverrides } from "@/lib/overrides";

export const PDS_QUERY_KEY = ["pds"] as const;

export function usePDs() {
  return useQuery({
    queryKey: PDS_QUERY_KEY,
    queryFn: async () => applyOverrides(await fetchPDs()),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
  });
}