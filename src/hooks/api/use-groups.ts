import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Group } from "@/types";

export const useGroups = (includeInactive: boolean = false) => {
    return useQuery<Group[]>({
        queryKey: ["groups", includeInactive],
        queryFn: async () => {
            const { data } = await api.get("/groups", { params: { include_inactive: includeInactive } });
            return data;
        },
    });
};

export const useGroup = (id: string) => {
    return useQuery<Group>({
        queryKey: ["groups", id],
        queryFn: async () => {
            const { data } = await api.get(`/groups/${id}`);
            return data;
        },
        enabled: !!id,
    });
};

export const useUpdateGroup = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...updates }: Partial<Group> & { id: string }) => {
            const { data } = await api.patch(`/groups/${id}`, updates);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["groups"] });
        },
    });
};

export const useCreateGroup = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newGroup: Partial<Group>) => {
            const { data } = await api.post("/groups", newGroup);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["groups"] });
        },
    });
};
