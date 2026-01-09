"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function WeekCalendar({ onSelectDate }: { onSelectDate: (date: Date) => void }) {
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Generate next 7 days
    const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        return d;
    });

    const handleSelect = (date: Date) => {
        setSelectedDate(date);
        onSelectDate(date);
    };

    return (
        <div className="flex gap-2 overflow-x-auto pb-4 no-scrollbar px-1">
            {days.map((date) => {
                const isSelected = date.toDateString() === selectedDate.toDateString();
                const isToday = date.toDateString() === new Date().toDateString();

                return (
                    <button
                        key={date.toISOString()}
                        onClick={() => handleSelect(date)}
                        className={cn(
                            "flex flex-col items-center justify-center min-w-[4rem] h-20 rounded-2xl border transition-all duration-200",
                            isSelected
                                ? "bg-primary text-primary-foreground border-primary shadow-md transform scale-105"
                                : "bg-transparent text-muted-foreground border-transparent hover:bg-muted/50"
                        )}
                    >
                        <span className="text-[10px] font-bold uppercase tracking-wider mb-0.5">
                            {date.toLocaleDateString("en-US", { weekday: "short" })}
                        </span>
                        <span className={cn("text-xl font-black", isToday && !isSelected && "text-primary")}>
                            {date.getDate()}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
