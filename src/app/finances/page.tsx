"use client";

import { Download, CheckCircle, Clock, ChevronLeft, ChevronRight, Check, X, ArrowUpRight, Wallet, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useFees, usePaychecks, useUpdateFeeStatus, useCreateFee } from "@/hooks/api/use-finances";
import { useMembers } from "@/hooks/api/use-members";
import { useGroups } from "@/hooks/api/use-groups";
import { MembershipFee } from "@/types";

export default function FinancesPage() {
    const [mounted, setMounted] = useState(false);
    const [view, setView] = useState<'fees' | 'salary'>('fees');

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return <div className="min-h-screen bg-muted/5 container pb-24" />;
    }

    return (
        <main className="container pb-navigation min-h-screen bg-muted/5">
            <header className="pt-12 pb-10">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-black tracking-tight">Finances</h1>
                </div>
            </header>

            {/* View Toggle */}
            <div className="bg-muted/30 p-1 rounded-2xl border border-border/40 flex w-full gap-1 mb-8">
                <button
                    onClick={() => setView('fees')}
                    className={cn(
                        "flex-1 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                        view === 'fees'
                            ? "bg-background text-foreground shadow-md ring-1 ring-black/5"
                            : "text-muted-foreground hover:bg-background/40"
                    )}
                >
                    Membership Fees
                </button>
                <button
                    onClick={() => setView('salary')}
                    className={cn(
                        "flex-1 py-2.5 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all",
                        view === 'salary'
                            ? "bg-background text-foreground shadow-md ring-1 ring-black/5"
                            : "text-muted-foreground hover:bg-background/40"
                    )}
                >
                    Salary & Payslips
                </button>
            </div>

            <div className="mt-4">
                {view === 'fees' ? <FeesView /> : <SalaryView />}
            </div>
        </main>
    );
}

