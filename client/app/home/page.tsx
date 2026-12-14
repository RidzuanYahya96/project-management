
"use client";

import React from "react";
import {
    Priority,
    Project,
    Task,
    useGetProjectsQuery,
    useGetTasksQuery,
} from "@/src/state/api";
import { useAppSelector } from "../redux";
import Header from "@/src/components/Header";
import {
    ResponsiveContainer,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    Bar,
    PieChart,
    Pie,
    Cell,
} from "recharts";
import {
    AlertCircle,
    BriefcaseBusiness,
    CheckCircle2,
    Clock,
    ListTodo,
    TrendingUp,
} from "lucide-react";
import Link from "next/link";

const COLORS = ["#6366f1", "#0ea5e9", "#f59e0b", "#ef4444", "#10b981"];

const formatDate = (date?: string | Date | null) => {
    if (!date) return "No date";

    return new Date(date).toLocaleDateString("en-MY", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const HomePage = () => {
    const isDarkMode = useAppSelector(
        (state) => state.global.isDarkMode
    );

    const {
        data: tasks,
        isLoading: tasksLoading,
        isError: tasksError,
    } = useGetTasksQuery({});

    const {
        data: projects,
        isLoading: projectsLoading,
        isError: projectsError,
    } = useGetProjectsQuery();

    if (tasksLoading || projectsLoading) {
        return (
            <div className="p-8 text-gray-600 dark:text-gray-300">
                Loading workspace overview...
            </div>
        );
    }

    if (tasksError || projectsError || !tasks || !projects) {
        return (
            <div className="p-8 text-red-500">
                Unable to load workspace data. Please try again.
            </div>
        );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isCompleted = (status?: string | null) =>
        status?.toLowerCase() === "completed" ||
        status?.toLowerCase() === "done";

    const completedTasks = tasks.filter((task) =>
        isCompleted(task.status)
    );

    const overdueTasks = tasks.filter((task) => {
        if (!task.dueDate || isCompleted(task.status)) return false;

        const dueDate = new Date(task.dueDate);
        dueDate.setHours(0, 0, 0, 0);

        return dueDate < today;
    });

    const activeProjects = projects.filter(
        (project) =>
            !["completed", "archived"].includes(
                project.status?.toLowerCase() || ""
            )
    );

    const completionRate = tasks.length
        ? Math.round((completedTasks.length / tasks.length) * 100)
        : 0;

    const priorityCount: Record<string, number> = {};

    tasks.forEach((task: Task) => {
        const priority = task.priority || "Unassigned";
        priorityCount[priority] = (priorityCount[priority] || 0) + 1;
    });

    const priorityDistribution = Object.entries(priorityCount).map(
        ([name, count]) => ({ name, count })
    );

    const projectStatusCount: Record<string, number> = {};

    projects.forEach((project: Project) => {
        const status = project.status || "Unspecified";
        projectStatusCount[status] =
            (projectStatusCount[status] || 0) + 1;
    });

    const projectStatusDistribution = Object.entries(
        projectStatusCount
    ).map(([name, count]) => ({ name, count }));

    const upcomingTasks = tasks
        .filter((task) => {
            if (!task.dueDate || isCompleted(task.status)) return false;

            const dueDate = new Date(task.dueDate);
            dueDate.setHours(0, 0, 0, 0);

            return dueDate >= today;
        })
        .sort(
            (a, b) =>
                new Date(a.dueDate!).getTime() -
                new Date(b.dueDate!).getTime()
        )
        .slice(0, 5);

    const recentTasks = [...tasks]
        .sort((a, b) => {
            const dateA = a.startDate
                ? new Date(a.startDate).getTime()
                : 0;
            const dateB = b.startDate
                ? new Date(b.startDate).getTime()
                : 0;

            return dateB - dateA;
        })
        .slice(0, 6);

    const cardClass =
        "rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-dark-secondary";

    const chartText = isDarkMode ? "#d1d5db" : "#6b7280";
    const gridColor = isDarkMode ? "#374151" : "#e5e7eb";

    return (
        <div className="min-h-full w-full bg-gray-50 p-5 dark:bg-black md:p-8">
            <Header name="Overview" />

            {/* Welcome Section */}
            <div className="mb-7 mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Workspace Overview
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Monitor your projects, workload and upcoming deadlines.
                    </p>
                </div>

                <Link
                    href="/projects"
                    className="inline-flex w-fit items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
                >
                    <BriefcaseBusiness size={17} />
                    View Projects
                </Link>
            </div>

            {/* Summary Cards */}
            <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    title="Total Projects"
                    value={projects.length}
                    description={`${activeProjects.length} active projects`}
                    icon={BriefcaseBusiness}
                    iconColor="text-blue-600"
                    iconBg="bg-blue-100 dark:bg-blue-900/30"
                    cardClass={cardClass}
                />

                <SummaryCard
                    title="Total Tasks"
                    value={tasks.length}
                    description="Across all projects"
                    icon={ListTodo}
                    iconColor="text-indigo-600"
                    iconBg="bg-indigo-100 dark:bg-indigo-900/30"
                    cardClass={cardClass}
                />

                <SummaryCard
                    title="Completed Tasks"
                    value={completedTasks.length}
                    description={`${completionRate}% completion rate`}
                    icon={CheckCircle2}
                    iconColor="text-green-600"
                    iconBg="bg-green-100 dark:bg-green-900/30"
                    cardClass={cardClass}
                />

                <SummaryCard
                    title="Overdue Tasks"
                    value={overdueTasks.length}
                    description="Require attention"
                    icon={AlertCircle}
                    iconColor="text-red-600"
                    iconBg="bg-red-100 dark:bg-red-900/30"
                    cardClass={cardClass}
                />
            </div>

            {/* Overall Progress */}
            <div className={`${cardClass} mb-7`}>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                            Overall Task Progress
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Completed work across your workspace
                        </p>
                    </div>

                    <span className="text-2xl font-bold text-blue-600">
                        {completionRate}%
                    </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700">
                    <div
                        className="h-full rounded-full bg-blue-600 transition-all duration-500"
                        style={{ width: `${completionRate}%` }}
                    />
                </div>

                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    {completedTasks.length} of {tasks.length} tasks completed
                </p>
            </div>

            {/* Charts */}
            <div className="mb-7 grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className={cardClass}>
                    <div className="mb-5">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                            Task Priority Distribution
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Workload grouped by priority level
                        </p>
                    </div>

                    {priorityDistribution.length === 0 ? (
                        <EmptyState message="No task data available." />
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={priorityDistribution}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke={gridColor}
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="name"
                                    stroke={chartText}
                                    tick={{ fontSize: 12 }}
                                />
                                <YAxis
                                    stroke={chartText}
                                    allowDecimals={false}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: isDarkMode
                                            ? "#1f2937"
                                            : "#ffffff",
                                        border: "1px solid #9ca3af",
                                        borderRadius: "8px",
                                        color: isDarkMode ? "#fff" : "#111827",
                                    }}
                                />
                                <Bar
                                    dataKey="count"
                                    name="Tasks"
                                    fill="#6366f1"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                <div className={cardClass}>
                    <div className="mb-5">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                            Project Status
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Distribution of project statuses
                        </p>
                    </div>

                    {projectStatusDistribution.length === 0 ? (
                        <EmptyState message="No projects available." />
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={projectStatusDistribution}
                                    dataKey="count"
                                    nameKey="name"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={90}
                                    label
                                >
                                    {projectStatusDistribution.map(
                                        (entry, index) => (
                                            <Cell
                                                key={entry.name}
                                                fill={COLORS[index % COLORS.length]}
                                            />
                                        )
                                    )}
                                </Pie>

                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: isDarkMode
                                            ? "#1f2937"
                                            : "#ffffff",
                                        borderRadius: "8px",
                                        color: isDarkMode ? "#fff" : "#111827",
                                    }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Project Overview */}
            <div className={`${cardClass} mb-7`}>
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                            Project Overview
                        </h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Current projects and their timelines
                        </p>
                    </div>
                </div>

                {projects.length === 0 ? (
                    <EmptyState message="No projects have been created yet." />
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left">
                            <thead>
                                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-gray-700">
                                    <th className="pb-3">Project</th>
                                    <th className="pb-3">Status</th>
                                    <th className="pb-3">Start Date</th>
                                    <th className="pb-3">End Date</th>
                                </tr>
                            </thead>

                            <tbody>
                                {projects.slice(0, 6).map((project) => (
                                    <tr
                                        key={project.id}
                                        className="border-b border-gray-100 text-sm last:border-0 dark:border-gray-700"
                                    >
                                        <td className="py-4 pr-4">
                                            <Link
                                                href={`/projects/${project.id}`}
                                                className="font-medium text-gray-900 hover:text-blue-600 dark:text-white"
                                            >
                                                {project.name}
                                            </Link>
                                            <p className="mt-1 max-w-xs truncate text-xs text-gray-500">
                                                {project.description || "No description"}
                                            </p>
                                        </td>

                                        <td className="py-4 pr-4">
                                            <StatusBadge status={project.status} />
                                        </td>

                                        <td className="py-4 pr-4 text-gray-600 dark:text-gray-300">
                                            {formatDate(project.startDate)}
                                        </td>

                                        <td className="py-4 text-gray-600 dark:text-gray-300">
                                            {formatDate(project.endDate)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Upcoming Deadlines and Recent Tasks */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <div className={cardClass}>
                    <div className="mb-5 flex items-center gap-2">
                        <Clock className="text-blue-600" size={20} />
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                Upcoming Deadlines
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Tasks approaching their due dates
                            </p>
                        </div>
                    </div>

                    {upcomingTasks.length === 0 ? (
                        <EmptyState message="No upcoming deadlines." />
                    ) : (
                        <div className="space-y-4">
                            {upcomingTasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 dark:border-gray-700"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                                            {task.title}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {task.priority || "No priority"} · {task.status || "No status"}
                                        </p>
                                    </div>

                                    <span className="shrink-0 text-xs font-medium text-gray-500 dark:text-gray-400">
                                        {formatDate(task.dueDate)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className={cardClass}>
                    <div className="mb-5 flex items-center gap-2">
                        <TrendingUp className="text-blue-600" size={20} />
                        <div>
                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                Workspace Tasks
                            </h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Latest tasks in your workspace
                            </p>
                        </div>
                    </div>

                    {recentTasks.length === 0 ? (
                        <EmptyState message="No tasks available." />
                    ) : (
                        <div className="space-y-4">
                            {recentTasks.map((task) => (
                                <div
                                    key={task.id}
                                    className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3 last:border-0 dark:border-gray-700"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                                            {task.title}
                                        </p>
                                        <p className="mt-1 text-xs text-gray-500">
                                            {task.priority || "No priority"}
                                        </p>
                                    </div>

                                    <StatusBadge status={task.status} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const SummaryCard = ({
    title,
    value,
    description,
    icon: Icon,
    iconColor,
    iconBg,
    cardClass,
}: {
    title: string;
    value: number;
    description: string;
    icon: React.ElementType;
    iconColor: string;
    iconBg: string;
    cardClass: string;
}) => (
    <div className={cardClass}>
        <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {title}
            </p>
            <div className={`rounded-lg p-2.5 ${iconBg}`}>
                <Icon size={20} className={iconColor} />
            </div>
        </div>

        <h3 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white">
            {value}
        </h3>

        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {description}
        </p>
    </div>
);

const StatusBadge = ({ status }: { status?: string | null }) => {
    const normalizedStatus = status?.toLowerCase() || "";

    const colorClass =
        normalizedStatus === "completed" || normalizedStatus === "done"
            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            : normalizedStatus === "in progress"
              ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
              : normalizedStatus === "planning"
                ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                : "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";

    return (
        <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${colorClass}`}>
            {status || "Unspecified"}
        </span>
    );
};

const EmptyState = ({ message }: { message: string }) => (
    <div className="flex h-48 items-center justify-center text-sm text-gray-500 dark:text-gray-400">
        {message}
    </div>
);

export default HomePage;