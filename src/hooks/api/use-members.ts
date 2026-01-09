import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { User } from "@/types";

export const useMembers = (groupId?: string, includeInactive: boolean = false) => {
    return useQuery<User[]>({
        queryKey: ["members", groupId, includeInactive],
        queryFn: async () => {
            const params = {
                ...(groupId ? { group_id: groupId } : {}),
                include_inactive: includeInactive
            };
            const { data } = await api.get("/users", { params });
            return data;
        },
    });
};

export const useMember = (id: string) => {
    return useQuery<User>({
        queryKey: ["members", id],
        queryFn: async () => {
            const { data } = await api.get(`/users/${id}`);
            return data;
        },
        enabled: !!id,
    });
};

export const useUpdateMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...updates }: Partial<User> & { id: string }) => {
            const { data } = await api.patch(`/users/${id}`, updates);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["members"] });
            queryClient.invalidateQueries({ queryKey: ["groups"] });
        },
    });
};

export const useCreateMember = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newMember: Partial<User>) => {
            const { data } = await api.post("/users", newMember);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["members"] });
            queryClient.invalidateQueries({ queryKey: ["groups"] });
        },
    });
};