function FeesView() {
    // API Hooks
    const { data: fees = [], isLoading: feesLoading } = useFees();
    const { data: users = [], isLoading: usersLoading } = useMembers(); // Fetch all users
    const { data: groups = [], isLoading: groupsLoading } = useGroups();

    const { mutateAsync: updateFeeStatus } = useUpdateFeeStatus();
    const { mutateAsync: createFee } = useCreateFee();

    // Current Month State
    const [currentDate, setCurrentDate] = useState(new Date());
    // Actually, stick to Oct 2023 if that's what the data/tutorial implies, but better simply use new Date() 
    // or keep the mock's start date to show data if the backend is seeded with old data.
    // I'll stick to Oct 2023 to match the previous behavior for now.

    const [recentlyPaid, setRecentlyPaid] = useState<string[]>([]); // For animation

    // Filters State
    const [selectedGroupId, setSelectedGroupId] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 3;

    const monthName = currentDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

    const changeMonth = (offset: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + offset);
        setCurrentDate(newDate);
        setCurrentPage(1); // Reset page on month change
    };

    // Loading State
    if (feesLoading || usersLoading || groupsLoading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    // Filter Logic
    const displayedFees = fees.filter(f => f.month === monthName);

    // Filter Users: Exclude Staff from Fees
    const allEligibleUsers = users.filter(u => u.role !== 'coach'); // Refining role check

    // Group Logic (Client-side filtering for members)
    let currentGroupUsers = allEligibleUsers;
    if (selectedGroupId !== 'all') {
        const selectedGroup = groups.find(g => g.id === selectedGroupId);
        // Assuming we rely on group.memberIds to filter users
        // OR rely on user.groupName (which is what we have in User type currently).
        // Since we migrated Groups to have memberIds, we can use that if we fetched them correctly.
        // But User hooks fetches /users. Group hooks fetches /groups.
        // If Group Object has memberIds, reliable.
        if (selectedGroup) {
            currentGroupUsers = allEligibleUsers.filter(u => selectedGroup.memberIds.includes(u.id));
        }
    }

    // Calculate Totals
    let totalCollected = 0;
    let totalPending = 0;
    const STANDARD_FEE = 50;

    currentGroupUsers.forEach(user => {
        const fee = displayedFees.find(f => f.userId === user.id);
        const isPaid = fee?.status === 'paid';
        if (isPaid) {
            totalCollected += fee?.amount || STANDARD_FEE;
        } else {
            totalPending += STANDARD_FEE;
        }
    });

    const totalExpected = totalCollected + totalPending;
    const progressPercentage = totalExpected > 0 ? (totalCollected / totalExpected) * 100 : 0;

    // Apply Status Filter
    const filteredUsers = currentGroupUsers.filter(user => {
        const fee = displayedFees.find(f => f.userId === user.id);
        const isPaid = fee?.status === 'paid';

        if (statusFilter === 'paid' && !isPaid) return false;
        if (statusFilter === 'pending' && isPaid) return false;

        return true;
    });

    // Deterministic Sort
    const sortedUsers = [...filteredUsers].sort((a, b) => {
        const feeA = displayedFees.find(f => f.userId === a.id);
        const feeB = displayedFees.find(f => f.userId === b.id);
        const statusA = feeA?.status || 'pending';
        const statusB = feeB?.status || 'pending';

        if (statusA === 'pending' && statusB === 'paid') return -1;
        if (statusA === 'paid' && statusB === 'pending') return 1;

        return a.name.localeCompare(b.name);
    });

    // Pagination Logic
    const totalPages = Math.ceil(sortedUsers.length / ITEMS_PER_PAGE);
    const paginatedUsers = sortedUsers.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const togglePaid = async (userId: string) => {
        const existingFee = displayedFees.find(f => f.userId === userId);

        try {
            if (existingFee) {
                // Update existing
                const newStatus = existingFee.status === 'paid' ? 'pending' : 'paid';
                await updateFeeStatus({ id: existingFee.id, status: newStatus });
            } else {
                // Create new fee (Paid)
                await createFee({
                    userId,
                    month: monthName,
                    amount: STANDARD_FEE,
                    status: 'paid',
                    datePaid: new Date().toISOString().split('T')[0] // YYYY-MM-DD
                });
            }

            // Animation
            setRecentlyPaid(prev => [...prev, userId]);
            setTimeout(() => {
                setRecentlyPaid(prev => prev.filter(id => id !== userId));
            }, 2000);

        } catch (error) {
            console.error("Failed to update fee", error);
            // Optionally show toast/error
        }
    };

    const getGroupCount = (groupId: string) => {
        if (groupId === 'all') return allEligibleUsers.length;
        const group = groups.find(g => g.id === groupId);
        return group ? group.memberIds.filter(mid => allEligibleUsers.some(u => u.id === mid)).length : 0;
    };

    // Pending Count for Badge
    const pendingCount = currentGroupUsers.filter(u => {
        const f = displayedFees.find(fee => fee.userId === u.id);
        return (f?.status || 'pending') !== 'paid';
    }).length;

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
            {/* Header / Month Navigator */}
            <div className="mb-8">
                <div className="flex items-center justify-between">
                    <button
                        onClick={() => changeMonth(-1)}
                        className="h-10 w-10 flex items-center justify-center hover:bg-muted/50 rounded-full transition-all text-muted-foreground hover:text-foreground active:scale-95"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <div className="flex flex-col items-center">
                        <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-1">Monthly Billing</span>
                        <h2 className="text-xl font-bold tracking-tight text-foreground">{monthName}</h2>
                    </div>
                    <button
                        onClick={() => changeMonth(1)}
                        className="h-10 w-10 flex items-center justify-center hover:bg-muted/50 rounded-full transition-all text-muted-foreground hover:text-foreground active:scale-95"
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>
            </div>

            <section>
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-4">Collection Status</p>
                <div className="grid grid-cols-2 gap-4 mb-6">
                    {/* Collected Card */}
                    <div className="card p-5 space-y-4 hover:shadow-md transition-all">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                            <Wallet size={20} />
                        </div>
                        <div>
                            <p className="text-xl font-bold tracking-tight text-foreground leading-none mb-1.5">
                                {totalCollected.toLocaleString('de-DE', { minimumFractionDigits: 2 })} KM
                            </p>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Collected</p>
                        </div>
                    </div>

                    {/* Outstanding Card */}
                    <div className={cn(
                        "card p-5 space-y-4 hover:shadow-md transition-all",
                        totalPending > 0 ? "border-red-500/20 bg-red-50/5" : "border-green-500/20 bg-green-50/5"
                    )}>
                        <div className={cn(
                            "h-10 w-10 rounded-xl flex items-center justify-center",
                            totalPending > 0 ? "bg-red-500/10 text-red-600" : "bg-green-500/10 text-green-600"
                        )}>
                            <Clock size={20} />
                        </div>
                        <div>
                            <p className={cn(
                                "text-xl font-bold tracking-tight leading-none mb-1.5",
                                totalPending > 0 ? "text-red-600" : "text-green-600"
                            )}>
                                {totalPending.toLocaleString('de-DE', { minimumFractionDigits: 2 })} KM
                            </p>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Outstanding</p>
                        </div>
                    </div>
                </div>

                {/* Combined Progress Summary */}
                <div className="card p-5 bg-muted/5 border-dashed">
                    <div className="flex justify-between items-end mb-4">
                        <div className="space-y-1">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Target Revenue</p>
                            <p className="text-sm font-bold text-foreground">
                                {totalExpected.toLocaleString('de-DE', { minimumFractionDigits: 2 })} KM
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1.5">Progress</p>
                            <div className={cn(
                                "text-[10px] font-bold px-2 py-0.5 rounded-full ring-1",
                                totalPending === 0 ? "bg-green-500/10 text-green-600 ring-green-600/10" : "bg-primary/10 text-primary ring-primary/10"
                            )}>
                                {Math.round(progressPercentage)}%
                            </div>
                        </div>
                    </div>
                    <div className="h-2 w-full bg-muted/20 rounded-full overflow-hidden">
                        <div
                            className={cn(
                                "h-full transition-all duration-1000 ease-out",
                                totalPending === 0 ? "bg-green-500" : "bg-primary shadow-[0_0_12px_rgba(var(--primary),0.3)]"
                            )}
                            style={{ width: `${progressPercentage}%` }}
                        />
                    </div>
                </div>
            </section>

            {/* Filters - Simplified */}
            <div className="space-y-4">
                {/* Group Tabs (Primary) */}
                <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar -mx-4 px-4">
                    <button
                        onClick={() => setSelectedGroupId('all')}
                        className={cn(
                            "px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border",
                            selectedGroupId === 'all'
                                ? "bg-foreground text-background border-foreground shadow-md"
                                : "bg-card text-muted-foreground border-border hover:border-foreground/20"
                        )}
                    >
                        All <span className="ml-1 opacity-60">{getGroupCount('all')}</span>
                    </button>
                    {groups.map(group => (
                        <button
                            key={group.id}
                            onClick={() => setSelectedGroupId(group.id)}
                            className={cn(
                                "px-5 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all border",
                                selectedGroupId === group.id
                                    ? "bg-foreground text-background border-foreground shadow-md"
                                    : "bg-card text-muted-foreground border-border hover:border-foreground/20"
                            )}
                        >
                            {group.name} <span className="ml-1 opacity-60">{getGroupCount(group.id)}</span>
                        </button>
                    ))}
                </div>

                {/* Status Filters (Segmented Control) - Inline & Full Width */}
                {totalPending > 0 && (
                    <div className="bg-muted/30 p-1 rounded-2xl border border-border/40 flex w-full gap-1">
                        <button
                            onClick={() => setStatusFilter('all')}
                            className={cn(
                                "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all text-center",
                                statusFilter === 'all'
                                    ? "bg-background text-foreground shadow-sm ring-1 ring-black/5"
                                    : "text-muted-foreground hover:bg-background/40"
                            )}
                        >
                            All
                        </button>
                        <button
                            onClick={() => setStatusFilter('pending')}
                            className={cn(
                                "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 hover:bg-background/40",
                                statusFilter === 'pending'
                                    ? "bg-background text-red-600 shadow-sm ring-1 ring-black/5"
                                    : "text-muted-foreground hover:text-red-600"
                            )}
                        >
                            <span>Pending</span>
                            <span className="bg-red-500/10 text-red-600 px-2 py-0.5 rounded-full text-[9px] leading-none min-w-[1.25rem] flex items-center justify-center ring-1 ring-red-600/10">
                                {pendingCount}
                            </span>
                        </button>
                        <button
                            onClick={() => setStatusFilter('paid')}
                            className={cn(
                                "flex-1 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all text-center hover:bg-background/40",
                                statusFilter === 'paid'
                                    ? "bg-background text-green-600 shadow-sm ring-1 ring-black/5"
                                    : "text-muted-foreground hover:text-green-600"
                            )}
                        >
                            Paid
                        </button>
                    </div>
                )}
            </div>

            {/* Member List */}
            <div className="space-y-3">
                {paginatedUsers.map(user => {
                    const fee = displayedFees.find(f => f.userId === user.id);
                    const isPaid = fee?.status === 'paid';
                    const justPaid = recentlyPaid.includes(user.id);

                    return (
                        <div
                            key={user.id}
                            className={cn(
                                "card flex items-center justify-between transition-all p-5",
                                isPaid ? "opacity-60 grayscale-[40%]" : "border-red-500/30 shadow-md ring-1 ring-red-500/5 bg-red-50/5"
                            )}
                        >
                            <Link href={`/members/${user.id}`} className="flex items-center gap-3 flex-1 no-underline group/info">
                                <div className={cn(
                                    "h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300",
                                    isPaid ? "bg-muted text-muted-foreground" : "bg-red-500/10 text-red-600 group-hover/info:scale-105"
                                )}>
                                    {user.name.charAt(0)}
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-base leading-tight group-hover/info:text-primary transition-colors">
                                        {user.name}
                                    </p>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">{user.groupName}</p>
                                </div>
                            </Link>

                            {/* Actions - Fixed width container */}
                            <div className="flex justify-end pr-1">
                                {isPaid ? (
                                    <button
                                        onClick={() => togglePaid(user.id)}
                                        className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-green-600 bg-green-500/10 text-[10px] font-bold uppercase tracking-widest transition-all ring-1 ring-green-600/10"
                                    >
                                        {justPaid ? <span className="animate-pulse">Saved!</span> : (
                                            <>
                                                <Check size={12} strokeWidth={3} />
                                                <span>Paid</span>
                                            </>
                                        )}
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => togglePaid(user.id)}
                                        className="px-4 py-2 rounded-full bg-foreground text-background font-bold text-[10px] uppercase tracking-widest shadow-lg shadow-black/10 active:scale-95 transition-all"
                                    >
                                        Mark Paid
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}

                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="card p-3 flex justify-between items-center bg-muted/10 border-dashed anim-fade-in-up">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="h-10 w-10 rounded-xl bg-background border flex items-center justify-center text-muted-foreground disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm active:scale-95"
                        >
                            <ChevronLeft size={20} />
                        </button>

                        <div className="text-center">
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-0.5">Page</p>
                            <p className="text-sm font-black tracking-tight">{currentPage} <span className="text-muted-foreground/40 mx-1">/</span> {totalPages}</p>
                        </div>

                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="h-10 w-10 rounded-xl bg-background border flex items-center justify-center text-muted-foreground disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm active:scale-95"
                        >
                            <ChevronRight size={20} />
                        </button>
                    </div>
                )}

                {filteredUsers.length === 0 && (
                    <div className="text-center py-16 px-6">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle className="text-muted-foreground/40" size={32} />
                        </div>
                        <p className="font-semibold text-muted-foreground">{totalPending === 0 ? "All payments collected!" : "No members found."}</p>
                        {totalPending > 0 && (
                            <button onClick={() => { setStatusFilter('all'); setSelectedGroupId('all'); }} className="text-sm font-bold text-primary mt-6 hover:underline">
                                Reset Filters
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

function SalaryView() {
    const { data: paychecks = [], isLoading } = usePaychecks();

    if (isLoading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    const currentYear = new Date().getFullYear().toString();
    const totalEarned = paychecks
        .filter(p => p.month.includes(currentYear))
        .reduce((acc, p) => acc + p.amount, 0);

    return (
        <div className="animate-in fade-in slide-in-from-left-4 duration-300 space-y-8">
            <div className="card bg-primary text-primary-foreground border-none shadow-xl p-8 flex flex-col justify-between min-h-[160px]">
                <div>
                    <p className="text-primary-foreground/70 text-[10px] font-bold uppercase tracking-[0.2em] mb-4">Total Earned (YTD)</p>
                    <h2 className="text-4xl font-bold tracking-tight">KM {totalEarned.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</h2>
                </div>
                <div className="flex items-center gap-2 mt-4 text-[10px] font-bold uppercase tracking-widest bg-white/10 w-fit px-3 py-1.5 rounded-full ring-1 ring-white/10">
                    <ArrowUpRight size={14} />
                    <span>+12% from last year</span>
                </div>
            </div>

            <section className="space-y-4">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6">Recent Payslips</p>
                <div className="space-y-3">
                    {paychecks.map((paycheck) => (
                        <div key={paycheck.id} className="card flex justify-between items-center transition-all p-5">
                            <div className="flex items-center gap-3">
                                <div className={cn(
                                    "h-10 w-10 rounded-full flex items-center justify-center transition-transform duration-300",
                                    paycheck.status === 'paid' ? "bg-green-500/10 text-green-600" : "bg-yellow-500/10 text-yellow-600"
                                )}>
                                    {paycheck.status === 'paid' ? <CheckCircle size={20} /> : <Clock size={20} />}
                                </div>
                                <div className="space-y-0.5">
                                    <p className="font-bold text-base leading-tight">{paycheck.month}</p>
                                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{paycheck.date}</p>
                                </div>
                            </div>
                            <div className="text-right flex flex-col items-end gap-1.5">
                                <p className="font-bold text-base leading-none text-foreground">KM {paycheck.amount}</p>
                                <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-primary bg-primary/10 text-[9px] font-bold uppercase tracking-widest ring-1 ring-primary/10 hover:bg-primary/20 transition-all">
                                    <Download size={12} />
                                    <span>PDF</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
