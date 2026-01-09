"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, Users, Wallet, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLogout } from "@/hooks/use-auth";

export function NavBar() {
    const pathname = usePathname();
    const { logout } = useLogout();

    // Hide NavBar on login page
    if (pathname === '/login') return null;

    const isCreatePage = pathname.endsWith('/new');

    const isActive = (path: string) => {
        if (path === "/") return pathname === "/";
        return pathname.startsWith(path);
    };

    const leftNavItems = [
        { href: "/", label: "Home", icon: Home },
        { href: "/activities", label: "Activities", icon: Calendar },
    ];

    const rightNavItems = [
        { href: "/groups", label: "Groups", icon: Users },
        { href: "/finances", label: "Finances", icon: Wallet },
    ];

    return (
        <>
            {!isCreatePage && (
                <nav className="fixed bottom-0 left-0 right-0 border-t border-white/10 bg-card/80 backdrop-blur-lg pb-safe z-50">
                    <div className="container h-16 flex items-center justify-between">
                        <div className="flex items-center justify-between w-full h-full">
                            {leftNavItems.map((item) => (
                                <div key={item.href} className="flex-1 h-full">
                                    <NavItem item={item} isActive={isActive(item.href)} />
                                </div>
                            ))}
                            {rightNavItems.map((item) => (
                                <div key={item.href} className="flex-1 h-full">
                                    <NavItem item={item} isActive={isActive(item.href)} />
                                </div>
                            ))}
                            <div className="flex-1 h-full">
                                <button
                                    onClick={logout}
                                    className={cn(
                                        "flex flex-col items-center justify-center w-full h-full gap-1 transition-all px-2 text-foreground opacity-40 hover:opacity-80 hover:text-red-500"
                                    )}
                                >
                                    <LogOut size={24} strokeWidth={2} className="transition-all" />
                                    <span className="text-[10px] font-medium transition-all">Logout</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </nav>
            )}
        </>
    );
}

function NavItem({ item, isActive }: { item: any, isActive: boolean }) {
    const Icon = item.icon;
    return (
        <Link
            href={item.href}
            className={cn(
                "flex flex-col items-center justify-center w-full h-full gap-1 transition-all px-2 !no-underline hover:!no-underline force-no-underline",
                isActive ? "text-primary opacity-100" : "text-foreground opacity-40 hover:opacity-80"
            )}
        >
            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} className="transition-all" />
            <span className={cn(
                "text-[10px] font-medium transition-all",
                isActive && "font-bold"
            )}>
                {item.label}
            </span>
        </Link>
    );
}
