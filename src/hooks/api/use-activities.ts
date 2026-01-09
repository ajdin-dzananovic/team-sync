import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Activity } from "@/types";

export const useActivities = (includeInactive: boolean = false) => {
    return useQuery<Activity[]>({
        queryKey: ["activities", includeInactive],
        queryFn: async () => {
            const { data } = await api.get("/activities", { params: { include_inactive: includeInactive } });
            return data;
        },
    });
};

export const useActivity = (id: string) => {
    return useQuery<Activity>({
        queryKey: ["activities", id],
        queryFn: async () => {
            const { data } = await api.get(`/activities/${id}`);
            return data;
        },
        enabled: !!id,
    });
};

export const useCreateActivity = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newActivity: Partial<Activity>) => {
            const { data } = await api.post("/activities", newActivity);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["activities"] });
        },
    });
};

export const useUpdateActivity = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, ...updates }: (Partial<Activity> & { id: string; attendeeIds?: string[] })) => {
            const { data } = await api.patch(`/activities/${id}`, updates);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["activities"] });
        },
    });
};
