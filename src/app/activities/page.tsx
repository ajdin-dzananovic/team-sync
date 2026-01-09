"use client";

import Link from "next/link";
import { useState } from "react";
import { WeekCalendar } from "@/components/week-calendar";
import { MapPin, Clock, Trophy, Dumbbell, Plus, Calendar, CheckCircle, XCircle, Loader2, Eye, EyeOff, Power, PowerOff } from "lucide-react";
import { cn } from "@/lib/utils";
import { useActivities, useUpdateActivity } from "@/hooks/api/use-activities";
import { useGroups } from "@/hooks/api/use-groups";

export default function ActivitiesPage() {
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [showInactive, setShowInactive] = useState(false);
    const { data: activitiesData, isLoading, error } = useActivities(showInactive);
    const { data: groupsData } = useGroups();
    const updateActivity = useUpdateActivity();

    const activities = activitiesData?.filter(
        (a) => a.date === selectedDate.toISOString().split("T")[0]
    ) || [];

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
                    <p className="text-destructive font-bold mb-2">Error loading schedule</p>
                    <p className="text-sm text-muted-foreground mb-4">{(error as Error).message}</p>
                    <button onClick={() => window.location.reload()} className="text-sm font-bold text-primary hover:underline">Retry</button>
                </div>
            </main>
        );
    }

    const handleToggleActive = (e: React.MouseEvent, id: string, currentState: boolean) => {
        e.preventDefault();
        e.stopPropagation();
        updateActivity.mutate({ id, isActive: !currentState });
    };

    return (
        <main className="container pb-navigation min-h-screen bg-muted/5">
            <header className="pt-12 pb-10 space-y-4">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold mb-1 tracking-tight">Schedule</h1>
                        <p className="text-muted-foreground text-sm font-medium">Upcoming training and matches</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setShowInactive(!showInactive)}
                            className={cn(
                                "h-11 px-4 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2 ring-1",
                                showInactive
                                    ? "bg-primary text-primary-foreground ring-primary"
                                    : "bg-background text-muted-foreground ring-border hover:bg-muted/50"
                            )}
                        >
                            {showInactive ? <EyeOff size={14} /> : <Eye size={14} />}
                            {showInactive ? "Sakrij" : "Deaktivni"}
                        </button>
                        <Link href="/activities/new">
                            <button className="h-11 w-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg active:scale-95 transition-transform">
                                <Plus size={24} strokeWidth={2.5} />
                            </button>
                        </Link>
                    </div>
                </div>
                <WeekCalendar onSelectDate={setSelectedDate} />
            </header>

            <section className="space-y-4">
                <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4">
                    {selectedDate.toLocaleDateString("de-DE", { day: '2-digit', month: '2-digit', year: 'numeric' })}
                </h2>

                {activities.length === 0 ? (
                    /* ... empty state previously updated ... */
                    null
                ) : (
                    activities.map((activity) => (
                        <Link
                            href={`/activities/${activity.id}`}
                            key={activity.id}
                            className={cn("block no-underline", !activity.isActive && "opacity-60")}
                        >
                            <div className="card active:bg-card/80 transition-all hover:border-primary/20 hover:shadow-md cursor-pointer border-primary/5 relative overflow-hidden">
                                {!activity.isActive && (
                                    <div className="absolute top-0 right-0 bg-muted px-2 py-0.5 text-[8px] font-bold uppercase tracking-tighter text-muted-foreground">
                                        Deaktivno
                                    </div>
                                )}
                                <div className="flex justify-between items-start mb-6">
                                    <div>
                                        <h3 className="font-bold text-xl tracking-tight text-foreground mb-0.5">{activity.title}</h3>
                                        {activity.groupName && (
                                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{activity.groupName}</p>
                                        )}
                                        <div className="flex items-center gap-1.5 font-semibold text-primary/80 text-xs">
                                            <Clock size={14} />
                                            <span>{activity.time}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {activity.type === "match" ? (
                                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/10 text-red-600 text-[10px] font-bold uppercase tracking-wider">
                                                <Trophy size={14} />
                                                <span>Match</span>
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider">
                                                <Dumbbell size={14} />
                                                <span>Training</span>
                                            </div>
                                        )}
                                        <button
                                            onClick={(e) => handleToggleActive(e, activity.id, !!activity.isActive)}
                                            className={cn(
                                                "h-8 w-8 rounded-full flex items-center justify-center transition-all",
                                                activity.isActive
                                                    ? "text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                                                    : "text-primary hover:bg-primary/10"
                                            )}
                                        >
                                            {activity.isActive ? <PowerOff size={16} /> : <Power size={16} />}
                                        </button>
                                    </div>
                                </div>
                                <div className="flex flex-col gap-4">
                                    <div className="flex items-center gap-3 text-muted-foreground font-medium text-sm overflow-hidden">
                                        <div className="h-8 w-8 rounded-full bg-muted/30 flex items-center justify-center flex-shrink-0 text-muted-foreground/60">
                                            <MapPin size={16} />
                                        </div>
                                        <span className="truncate">{activity.location}</span>
                                    </div>

                                    <div className="pt-4 border-t border-border/40 mx-1">
                                        <div className="flex items-center gap-2">
                                            <div className="attendance-pill attendance-pill-green px-3 py-1 rounded-full ring-1 ring-green-600/10 text-[10px] font-bold uppercase tracking-tight">
                                                <span>{activity.attendees.length} Dolazi</span>
                                            </div>
                                            <div className="attendance-pill attendance-pill-red px-3 py-1 rounded-full ring-1 ring-red-600/10 text-[10px] font-bold uppercase tracking-tight">
                                                <span>
                                                    {(groupsData?.find(g => g.id === activity.groupId)?.memberIds.length || 0) - activity.attendees.length} Ne dolazi
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))
                )}
            </section>
        </main>
    );
}
