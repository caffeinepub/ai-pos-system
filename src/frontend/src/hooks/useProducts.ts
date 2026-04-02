import type { Product, ProductInput } from "@/backend";
import { useActor } from "@/hooks/useActor";
import { loadProducts, saveProducts } from "@/lib/db";
import { sampleProducts } from "@/lib/sample-data";
// Custom hooks for products
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useGetAllProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ["products"],
    queryFn: async () => {
      if (!actor) {
        const cached = await loadProducts();
        return cached.length > 0 ? cached : sampleProducts;
      }
      try {
        const products = await actor.getAllProducts();
        const result = products.length > 0 ? products : sampleProducts;
        await saveProducts(result);
        return result;
      } catch {
        const cached = await loadProducts();
        return cached.length > 0 ? cached : sampleProducts;
      }
    },
    enabled: !actorFetching,
    staleTime: 30000,
  });
}

export function useGetLowStockProducts() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ["low-stock-products"],
    queryFn: async () => {
      if (!actor) return [];
      try {
        return await actor.getLowStockProducts();
      } catch {
        return [];
      }
    },
    enabled: !!actor && !actorFetching,
    staleTime: 30000,
  });
}

export function useGetInventoryReport() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Product[]>({
    queryKey: ["inventory-report"],
    queryFn: async () => {
      if (!actor) {
        const cached = await loadProducts();
        return cached.length > 0 ? cached : sampleProducts;
      }
      try {
        const products = await actor.getInventoryReport();
        return products.length > 0 ? products : sampleProducts;
      } catch {
        const cached = await loadProducts();
        return cached.length > 0 ? cached : sampleProducts;
      }
    },
    enabled: !actorFetching,
    staleTime: 30000,
  });
}

export function useAddProduct() {
  const queryClient = useQueryClient();
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (input: ProductInput) => {
      if (!actor) throw new Error("Not connected");
      await actor.addProduct(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-report"] });
      queryClient.invalidateQueries({ queryKey: ["low-stock-products"] });
    },
  });
}

export function useUpdateProduct() {
  const queryClient = useQueryClient();
  const { actor } = useActor();

  return useMutation({
    mutationFn: async ({ id, input }: { id: bigint; input: ProductInput }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateProduct(id, input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-report"] });
    },
  });
}

export function useFindProductByBarcode() {
  const { actor } = useActor();

  return useMutation({
    mutationFn: async (barcode: bigint): Promise<Product | null> => {
      if (!actor) return null;
      try {
        return await actor.findProductByBarcode(barcode);
      } catch {
        return null;
      }
    },
  });
}
