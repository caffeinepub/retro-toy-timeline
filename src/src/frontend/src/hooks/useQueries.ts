import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useActor } from "./useActor";
import { useInternetIdentity } from "./useInternetIdentity";
import type { Toy } from "../backend.d.ts";
import { ExternalBlob } from "../backend.js";

export function useGetToys() {
  const { actor, isFetching } = useActor();
  return useQuery<Toy[]>({
    queryKey: ["toys"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllToys();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  const { identity } = useInternetIdentity();
  return useQuery<boolean>({
    queryKey: ["isAdmin", identity?.getPrincipal().toString()],
    queryFn: async () => {
      if (!actor || !identity) return false;
      const admins = await actor.getAdmins();
      const currentPrincipal = identity.getPrincipal().toString();
      return admins.some((admin) => admin.toString() === currentPrincipal);
    },
    enabled: !!actor && !isFetching && !!identity,
  });
}

export function useCreateToy() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (toy: {
      name: string;
      year: bigint;
      manufacturer: string;
      description: string;
      series: string;
      image: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.createToy(
        toy.name,
        toy.year,
        toy.manufacturer,
        toy.series,
        toy.description,
        toy.image
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["toys"] });
    },
  });
}

export function useAddAdmin() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not available");
      if (!identity) throw new Error("Identity not available");
      const principal = identity.getPrincipal();
      return actor.addFirstAdmin(principal);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}

export function useUpdateToy() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (toy: {
      id: bigint;
      name: string;
      year: bigint;
      manufacturer: string;
      series: string;
      description: string;
      image: ExternalBlob | null;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.updateToy(
        toy.id,
        toy.name,
        toy.year,
        toy.manufacturer,
        toy.series,
        toy.description,
        toy.image
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["toys"] });
    },
  });
}

export function useDeleteToy() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Actor not available");
      return actor.removeToy(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["toys"] });
    },
  });
}
