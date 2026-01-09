"use client";

import { Calendar, Users, Wallet, MapPin, Clock, Trophy, Dumbbell, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useActivities } from "@/hooks/api/use-activities";
import { useFees } from "@/hooks/api/use-finances";
import { useMembers } from "@/hooks/api/use-members";
import { useGroups } from "@/hooks/api/use-groups";

export default function Home() {
  const { data: activities = [], isLoading: activitiesLoading } = useActivities();
  const { data: fees = [], isLoading: feesLoading } = useFees();
  const { data: members = [], isLoading: membersLoading } = useMembers(); // Fetch all members
  const { data: groups = [], isLoading: groupsLoading } = useGroups();

  const isLoading = activitiesLoading || feesLoading || membersLoading || groupsLoading;

  if (isLoading) {
    return (
      <main className="container pb-navigation min-h-screen bg-muted/5 flex items-center justify-center">
        <Loader2 className="animate-spin text-primary" size={32} />
      </main>
    );
  }

  // Get next training/match
  const today = new Date().toISOString().split('T')[0];
  const nextActivity = activities
    .filter(a => a.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))[0];

  const group = nextActivity ? groups.find(g => g.id === nextActivity.groupId) : null;
  // If we can't find group by ID, fallback to 0 or manual check if group object has memberIds
  // Assuming Group Type has memberIds as per recent edits
  const totalGroupMembers = group ? group.memberIds.length : 0;
  const comingCount = nextActivity ? nextActivity.attendees.length : 0;
  const notComingCount = Math.max(0, totalGroupMembers - comingCount);

  // Calculate Finance Summary
  const outstandingFees = fees
    .filter(f => f.status === 'pending')
    .reduce((sum, f) => sum + f.amount, 0);

  // Calculate Team Summary
  const totalMembers = members.filter(u => u.role === 'player').length;

  return (
    <main className="container pb-navigation min-h-screen bg-muted/5">
      <header className="pt-12 pb-10 text-center">
        <h1 className="text-3xl font-bold tracking-tight mb-1">Good morning</h1>
        <p className="text-muted-foreground font-medium text-sm">Here is what's happening today.</p>
      </header>

      <div className="space-y-8">
        {/* Hero Card - Next Activity */}
        <section>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6">Upcoming</p>
          {nextActivity ? (
            <Link href={`/activities/${nextActivity.id}`} className="block no-underline">
              <div className="card border-primary/10 shadow-sm transition-all hover:shadow-md hover:border-primary/20 cursor-pointer">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight mb-0.5">{nextActivity.title}</h3>
                    {nextActivity.groupName && (
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-1">{nextActivity.groupName}</p>
                    )}
                    <p className="text-sm font-semibold text-primary">
                      {nextActivity.date === today ? "Today" : nextActivity.date}
                    </p>
                  </div>
                  {nextActivity.type === "match" ? (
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
                </div>

                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 text-muted-foreground/80 font-medium text-sm overflow-hidden">
                      <div className="h-8 w-8 rounded-full bg-muted/30 flex items-center justify-center flex-shrink-0">
                        <Clock size={16} />
                      </div>
                      <span className="truncate">{nextActivity.time}</span>
                    </div>
                    <div className="flex items-center gap-3 text-muted-foreground/80 font-medium text-sm overflow-hidden">
                      <div className="h-8 w-8 rounded-full bg-muted/30 flex items-center justify-center flex-shrink-0">
                        <MapPin size={16} />
                      </div>
                      <span className="truncate">{nextActivity.location}</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-border/40 mx-3">
                    <div className="flex items-center gap-2 pt-1">
                      <div className="attendance-pill attendance-pill-green px-3.5 py-1.5 rounded-full ring-1 ring-green-600/10">
                        <span>{comingCount} Dolazi</span>
                      </div>
                      <div className="attendance-pill attendance-pill-red px-3.5 py-1.5 rounded-full ring-1 ring-red-600/10">
                        <span>{notComingCount} Ne dolazi</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ) : (
            <div className="card py-8 text-center bg-muted/20 border-dashed">
              <p className="text-muted-foreground font-medium">No upcoming activities</p>
            </div>
          )}
        </section>

        {/* Summary Cards */}
        <section>
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em] mb-6">Statistics</p>
          <div className="grid grid-cols-2 gap-4">
            <Link href="/finances" className="block no-underline h-full">
              <div className="card flex flex-col justify-between p-5 h-full hover:bg-muted/5 transition-all group cursor-pointer hover:shadow-md relative">
                <div className={cn(
                  "h-10 w-10 rounded-xl flex items-center justify-center mb-4 group-hover:scale-105 transition-transform",
                  outstandingFees > 0 ? "bg-red-500/10 text-red-600" : "bg-green-500/10 text-green-600"
                )}>
                  <Wallet size={24} />
                </div>
                {outstandingFees > 0 && (
                  <div className="absolute top-5 right-5 h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                )}
                <div>
                  <p className={cn("text-2xl font-bold leading-none mb-1.5", outstandingFees > 0 ? "text-red-600" : "text-foreground")}>
                    {outstandingFees.toLocaleString('de-DE', { minimumFractionDigits: 2 })} KM
                  </p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-tight">Outstanding</p>
                </div>
              </div>
            </Link>

            <Link href="/groups" className="block no-underline h-full">
              <div className="card flex flex-col justify-between p-5 h-full hover:bg-muted/5 transition-all group cursor-pointer hover:shadow-md">
                <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Users size={24} />
                </div>
                <div>
                  <p className="text-2xl font-bold leading-none mb-1.5 text-foreground">{totalMembers}</p>
                  <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest leading-tight">
                    Active Members
                  </p>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* Recent Activity */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-[0.2em]">Recent Activity</p>
          </div>
          <div className="card bg-transparent border-dashed border-2 border-muted/40 py-4 min-h-[70px] flex flex-col items-center justify-center gap-1.5 shadow-none">
            <div className="h-7 w-7 rounded-full bg-muted/10 flex items-center justify-center text-muted-foreground/30">
              <Calendar size={16} />
            </div>
            <p className="text-muted-foreground/50 text-[10px] font-semibold tracking-tight">No recent activity</p>
          </div>
        </section>
      </div>
    </main>
  );
}
