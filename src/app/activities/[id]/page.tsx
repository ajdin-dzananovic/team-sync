"use client";

import Link from "next/link";
import { ArrowLeft, Clock, MapPin, CheckCircle, Loader2 } from "lucide-react";
import { notFound } from "next/navigation";
import { cn } from "@/lib/utils";
import { useActivity, useUpdateActivity } from "@/hooks/api/use-activities";
import { useGroups } from "@/hooks/api/use-groups";
import { useMembers } from "@/hooks/api/use-members";
import { use } from "react";

export default function ActivityDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { data: activity, isLoading: activityLoading, error: activityError } = useActivity(id);
    const { data: groups = [], isLoading: groupsLoading } = useGroups();
    const { data: members = [], isLoading: membersLoading } = useMembers();
    const updateActivity = useUpdateActivity();

    const isLoading = activityLoading || groupsLoading || membersLoading;

    if (isLoading) {
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <Loader2 className="animate-spin text-primary" size={32} />
            </main>
        );
    }

    if (activityError || !activity) {
        if (!activity && !activityError) notFound();
        return (
            <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
                <div className="text-center">
                    <p className="text-destructive font-bold mb-2">Error loading activity</p>
                    <button onClick={() => window.location.reload()} className="text-sm font-bold text-primary hover:underline">Retry</button>
                </div>
            </main>
        );
    }

    const group = groups.find((g) => g.id === activity.groupId);
    if (!group) return <div className="p-8 text-center text-muted-foreground">Group data missing</div>;

    // Get all potential members from the group
    // Assuming group.memberIds exists and is correct. If not, filtered by api/members?groupId=...
    const allMembers = members.filter(u => group.memberIds.includes(u.id));

    return (
        <main className="container pb-navigation min-h-screen bg-muted/5">
            <header className="pt-12 pb-10">
                <div className="flex items-center gap-3 mb-8">
                    <Link href="/activities" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted/50 active:scale-95 transition-all text-muted-foreground hover:text-foreground">
                        <ArrowLeft size={24} />
                    </Link>
                    <h1 className="text-xl font-bold tracking-tight">Activity Details</h1>
                </div>

                <div className="card p-8 mb-10 shadow-lg border-none bg-foreground text-background">
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            {activity.groupName && (
                                <Link href={`/groups/${activity.groupId}`} className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1 hover:text-primary transition-colors inline-flex items-center gap-1 group/link">
                                    {activity.groupName}
                                    <ArrowLeft size={10} className="rotate-180 opacity-0 -ml-2 group-hover/link:opacity-100 group-hover/link:ml-0 transition-all" />
                                </Link>
                            )}
                            <h2 className="text-3xl font-bold mb-3 tracking-tight">{activity.title}</h2>
                            <div className={cn(
                                "inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ring-1",
                                activity.type === "match" ? "bg-red-500/10 text-red-400 ring-red-400/20" : "bg-primary/20 text-primary-foreground ring-primary-foreground/20"
                            )}>
                                {activity.type}
                            </div>
                        </div>
                        <div className="text-right bg-white/10 p-4 rounded-2xl min-w-[80px] ring-1 ring-white/10">
                            <div className="text-3xl font-bold leading-none mb-1">
                                {new Date(activity.date).getDate()}
                            </div>
                            <div className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                                {new Date(activity.date).toLocaleDateString('en-US', { month: 'short' })}
                            </div>
                        </div>
                    </div>

                    <div className="flex gap-6 items-center">
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                                <Clock size={16} className="text-white/60" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">{activity.time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-white/10 flex items-center justify-center">
                                <MapPin size={16} className="text-white/60" />
                            </div>
                            <span className="text-[10px] font-bold uppercase tracking-widest opacity-80">{activity.location}</span>
                        </div>
                    </div>
                </div>
            </header>

            <section>
                <div className="flex justify-between items-center mb-6">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Attendance</p>
                    <div className="bg-muted/30 px-3 py-1.5 rounded-full ring-1 ring-border/50">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-foreground/80">
                            {activity.attendees.length} / {allMembers.length} Present
                        </span>
                    </div>
                </div>

                <div className="grid gap-4">
                    {allMembers.map((member) => {
                        const isPresent = activity.attendees.includes(member.id);

                        const handleToggleAttendance = () => {
                            const newAttendees = isPresent
                                ? activity.attendees.filter(id => id !== member.id)
                                : [...activity.attendees, member.id];

                            updateActivity.mutate({ id: activity.id, attendeeIds: newAttendees });
                        };

                        return (
                            <div key={member.id} className="card flex items-center justify-between p-4 active:bg-muted/5 transition-all group">
                                <Link href={`/members/${member.id}`} className="flex items-center gap-4 flex-1 no-underline group/info">
                                    <div className="h-10 w-10 rounded-full bg-muted/30 flex items-center justify-center font-bold text-sm text-muted-foreground group-hover/info:text-primary transition-colors">
                                        {member.name.charAt(0)}
                                    </div>
                                    <div>
                                        <p className="font-bold text-base leading-tight text-foreground group-hover/info:text-primary transition-colors">{member.name}</p>
                                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mt-0.5">{member.role}</p>
                                    </div>
                                </Link>

                                <button
                                    onClick={handleToggleAttendance}
                                    disabled={updateActivity.isPending}
                                    className={cn(
                                        "h-10 w-10 flex items-center justify-center rounded-full transition-all active:scale-95 shadow-sm",
                                        isPresent
                                            ? "bg-green-500/10 text-green-600 ring-1 ring-green-600/10 hover:bg-green-500/20"
                                            : "bg-muted text-muted-foreground/30 ring-1 ring-border/50 hover:bg-muted/50 hover:text-muted-foreground",
                                        updateActivity.isPending && "opacity-50 cursor-not-allowed"
                                    )}
                                >
                                    {updateActivity.isPending ? (
                                        <Loader2 size={16} className="animate-spin" />
                                    ) : (
                                        isPresent ? <CheckCircle size={20} strokeWidth={3} /> : <div className="h-5 w-5 rounded-full border-2 border-current opacity-30" />
                                    )}
                                </button>
                            </div>
                        );
                    })}
                    {allMembers.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground italic">No members found in this group.</div>
                    )}
                </div>
            </section>
        </main>
    );
}
