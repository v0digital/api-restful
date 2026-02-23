// src/components/dashboard/ContributionGraph.tsx
'use client';

import { useEffect, useState, useMemo } from 'react';

export function ContributionGraph() {
    const [data, setData] = useState<Record<string, number>>({});

    useEffect(() => {
        fetch('/api/dashboard/heatmap', { cache: 'no-store' })
            .then((res) => res.json())
            .then((resData) => setData(resData || {}))
            .catch(() => setData({}));
    }, []);

    const { weeks, monthLabels, totalCount } = useMemo(() => {
        const weeksArr = [];
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Zera horas para evitar salto de dia

        const start = new Date(today);
        start.setDate(today.getDate() - 364);

        const firstSunday = new Date(start);
        firstSunday.setDate(start.getDate() - start.getDay());

        const labels: { label: string; index: number }[] = [];
        let currentMonth = -1;
        let total = 0;

        for (let w = 0; w < 53; w++) {
            const week = [];
            for (let d = 0; d < 7; d++) {
                const day = new Date(firstSunday);
                day.setDate(firstSunday.getDate() + (w * 7) + d);

                // EXATIDÃO: String idêntica ao servidor (YYYY-MM-DD)
                const y = day.getFullYear();
                const m = String(day.getMonth() + 1).padStart(2, '0');
                const dd = String(day.getDate()).padStart(2, '0');
                const dateStr = `${y}-${m}-${dd}`;

                const count = data[dateStr] || 0;
                total += count;

                if (day.getMonth() !== currentMonth && d === 0) {
                    labels.push({
                        label: day.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', ''),
                        index: w
                    });
                    currentMonth = day.getMonth();
                }

                week.push({ date: dateStr, count });
            }
            weeksArr.push(week);
        }
        return { weeks: weeksArr, monthLabels: labels, totalCount: total };
    }, [data]);

    const getColor = (count: number) => {
        if (!count || count === 0) return 'bg-gray-100 dark:bg-gray-900';
        if (count < 2) return 'bg-green-200 dark:bg-green-900/30';
        if (count < 5) return 'bg-green-400 dark:bg-green-700/50';
        if (count < 8) return 'bg-green-600 dark:bg-green-600';
        return 'bg-green-800 dark:bg-green-400';
    };

    return (
        <div className="p-6 border border-gray-200 dark:border-gray-800 rounded-lg">
            <div className="mb-6">
                <h3 className="text-sm text-gray-800 dark:text-gray-50 font-bold uppercase tracking-tighter">
                    {totalCount} Usuários no último ano
                </h3>
            </div>

            <div className="flex flex-col select-none overflow-x-auto scrollbar-hide">
                <div className="relative h-4 mb-2 ml-8 min-w-187.5">
                    {monthLabels.map((m, i) => (
                        <span key={i} className="absolute text-[9px] font-bold text-gray-400 uppercase" style={{ left: `${m.index * 14}px` }}>
                            {m.label}
                        </span>
                    ))}
                </div>

                <div className="flex gap-3 min-w-187.5">
                    <div className="flex flex-col justify-between text-[9px] text-gray-400 h-21 py-1 font-bold uppercase w-6">
                        <span>Seg</span>
                        <span>Qua</span>
                        <span>Sex</span>
                    </div>

                    <div className="flex gap-1">
                        {weeks.map((week, wi) => (
                            <div key={wi} className="flex flex-col gap-1">
                                {week.map((day, di) => (
                                    <div
                                        key={di}
                                        title={`${day.date}: ${day.count} registros`}
                                        className={`w-2.5 h-2.5 sm:w-2.75 sm:h-2.75 rounded-[1px] transition-colors duration-200 ${getColor(day.count)}`}
                                    />
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                    <span>Less</span>
                    <div className="flex gap-1">
                        {[0, 1, 4, 7, 10].map((v) => (
                            <div key={v} className={`w-2.5 h-2.5 rounded-[1px] ${getColor(v)}`} />
                        ))}
                    </div>
                    <span>More</span>
                </div>
            </div>
        </div>
    );
}