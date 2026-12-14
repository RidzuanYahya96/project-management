"use client";

import { useAppSelector } from "@/app/redux";
import { useGetTasksQuery } from "@/src/state/api";
import {
    Gantt,
    Willow,
    WillowDark,
    type ITask,
} from "@svar-ui/react-gantt";
import React, { useMemo, useState } from "react";

type Props = {
    id: string;
    setIsModalNewTaskOpen: (isOpen: boolean) => void;
};

type ViewMode = "day" | "week" | "month";

const TimelineView = ({ id, setIsModalNewTaskOpen }: Props) => {
    const isDarkMode = useAppSelector(
        (state) => state.global.isDarkMode
    );

    const {
        data: tasks,
        error,
        isLoading,
    } = useGetTasksQuery({ projectId: Number(id) });

    const [viewMode, setViewMode] = useState<ViewMode>("month");

    
    const scheduledTaskCount = useMemo(() => {
        return (tasks ?? []).filter((task) => {
            if (!task.startDate || !task.dueDate) return false;

            const start = new Date(task.startDate);
            const end = new Date(task.dueDate);

            return (
                !isNaN(start.getTime()) &&
                !isNaN(end.getTime()) &&
                end >= start
            );
        }).length;
    }, [tasks]);

    const ganttTasks: ITask[] = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return (tasks ?? []).map((task) => {
            const parsedStart = task.startDate
                ? new Date(task.startDate)
                : null;

            const parsedEnd = task.dueDate
                ? new Date(task.dueDate)
                : null;

            const validStart =
                parsedStart && !isNaN(parsedStart.getTime())
                    ? parsedStart
                    : null;

            const validEnd =
                parsedEnd && !isNaN(parsedEnd.getTime())
                    ? parsedEnd
                    : null;

            let start: Date;
            let end: Date;

            if (validStart && validEnd && validEnd >= validStart) {
                start = validStart;
                end = validEnd;
            } else if (validStart) {
                start = validStart;
                end = validStart;
            } else if (validEnd) {
                start = validEnd;
                end = validEnd;
            } else {
                start = new Date(today);
                end = new Date(today);
            }

            const statusProgress: Record<string, number> = {
                "To Do": 0,
                "Work In Progress": 50,
                "Under Review": 75,
                "Completed": 100,
            };

            return {
                id: `Task-${task.id}`,
                text: task.title,
                start,
                end,
                type: "task",
                progress: task.status ? statusProgress[task.status] ?? 0 : 0,
            };
        });
    }, [tasks]);

    
    const scales = useMemo(() => {
        if (viewMode === "day") {
            return [
                { unit: "month" as const, step: 1, format: "%F %Y" },
                { unit: "day" as const, step: 1, format: "%j" },
            ];
        }

        if (viewMode === "week") {
            return [
                { unit: "month" as const, step: 1, format: "%F %Y" },
                { unit: "week" as const, step: 1, format: "%W" },
            ];
        }

        return [
            { unit: "year" as const, step: 1, format: "%Y" },
            { unit: "month" as const, step: 1, format: "%F" },
        ];
    }, [viewMode]);

    const columns = useMemo(
        () => [
            {
                id: "text",
                header: "Task Name",
                width: 170,
                align: "left" as const,
            },
            {
                id: "start",
                header: "Start Date",
                width: 120,
                align: "center" as const,
            },
            {
                id: "end",
                header: "Expected Completion",
                width: 150,
                align: "center" as const,
            },
            {
                id: "duration",
                header: "Duration",
                width: 80,
                align: "center" as const,
            },
        ],
        []
    );

    const Theme = isDarkMode ? WillowDark : Willow;

    const missingDateCount = (tasks?.length ?? 0) - scheduledTaskCount;

    if (isLoading) {
        return (
            <div className="px-4 py-6 xl:px-6">
                <div className="mb-5 h-7 w-56 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                <div className="h-[420px] animate-pulse rounded-xl bg-gray-200 dark:bg-dark-secondary" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-4 mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
                Unable to load the project timeline. Please try refreshing the page.
            </div>
        );
    }

    return (
        <div className="px-4 pb-8 xl:px-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 py-5 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        Project Timeline
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        View task schedules and project progress.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="rounded-lg bg-white px-4 py-2 shadow-sm dark:bg-dark-secondary">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Scheduled tasks
                        </p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                            {scheduledTaskCount}
                        </p>
                    </div>

                    <div className="rounded-lg bg-white px-4 py-2 shadow-sm dark:bg-dark-secondary">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Total tasks
                        </p>
                        <p className="text-lg font-bold text-gray-900 dark:text-white">
                            {tasks?.length ?? 0}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setIsModalNewTaskOpen(true)}
                        className="flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                        + Add Task
                    </button>
                </div>
            </div>

            {/* Timeline controls and chart */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-dark-secondary">
                <div className="flex flex-col justify-between gap-3 border-b border-gray-200 px-5 py-4 dark:border-gray-700 sm:flex-row sm:items-center">
                    <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                            Task Schedule
                        </h3>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Select a time scale to adjust the timeline.
                        </p>
                    </div>

                    <div className="inline-flex rounded-lg bg-gray-100 p-1 dark:bg-dark-tertiary">
                        {(["day", "week", "month"] as ViewMode[]).map((mode) => (
                            <button
                                key={mode}
                                type="button"
                                onClick={() => setViewMode(mode)}
                                className={`rounded-md px-4 py-2 text-sm font-medium capitalize transition ${
                                    viewMode === mode
                                        ? "bg-white text-blue-600 shadow-sm dark:bg-dark-secondary dark:text-blue-400"
                                        : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                                }`}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="timeline min-h-[350px] overflow-x-auto p-3">
                    {ganttTasks.length > 0 ? (
                        <Theme>
                            <Gantt
                                tasks={ganttTasks}
                                scales={scales}
                                columns={columns}
                                cellWidth={
                                    viewMode === "month"
                                        ? 120
                                        : viewMode === "week"
                                        ? 80
                                        : 60
                                }
                                gridWidth={520}
                                cellHeight={36}
                                autoScale
                                readonly
                            />
                        </Theme>
                    ) : (
                        <div className="flex min-h-[300px] flex-col items-center justify-center px-6 text-center">
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl dark:bg-dark-tertiary">
                                <span>▤</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                No tasks yet
                            </h3>
                            <p className="mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                                There are no tasks in this project yet. Create your first task to get started.
                            </p>
                            <button
                                type="button"
                                onClick={() => setIsModalNewTaskOpen(true)}
                                className="mt-5 flex items-center justify-center rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                            >
                                Create Task
                            </button>
                        </div>
                    )}
                </div>

                {/* Date warning */}
                {missingDateCount > 0 && (
                    <div className="border-t border-amber-200 bg-amber-50 px-5 py-3 dark:border-amber-900/50 dark:bg-amber-900/10">
                        <p className="text-sm text-amber-800 dark:text-amber-300">
                            {missingDateCount} task(s) have missing, invalid, or incomplete dates.
                            Placeholder dates are used to display them on the timeline.
                        </p>
                    </div>
                )}

                <div className="border-t border-gray-200 px-5 py-3 dark:border-gray-700">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Timeline data is based on each task&apos;s start date and due date.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default TimelineView;