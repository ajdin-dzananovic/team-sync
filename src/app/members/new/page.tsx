"use client";

import { ArrowLeft, Check, Loader2 } from "lucide-react";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useCreateMember } from "@/hooks/api/use-members";
import { useGroups } from "@/hooks/api/use-groups";

function NewMemberForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const preselectedGroupId = searchParams.get('groupId') || '';

    const { mutateAsync: createMember, isPending: isSubmitting } = useCreateMember();
    const { data: groups, isLoading: groupsLoading } = useGroups();

    const [isSuccess, setIsSuccess] = useState(false);

    // Form State
    const [name, setName] = useState('');
    const [groupId, setGroupId] = useState(preselectedGroupId || '');
    const [contact, setContact] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await createMember({
                name,
                role: 'player',
                groupIds: groupId ? [groupId] : [], // Convert single selection to array
            });

            setIsSuccess(true);

            setTimeout(() => {
                if (preselectedGroupId) {
                    router.push(`/groups/${preselectedGroupId}`);
                } else {
                    router.push('/groups');
                }
                router.refresh();
            }, 1500);

        } catch (error) {
            console.error(error);
            alert("Failed to create member");
        }
    };

    if (isSuccess) {
        return (
            <main className="h-screen flex flex-col items-center justify-center p-6 bg-background">
                <div className="h-32 w-32 rounded-full bg-primary/10 flex items-center justify-center mb-6 animate-in zoom-in duration-300">
                    <Check size={64} className="text-primary animate-in fade-in duration-500" strokeWidth={3} />
                </div>
                <h1 className="text-2xl font-bold mb-2 animate-in slide-in-from-bottom-4 duration-500 delay-100">Member Added!</h1>
                <p className="text-muted-foreground animate-in slide-in-from-bottom-4 duration-500 delay-200">
                    {name} is now part of the team.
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
                        <h1 className="text-xl font-bold tracking-tight">Add Member</h1>
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Onboard a new player</p>
                    </div>
                </div>
            </header>

            {/* Form Card */}
            <div className="card shadow-md">
                <form onSubmit={handleSubmit} className="flex flex-col gap-8">
                    <div className="space-y-6">
                        {/* Full Name */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Full Name</label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="e.g. Michael Jordan"
                                className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                                required
                            />
                        </div>

                        {/* Group Selection */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Assign Group</label>
                            <div className="relative">
                                <select
                                    value={groupId}
                                    onChange={(e) => setGroupId(e.target.value)}
                                    className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all appearance-none font-medium text-foreground"
                                    required
                                    disabled={groupsLoading}
                                >
                                    <option value="" disabled>Select a group</option>
                                    {groups?.map(group => (
                                        <option key={group.id} value={group.id}>{group.name}</option>
                                    ))}
                                </select>
                            </div>
                            <p className="text-[10px] text-muted-foreground/60 mt-2 ml-1 font-medium">
                                Determines schedule and permissions.
                            </p>
                        </div>

                        {/* Parent/Contact Info */}
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest ml-1">Parent / Contact (optional)</label>
                            <input
                                type="text"
                                value={contact}
                                onChange={(e) => setContact(e.target.value)}
                                placeholder="Phone or Email"
                                className="w-full h-12 px-4 rounded-2xl bg-muted/20 border border-transparent focus:bg-background focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                            />
                            <p className="text-[10px] text-muted-foreground/60 mt-2 ml-1 font-medium">
                                Used for notifications and payments.
                            </p>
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
                            {isSubmitting ? "Adding..." : "Add Member"}
                        </button>
                    </div>
                </form>
            </div>
        </main>
    );
}

export default function NewMemberPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>}>
            <NewMemberForm />
        </Suspense>
    );
}
