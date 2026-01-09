"use client";

import { useRouter } from "next/navigation";

export function useLogout() {
    const router = useRouter();

    const logout = () => {
        if (typeof window !== "undefined") {
            localStorage.removeItem("token");
            router.push("/login");
            router.refresh();
        }
    };

    return { logout };
}
