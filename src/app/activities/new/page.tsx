"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCreateActivity } from "@/hooks/api/use-activities";
import { useGroups } from "@/hooks/api/use-groups";
import { Loader2 } from "lucide-react";

type ActivityType = 'training' | 'match' | 'event';

function NewActivityForm() {
    const router = useRouter();
    const { mutateAsync: createActivity, isPending: isSubmitting } = useCreateActivity();
    const { data: groups, isLoading: groupsLoading } = useGroups();
    const [isSuccess, setIsSuccess] = useState(false);

    // Form State
    const [type, setType] = useState<ActivityType>('training');
    const [title, setTitle] = useState('');
    const [groupId, setGroupId] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [time, setTime] = useState('18:00');
    const [location, setLocation] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await createActivity({
                type,
                title,
                groupId,
                date,
                time,
                location
            });

            setIsSuccess(true);

            // Redirect after success animation
            setTimeout(() => {
                router.push('/activities');
                router.refresh();
            }, 1500);
        } catch (error) {
            console.error("Failed to create activity", error);
        }
    };

    const getTitlePlaceholder = () => {
        switch (type) {
            case 'match': return "e.g. vs Red Dragons";
            case 'event': return "e.g. Team Meeting";
            default: return "e.g. Endurance Training";
        }
    };

    if (isSuccess) {
        return (
            <main className="h-screen flex flex-col items-center justify-center p-6 bg-background">
                <div className="h-32 w-32 rounded-full bg-primary/10 flex items-center justify-center mb-6 animate-in zoom-in duration-300">
                    <Check size={64} className="text-primary animate-in fade-in duration-500" strokeWidth={3} />
                </div>
                <h1 className="text-2xl font-bold mb-2 animate-in slide-in-from-bottom-4 duration-500 delay-100">Scheduled!</h1>
                <p className="text-muted-foreground animate-in slide-in-from-bottom-4 duration-500 delay-200">
                    Activity successfully created.
                </p>
            </main>
        );
    }

    return (
        <main className="container pb-32">
            {/* Header */}
            <header className="pt-12 pb-6">
                <div className="flex items-center gap-3">
                    <Link href="/activities" className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted/50 transition-all text-muted-foreground hover:text-foreground active:scale-95">
                        <ArrowLeft size={24} />
                    </Link>
                    <div className="space-y-0.5">
                        <h1 className="text-xl font-bold tracking-tight">New Activity</h1>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Schedule a session</p>
                    </div>
                </div>
            </header>

            {/* Form Card */}
            <div className="card shadow-md">
                <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                    {/* BLOCK 1: WHAT */}
                    <div className="space-y-6">
                        {/* Segmented Control for Type */}
                        <div className="flex w-full rounded-2xl border border-border/40 p-1 bg-muted/20">
                            {(['training', 'match', 'event'] as ActivityType[]).map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => setType(t)}
                                    className={cn(
                                        "flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all",
                                        type === t
                                            ? "bg-background text-foreground shadow-sm ring-1 ring-black/5"
                                            : "text-muted-foreground hover:text-foreground hover:bg-background/40"
                                    )}
                                >
                                    {t}
                                </button>
                            ))}
                        </div>

                        {/* Title & Group */}
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Title</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder={getTitlePlaceholder()}
                                    className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">For Group</label>
                                <div className="relative">
                                    <select
                                        value={groupId}
                                        onChange={(e) => setGroupId(e.target.value)}
                                        className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all appearance-none font-medium text-foreground"
                                        disabled={groupsLoading}
                                        required
                                    >
                                        <option value="" disabled>Select a Group</option>
                                        {groups?.map(group => (
                                            <option key={group.id} value={group.id}>{group.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-border/40 w-full" />

                    {/* BLOCK 2: WHEN */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Date</label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-medium"
                                required
                            />
                            <p className="text-[9px] text-muted-foreground/40 mt-1 ml-1 uppercase tracking-widest">DD.MM.YYYY</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Time</label>
                            <input
                                type="time"
                                value={time}
                                onChange={(e) => setTime(e.target.value)}
                                className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-medium"
                                required
                            />
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="h-px bg-border/40 w-full" />

                    {/* BLOCK 3: WHERE */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Location</label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g. Main Field"
                            className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                            required
                        />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className={cn(
                                "w-full h-12 rounded-2xl font-bold uppercase text-[10px] tracking-[0.2em] flex items-center justify-center gap-2 transition-all shadow-lg",
                                isSubmitting
                                    ? "bg-muted text-muted-foreground cursor-not-allowed"
                                    : "bg-foreground text-background hover:opacity-90 active:scale-95 shadow-black/10"
                            )}
                        >
                            {isSubmitting ? "Creating..." : "Create Activity"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function NewActivityPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
            <NewActivityForm />
        </Suspense>
    );
}
