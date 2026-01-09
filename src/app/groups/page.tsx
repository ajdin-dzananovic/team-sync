"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, ChevronRight, Users, Loader2, Eye, EyeOff, Power, PowerOff } from "lucide-react";
import { useGroups, useUpdateGroup } from "@/hooks/api/use-groups";
import { cn } from "@/lib/utils";

export default function GroupsPage() {
    const [showInactive, setShowInactive] = useState(false);
    const { data: groups, isLoading, error } = useGroups(showInactive);
    const updateGroup = useUpdateGroup();

    if (isLoading) {
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
            </main>
        );
    }

    if (error) {
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-destructive font-bold mb-2">Error loading groups</p>
                    <button onClick={() => window.location.reload()} className="text-sm font-bold text-primary hover:underline">Retry</button>
                </div>
            </main>
        );
    }

    const handleToggleActive = (e: React.MouseEvent, id: string, currentState: boolean) => {
        e.preventDefault();
        e.stopPropagation();
        updateGroup.mutate({ id, isActive: !currentState });
    };

    return (
        <main className="container pb-navigation min-h-screen bg-muted/5">
            <header className="pt-12 pb-10 flex justify-between items-center">
                <div className="space-y-0.5">
                    <h1 className="text-2xl font-bold">Training Groups</h1>
                    <p className="text-muted-foreground text-sm">Manage your squads</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowInactive(!showInactive)}
                        className={cn(
                            "h-10 px-4 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ring-1",
                            showInactive
                                ? "bg-primary text-primary-foreground ring-primary"
                                : "bg-background text-muted-foreground ring-border hover:bg-muted/50"
                        )}
                    >
                        {showInactive ? <EyeOff size={14} /> : <Eye size={14} />}
                        {showInactive ? "Sakrij deaktivne" : "Prikaži deaktivne"}
                    </button>
                    <Link href="/groups/new">
                        <button className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                            <Plus size={24} />
                        </button>
                    </Link>
                </div>
            </header>

            <section className="grid gap-4">
                {groups?.map((group) => (
                    <Link href={`/groups/${group.id}`} key={group.id} className={cn("block group force-no-underline", !group.isActive && "opacity-60")}>
                        <div className="card active:bg-card/80 transition-colors relative overflow-hidden">
                            {!group.isActive && (
                                <div className="absolute top-0 right-0 bg-muted px-2 py-0.5 text-[8px] font-bold uppercase tracking-tighter text-muted-foreground">
                                    Deaktivno
                                </div>
                            )}
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-semibold text-lg !no-underline text-foreground">{group.name}</h3>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={(e) => handleToggleActive(e, group.id, !!group.isActive)}
                                        className={cn(
                                            "h-8 w-8 rounded-full flex items-center justify-center transition-all",
                                            group.is_active
                                                ? "text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                                                : "text-primary hover:bg-primary/10"
                                        )}
                                        title={group.isActive ? "Deaktiviraj" : "Reaktiviraj"}
                                    >
                                        {group.isActive ? <PowerOff size={16} /> : <Power size={16} />}
                                    </button>
                                    <ChevronRight size={20} className="text-muted-foreground" />
                                </div>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground !no-underline">
                                <div className="flex items-center gap-1">
                                    <Users size={16} />
                                    <span className="!no-underline">{group.memberIds.length} {group.memberIds.length === 1 ? 'Member' : 'Members'}</span>
                                </div>
                                <div className="text-muted-foreground/70 bg-muted/30 px-2 py-0.5 rounded text-xs font-medium !no-underline">
                                    {group.schedule}
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}
                {groups?.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-muted-foreground">Nema pronađenih grupa.</p>
                    </div>
                )}
            </section>
        </main>
    );
}
