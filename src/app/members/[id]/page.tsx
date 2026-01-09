"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle, Clock, Calendar, Loader2, Edit2, Save, X } from "lucide-react";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import { useMember, useUpdateMember } from "@/hooks/api/use-members";
import { useGroups } from "@/hooks/api/use-groups";
import { useActivities } from "@/hooks/api/use-activities";
import { useFees } from "@/hooks/api/use-finances";
import { use, useState, useEffect } from "react";

export default function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { data: user, isLoading: userLoading, error: userError } = useMember(id);
    const { data: groups = [] } = useGroups();
    const { data: activities = [] } = useActivities();
    const { data: fees = [] } = useFees();

    const updateMember = useUpdateMember();
    const [isEditingGroups, setIsEditingGroups] = useState(false);
    const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);

    // Initialize selectedGroupIds when user data loads
    useEffect(() => {
        if (user?.groupIds) {
            setSelectedGroupIds(user.groupIds);
        }
    }, [user]);

    const handleToggleGroup = (groupId: string) => {
        setSelectedGroupIds(prev =>
            prev.includes(groupId)
                ? prev.filter(id => id !== groupId)
                : [...prev, groupId]
        );
    };

    const handleSaveGroups = () => {
        if (!user) return;
        updateMember.mutate({ id: user.id, groupIds: selectedGroupIds }, {
            onSuccess: () => setIsEditingGroups(false)
        });
    };

    if (userLoading) {
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
            </main>
        );
    }

    if (userError || !user) {
        if (!user && !userError) notFound();
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-destructive font-bold mb-2">Error loading profile</p>
                    <button onClick={() => window.location.reload()} className="text-sm font-bold text-primary hover:underline">Retry</button>
                </div>
            </main>
        );
    }

    // Logic: Find activities where user is an attendee
    const participatedActivities = activities.filter(a => a.attendees.includes(user.id));

    // Attendance Rate (Mock logic simplified: attended / total activities)
    // In reality, should be attended / (activities for their group)
    // Let's improve logic: Total activities for their group
    const groupActivities = activities.filter(a => a.groupId === (user as any).groupId || !a.groupId); // Assuming user has groupId (it's not in User type explicitly but mock had it in logic via MOCK_USERS record but type definition shows groupName?)
    // Wait, User Type has `groupName` but not `groupId`?
    // Let's check Type Definition in src/types/index.ts
    // export type User = { ... groupName?: string; ... }
    // It seems mock data didn't have groupId on User, but Group had memberIds.
    // So to find "Total Activities", I should check which group has this member.
    // For now, let's stick to the mock logic: "totalCount = userActivities.length" (all activities?)
    // The previous code said: "userActivities = MOCK_ACTIVITIES.filter(a => true)"
    // So it was comparing against ALL activities. I'll stick to that for parity.
    const attendedCount = participatedActivities.length;
    const totalCount = activities.length;
    const attendanceRate = totalCount > 0 ? Math.round((attendedCount / totalCount) * 100) : 0;

    // Get Fees
    const userFees = fees.filter(f => f.userId === user.id);

    return (
        <main className="container pb-navigation min-h-screen bg-muted/5">
            <header className="pt-12 pb-10">
                <div className="flex items-center gap-3 mb-8">
                    <Link href="/groups" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted/50 active:scale-95 transition-all text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={24} />
                    </Link>
                    <h1 className="text-xl font-bold tracking-tight">Member Profile</h1>
                </div>

                <div className="flex flex-col items-center mb-10">
                    <div className="h-24 w-24 rounded-full bg-primary/10 text-primary flex items-center justify-center text-4xl font-bold mb-4 ring-1 ring-primary/20 shadow-xl shadow-primary/5">
                        {user.name.charAt(0)}
                    </div>
                    <h2 className="text-2xl font-bold tracking-tight">{user.name}</h2>

                    <div className="mt-2 flex flex-col items-center gap-2">
                        {isEditingGroups ? (
                            <div className="w-full max-w-sm space-y-3 animate-in fade-in zoom-in duration-200">
                                <div className="card p-4 space-y-2 max-h-64 overflow-y-auto">
                                    {groups.map(g => (
                                        <label key={g.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-muted/50 cursor-pointer transition-colors">
                                            <input
                                                type="checkbox"
                                                checked={selectedGroupIds.includes(g.id)}
                                                onChange={() => handleToggleGroup(g.id)}
                                                className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                                            />
                                            <span className="text-sm font-medium">{g.name}</span>
                                        </label>
                                    ))}
                                </div>
                                <div className="flex items-center justify-center gap-2">
                                    <button
                                        onClick={handleSaveGroups}
                                        disabled={updateMember.isPending}
                                        className="h-8 px-4 rounded-full bg-primary text-primary-foreground flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors text-xs font-bold uppercase tracking-wide"
                                    >
                                        {updateMember.isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                                        <span>Save</span>
                                    </button>
                                    <button
                                        onClick={() => { setIsEditingGroups(false); setSelectedGroupIds(user.groupIds || []); }}
                                        className="h-8 px-4 rounded-full bg-muted text-muted-foreground flex items-center justify-center gap-2 hover:bg-muted/80 transition-colors text-xs font-bold uppercase tracking-wide"
                                    >
                                        <X size={14} />
                                        <span>Cancel</span>
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2 group cursor-pointer" onClick={() => setIsEditingGroups(true)}>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">
                                    {user.groupNames && user.groupNames.length > 0 ? user.groupNames.join(', ') : 'No Groups'}
                                </p>
                                <Edit2 size={12} className="text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="card text-center p-5 bg-primary/5 border-primary/20 shadow-primary/5">
                        <p className="text-2xl font-bold tracking-tight text-primary mb-1">{attendanceRate}%</p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Attendance</p>
                    </div>
                    <div className="card text-center p-5">
                        <p className="text-2xl font-bold tracking-tight text-foreground mb-1">{userFees.filter(f => f.status === 'pending').length}</p>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Pending Fees</p>
                    </div>
                </div>
            </header>

            <section className="space-y-8">
                {/* Activities Section */}
                <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6">Recent Activities</p>
                    <div className="space-y-4">
                        {activities.length === 0 ? (
                            <div className="card py-12 flex flex-col items-center text-center space-y-4">
                                <div className="h-16 w-16 rounded-full bg-muted/30 flex items-center justify-center">
                                    <Calendar size={32} className="text-muted-foreground/50" />
                                </div>
                                <div>
                                    <p className="font-bold text-lg">No activities scheduled</p>
                                    <p className="text-muted-foreground text-sm">Add this member to activities.</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {activities.map((activity) => {
                                    const isAttending = activity.attendees.includes(user.id);
                                    return (
                                        <Link href={`/activities/${activity.id}`} key={activity.id} className="block no-underline">
                                            <div className="card active:bg-muted/5 transition-all hover:shadow-md cursor-pointer group p-5">
                                                <div className="flex justify-between items-start mb-4">
                                                    <h4 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors pr-2 leading-tight">{activity.title}</h4>
                                                    <div className={cn(
                                                        "flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ring-1",
                                                        activity.type === "match" ? "bg-red-500/10 text-red-600 ring-red-600/10" : "bg-primary/10 text-primary ring-primary/10"
                                                    )}>
                                                        <span>{activity.type === "match" ? "Match" : "Training"}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center gap-1.5 text-muted-foreground">
                                                        <Clock size={16} className="text-muted-foreground/50" />
                                                        <span className="text-xs font-medium">{activity.time}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-muted-foreground border-l border-border/50 pl-4">
                                                        <Calendar size={16} className="text-muted-foreground/50" />
                                                        <span className="text-xs font-medium">{activity.date}</span>
                                                    </div>
                                                    {isAttending && (
                                                        <div className="ml-auto flex items-center gap-1.5 bg-green-500/10 text-green-600 px-2.5 py-1 rounded-full ring-1 ring-green-600/10">
                                                            <CheckCircle size={12} strokeWidth={3} />
                                                            <span className="text-[9px] font-bold uppercase tracking-widest">Attending</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </>
                        )}
                    </div>
                </div>

                {/* Membership Fees Section */}
                <div>
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6">Membership Fees</p>
                    <div className="space-y-4">
                        {userFees.length === 0 ? (
                            <div className="text-center py-6 text-muted-foreground italic">No fee records found.</div>
                        ) : (
                            userFees.map(fee => (
                                <div key={fee.id} className="card flex justify-between items-center p-5">
                                    <div className="space-y-0.5">
                                        <p className="font-bold text-base leading-tight">{fee.month}</p>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
                                            {fee.status === 'paid' ? `Paid • ${fee.datePaid}` : 'Outstanding'}
                                        </p>
                                    </div>
                                    <div className="flex flex-col items-end gap-1.5">
                                        <span className="font-bold text-base leading-none text-foreground">KM {fee.amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })}</span>
                                        <div className={cn(
                                            "flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-widest ring-1",
                                            fee.status === 'paid' ? "bg-green-500/10 text-green-600 ring-green-600/10" : "bg-red-500/10 text-red-600 ring-red-600/10"
                                        )}>
                                            {fee.status === 'paid' ? <CheckCircle size={10} strokeWidth={3} /> : <Clock size={10} strokeWidth={3} />}
                                            <span>{fee.status}</span>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}
