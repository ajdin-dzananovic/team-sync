import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Paycheck, MembershipFee } from "@/types";

export const usePaychecks = () => {
    return useQuery<Paycheck[]>({
        queryKey: ["paychecks"],
        queryFn: async () => {
            const { data } = await api.get("/paychecks");
            return data;
        },
    });
};

export const useCreatePaycheck = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newPaycheck: Omit<Paycheck, "id">) => {
            const { data } = await api.post("/paychecks", newPaycheck);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["paychecks"] });
        },
    });
};

export const useFees = (groupId?: string) => {
    return useQuery<MembershipFee[]>({
        queryKey: ["fees", groupId],
        queryFn: async () => {
            // Backend API expects group_id
            const params = groupId ? { group_id: groupId } : {};
            const { data } = await api.get("/fees", { params });
            return data;
        },
    });
};

export const useUpdateFeeStatus = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, status }: { id: string; status: 'paid' | 'pending' }) => {
            const { data } = await api.patch(`/fees/${id}`, { status });
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["fees"] });
        },
    });
};

export const useCreateFee = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (newFee: Omit<MembershipFee, "id">) => {
            const { data } = await api.post("/fees", newFee);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["fees"] });
        },
    });
};
