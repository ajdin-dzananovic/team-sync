"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

export function AuthGuard({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [authorized, setAuthorized] = useState(false);

    useEffect(() => {
        // Allow public access to login page
        if (pathname === "/login") {
            setAuthorized(true);
            return;
        }

        const token = localStorage.getItem("token");
        if (!token) {
            router.push("/login");
        } else {
            setAuthorized(true);
        }
    }, [pathname, router]);

    // Simple loading state while checking auth
    if (!authorized && pathname !== "/login") {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    return <>{children}</>;
}
