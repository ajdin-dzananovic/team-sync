"use client";

import { ArrowLeft, Users, Clock, Info, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCreateGroup } from "@/hooks/api/use-groups";

export default function NewGroupPage() {
    const router = useRouter();
    const { mutateAsync: createGroup, isPending: isSubmitting } = useCreateGroup();
    const [isSuccess, setIsSuccess] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [schedule, setSchedule] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await createGroup({
                name,
                schedule
            });

            setIsSuccess(true);

            // Redirect after success animation
            setTimeout(() => {
                router.push('/groups');
                router.refresh();
            }, 1500);
        } catch (error) {
            console.error(error);
        }
    };

    if (isSuccess) {
        return (
            <main className="h-screen flex flex-col items-center justify-center p-6 bg-background">
                <div className="h-32 w-32 rounded-full bg-primary/10 flex items-center justify-center mb-6 animate-in zoom-in duration-300">
                    <Users size={64} className="text-primary animate-in fade-in duration-500" strokeWidth={3} />
                </div>
                <h1 className="text-2xl font-bold mb-2 animate-in slide-in-from-bottom-4 duration-500 delay-100">Group Created!</h1>
                <p className="text-muted-foreground animate-in slide-in-from-bottom-4 duration-500 delay-200">
                    {name} is ready for action.
                </p>
            </main>
        );
    }

    return (
        <main className="container pb-40">
            {/* Header */}
            <header className="pt-12 pb-10">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => router.back()}
                        className="h-10 w-10 flex items-center justify-center rounded-full hover:bg-muted/50 transition-all text-muted-foreground hover:text-foreground active:scale-95"
                    >
                        <ArrowLeft size={24} />
                    </button>
                    <div className="space-y-0.5">
                        <h1 className="text-xl font-bold tracking-tight">Create Group</h1>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Setup a new squad</p>
                    </div>
                </div>
            </header>

            {/* Form Card */}
            <div className="card shadow-md">
                <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                    <div className="space-y-6">
                        {/* Group Name */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Group Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Senior Team"
                                className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                                required
                            />
                        </div>

                        {/* Schedule */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Default Schedule</label>
                            <div className="relative">
                                <input
                                    type="text"
                                    value={schedule}
                                    onChange={(e) => setSchedule(e.target.value)}
                                    placeholder="e.g. Mon, Wed 20:00"
                                    className="w-full h-12 px-4 pl-12 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                                    required
                                />
                                <Clock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 pointer-events-none" />
                            </div>
                            <div className="flex items-center gap-1.5 mt-2 ml-1">
                                <Info size={12} className="text-muted-foreground/60" />
                                <p className="text-[10px] text-muted-foreground/60 font-medium">
                                    Helps pre-fill activity details.
                                </p>
                            </div>
                        </div>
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
                            {isSubmitting ? "Creating..." : "Create Group"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}
