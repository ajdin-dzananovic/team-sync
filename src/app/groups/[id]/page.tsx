"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MoreVertical, AlertCircle, CheckCircle, UserPlus, Users, Loader2, Eye, EyeOff, Power, PowerOff } from "lucide-react";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import { useGroup } from "@/hooks/api/use-groups";
import { useMembers, useUpdateMember } from "@/hooks/api/use-members";
import { useFees } from "@/hooks/api/use-finances";
import { use } from "react";

export default function GroupDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [showInactive, setShowInactive] = useState(false);
    const { data: group, isLoading: groupLoading, error: groupError } = useGroup(id);
    const { data: members = [], isLoading: membersLoading } = useMembers(id, showInactive);
    const { data: fees = [] } = useFees(id);
    const updateMember = useUpdateMember();

    if (groupLoading || membersLoading) {
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
            </main>
        );
    }

    if (groupError || !group) {
        if (!group && !groupError) notFound();
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-destructive font-bold mb-2">Error loading group</p>
                    <button onClick={() => window.location.reload()} className="text-sm font-bold text-primary hover:underline">Retry</button>
                </div>
            </main>
        );
    }

    const handleToggleActive = (e: React.MouseEvent, memberId: string, currentState: boolean) => {
        e.preventDefault();
        e.stopPropagation();
        updateMember.mutate({ id: memberId, isActive: !currentState });
    };

    return (
        <main className="container pb-navigation min-h-screen bg-muted/5">
            <header className="pt-12 pb-10 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Link href="/groups" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted/50 active:scale-95 transition-all text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={24} />
                    </Link>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight">{group.name}</h1>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-none mt-1">{group.schedule}</p>
                    </div>
                </div>
                <button className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted/50 transition-all text-muted-foreground">
                    <MoreVertical size={20} />
                </button>
            </header>

            <div className="flex justify-between items-center mb-6 mt-8">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Members ({members.length})</p>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowInactive(!showInactive)}
                        className={cn(
                            "h-9 px-3 rounded-full text-[9px] font-bold uppercase tracking-widest transition-all flex items-center gap-1.5 ring-1",
                            showInactive
                                ? "bg-primary text-primary-foreground ring-primary"
                                : "bg-background text-muted-foreground ring-border hover:bg-muted/50"
                        )}
                    >
                        {showInactive ? <EyeOff size={12} /> : <Eye size={12} />}
                        {showInactive ? "Sakrij" : "Deaktivni"}
                    </button>
                    <Link href={`/members/new?groupId=${group.id}`} className="no-underline">
                        <button className="text-[10px] font-bold uppercase tracking-widest text-primary bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-full transition-all flex items-center gap-2 ring-1 ring-primary/10">
                            <UserPlus size={14} strokeWidth={3} />
                            Add Member
                        </button>
                    </Link>
                </div>
            </div>

            <section className="space-y-4">
                {members.map((member) => {
                    const pendingFees = fees.filter(f => f.userId === member.id && f.status === 'pending');
                    const hasDebt = pendingFees.length > 0;
                    const debtAmount = pendingFees.reduce((sum, f) => sum + f.amount, 0);

                    return (
                        <Link key={member.id} href={`/members/${member.id}`} className={cn("block group no-underline", !member.isActive && "opacity-60")}>
                            <div className="card flex items-center justify-between p-5 hover:shadow-md transition-all active:bg-muted/5 relative overflow-hidden">
                                {!member.isActive && (
                                    <div className="absolute top-0 right-0 bg-muted px-2 py-0.5 text-[8px] font-bold uppercase tracking-tighter text-muted-foreground">
                                        Deaktivno
                                    </div>
                                )}
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-full bg-muted/30 flex items-center justify-center font-bold text-sm text-muted-foreground group-hover:text-primary transition-colors">
                                        {member.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-base leading-tight text-foreground group-hover:text-primary transition-colors">{member.name}</p>
                                        <div className="flex items-center gap-2">
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">{member.role}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    {hasDebt ? (
                                        <div className="flex items-center gap-1.5 text-red-600 bg-red-500/10 px-3 py-1.5 rounded-full ring-1 ring-red-600/10">
                                            <AlertCircle size={14} strokeWidth={3} />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">KM {debtAmount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 text-green-600 bg-green-500/10 px-3 py-1.5 rounded-full ring-1 ring-green-600/10">
                                            <CheckCircle size={14} strokeWidth={3} />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Paid</span>
                                        </div>
                                    )}

                                    <button
                                        onClick={(e) => handleToggleActive(e, member.id, !!member.isActive)}
                                        className={cn(
                                            "h-8 w-8 rounded-full flex items-center justify-center transition-all",
                                            member.isActive
                                                ? "text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                                                : "text-primary hover:bg-primary/10"
                                        )}
                                    >
                                        {member.isActive ? <PowerOff size={16} /> : <Power size={16} />}
                                    </button>
                                </div>
                            </div>
                        </Link>
                    );
                })}
                {members.length === 0 && (
                    <div className="card py-16 flex flex-col items-center text-center">
                        <div className="h-16 w-16 rounded-full bg-muted/20 flex items-center justify-center mb-6">
                            <Users size={32} className="text-muted-foreground/30" />
                        </div>
                        <p className="font-bold text-lg mb-2">No members yet</p>
                        <p className="text-sm text-muted-foreground mb-8">Add players to this group to start tracking.</p>
                        <Link href={`/members/new?groupId=${group.id}`} className="no-underline">
                            <button className="h-12 px-8 rounded-full font-bold uppercase text-[10px] tracking-widest bg-foreground text-background shadow-lg shadow-black/10 active:scale-95 transition-all flex items-center gap-2">
                                <UserPlus size={16} strokeWidth={3} />
                                Add Member
                            </button>
                        </Link>
                    </div>
                )}
            </section>
        </main>
    );
}
