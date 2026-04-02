import type { Bill, BillInput, CategoryReport } from "@/backend";
import { useActor } from "@/hooks/useActor";
import { loadBills, saveBills } from "@/lib/db";
import { SAMPLE_RECENT_BILLS } from "@/lib/sample-data";
// Custom hooks for bills and analytics
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGetTopSellingProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery({
    queryKey: ["top-selling"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getTopSellingProducts();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
    staleTime: 60000,
  });
}

export function useGetCategoryWiseSales() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<CategoryReport[]>({
    queryKey: ["category-sales"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getCategoryWiseSales();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
    staleTime: 60000,
  });
}

export function useGetDailySales() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<bigint>({
    queryKey: ["daily-sales", new Date().toDateString()],
    queryFn: async () => {
      if (!actor) return BigInt(0);
      try {
        const timestamp = BigInt(Date.now()) * BigInt(1_000_000);
        return await actor.getDailySalesTotals(timestamp);
      } catch {
        return BigInt(0);
      }
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30000,
  });
}

export function useGetBillsByCustomer(phone: string) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Bill[]>({
    queryKey: ["bills-customer", phone],
    queryFn: async () => {
      if (!actor || !phone) return [];
      try {
        return await actor.getBillsByCustomer(phone);
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching && !!phone,
  });
}

export function useCreateBill() {
  const queryClient = useQueryClient();
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (input: BillInput): Promise<Bill> => {
      if (!actor) throw new Error("Not connected to backend");
      const bill = await actor.createBill(input);
      return bill;
    },
    onSuccess: (bill) => {
      // Save to offline cache
      loadBills().then((bills) => saveBills([...bills, bill]));
      queryClient.invalidateQueries({ queryKey: ["daily-sales"] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-report"] });
      queryClient.invalidateQueries({ queryKey: ["top-selling"] });
      queryClient.invalidateQueries({ queryKey: ["category-sales"] });
    },
  });
}

// Keep a local sample bills list for dashboard display
export function useSampleRecentBills() {
  return SAMPLE_RECENT_BILLS;
}
