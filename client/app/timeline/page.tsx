"use client";

import { useAppSelector } from "@/app/redux";
import Header from "@/src/components/Header";
import {
    useGetProjectsQuery,
    useGetAllTasksQuery,
} from "@/src/state/api";
import {
    Gantt,
    Willow,
    WillowDark,
    type ITask,
} from "@svar-ui/react-gantt";
import React, { useMemo, useState } from "react";

type ViewMode = "day" | "week" | "month";

const TimelineView = () => {
    const isDarkMode = useAppSelector(
        (state) => state.global.isDarkMode
    );

    const {
        data: projects,
        isLoading: projectsLoading,
        isError: projectsError,
    } = useGetProjectsQuery();

    const {
        data: allTasks,
        isLoading: tasksLoading,
        isError: tasksError,
    } = useGetAllTasksQuery();

    const [viewMode, setViewMode] = useState<ViewMode>("month");
    const [expandedProjectId, setExpandedProjectId] = useState<number | null>(
        null
    );

    const ganttTasks: ITask[] = useMemo(() => {
        const result: ITask[] = [];

        [...(projects ?? [])]
        .sort((a, b) => a.id - b.id)
        .forEach((project) => {
            const projectId = `project-${project.id}`;

            const projectTasks = (allTasks ?? [])
                .filter((task) => task.projectId === project.id)
                .filter((task) => task.startDate && task.dueDate)
                .map((task) => ({
                    task,
                    start: new Date(task.startDate!),
                    end: new Date(task.dueDate!),
                }))
                .filter(
                    ({ start, end }) =>
                        !isNaN(start.getTime()) &&
                        !isNaN(end.getTime()) &&
                        end >= start
                );

            const projectStart = project.startDate
                ? new Date(project.startDate)
                : null;

            const projectEnd = project.endDate
                ? new Date(project.endDate)
                : null;

            const validProjectStart =
                projectStart && !isNaN(projectStart.getTime())
                    ? projectStart
                    : null;

            const validProjectEnd =
                projectEnd && !isNaN(projectEnd.getTime())
                    ? projectEnd
                    : null;

            if (!validProjectStart || !validProjectEnd) {
                return;
            }

            const projectStartDate = validProjectStart;
            const projectEndDate = validProjectEnd;

            result.push({
                id: projectId,
                text: project.name,
                start: projectStartDate,
                end: projectEndDate,
                type: "summary",
                parent: 0,
                open: true,
            });

            if (expandedProjectId === project.id) {
                projectTasks.forEach(({ task, start, end }) => {
                    result.push({
                        id: `task-${task.id}`,
                        text: task.title,
                        start,
                        end,
                        type: "task",
                        parent: projectId,
                        details: `Status: ${
                            task.status ?? "Not set"
                        } | Priority: ${task.priority ?? "Not set"}`,
                    });
                });
            }
        });

        return result;
    }, [projects, allTasks, expandedProjectId]);

    const scales = useMemo(() => {
        switch (viewMode) {
            case "day":
                return [
                    { unit: "month" as const, step: 1, format: "%F %Y" },
                    { unit: "day" as const, step: 1, format: "%j" },
                ];

            case "week":
                return [
                    { unit: "month" as const, step: 1, format: "%F %Y" },
                    { unit: "week" as const, step: 1, format: "Week %w" },
                ];

            default:
                return [
                    { unit: "year" as const, step: 1, format: "%Y" },
                    { unit: "month" as const, step: 1, format: "%M" },
                ];
        }
    }, [viewMode]);

    const cellWidth =
        viewMode === "day"
            ? 48
            : viewMode === "week"
            ? 80
            : 120;

    const Theme = isDarkMode ? WillowDark : Willow;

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

    if (projectsLoading || tasksLoading) {
        return (
            <div className="p-8 text-gray-500 dark:text-gray-300">
                Loading timeline...
            </div>
        );
    }

    if (projectsError || tasksError || !projects || !allTasks) {
        return (
            <div className="p-8 text-red-500">
                An error occurred while fetching timeline data.
            </div>
        );
    }

    const scheduledProjectCount = ganttTasks.filter(
        (task) => task.type === "summary"
    ).length;

    const visibleTaskCount = ganttTasks.filter(
        (task) => task.type === "task"
    ).length;

    return (
        <div className="w-full min-w-0 space-y-5 p-6 md:p-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <Header name="Projects Timeline" />

                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                        View:
                    </span>

                    <div className="flex rounded-lg border border-gray-200 bg-white p-1 shadow-sm dark:border-dark-tertiary dark:bg-dark-secondary">
                        {(["day", "week", "month"] as ViewMode[]).map(
                            (mode) => (
                                <button
                                    key={mode}
                                    onClick={() => setViewMode(mode)}
                                    className={`rounded-md px-4 py-2 text-sm font-medium capitalize transition-colors ${
                                        viewMode === mode
                                            ? "bg-blue-600 text-white shadow-sm"
                                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-dark-tertiary"
                                    }`}
                                >
                                    {mode}
                                </button>
                            )
                        )}
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                        Project schedule
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Select a project to view its scheduled tasks.
                    </p>
                </div>

                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                    {scheduledProjectCount} projects
                    {expandedProjectId !== null &&
                        ` · ${visibleTaskCount} tasks shown`}
                </span>
            </div>

            <div className="timeline overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-dark-tertiary dark:bg-dark-secondary">
                {ganttTasks.length > 0 ? (
                    <div className="w-full overflow-x-auto">
                        <div className="min-w-[700px]">
                            <Theme>
                                <Gantt
                                    tasks={ganttTasks}
                                    scales={scales}
                                    cellWidth={cellWidth}
                                    gridWidth={520}
                                    columns={columns}
                                    cellHeight={36}
                                    autoScale
                                    readonly
                                    onTaskClick={(task) => {
                                        if (
                                            typeof task.id === "string" &&
                                            task.id.startsWith("project-")
                                        ) {
                                            const projectId = Number(
                                                task.id.replace("project-", "")
                                            );

                                            setExpandedProjectId((current) =>
                                                current === projectId ? null : projectId
                                            );
                                        }
                                    }}
                                />
                            </Theme>
                        </div>
                    </div>
                ) : (
                    <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
                        <p className="text-base font-semibold text-gray-700 dark:text-gray-200">
                            No scheduled projects
                        </p>
                        <p className="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
                            Projects with valid date ranges will appear here.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TimelineView;