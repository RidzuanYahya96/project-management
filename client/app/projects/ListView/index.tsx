import Header from "@/src/components/Header";
import TaskCard from "@/src/components/TaskCard";
import { Task, useGetTasksQuery } from "@/src/state/api";
import React, { useMemo, useState } from "react";

type Props = {
    id: string;
    setIsModalNewTaskOpen: (isOpen: boolean) => void;
    onEditTask: (task: Task) => void;
};

const ListView = ({ id, setIsModalNewTaskOpen, onEditTask }: Props) => {
    const [searchTerm, setSearchTerm] = useState("");

    const {
        data: tasks,
        error,
        isLoading,
    } = useGetTasksQuery({ projectId: Number(id) });

    const filteredTasks = useMemo(() => {
        if (!tasks) return [];

        const search = searchTerm.toLowerCase().trim();

        if (!search) return tasks;

        return tasks.filter((task: Task) =>
            [
                task.title,
                task.description,
                task.status,
                task.priority,
                task.tags,
                task.author?.username,
                task.assignee?.username,
            ]
                .map((value) => String(value ?? "").toLowerCase())
                .some((value) => value.includes(search))
        );
    }, [tasks, searchTerm]);

    if (error) {
        return (
            <div className="mx-4 mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
                Unable to load tasks. Please try refreshing the page.
            </div>
        );
    }

    return (
        <div className="px-4 pb-8 xl:px-6">
            <div className="pt-5">
                <Header
                    name="List"
                    buttonComponent={
                        <button
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                            onClick={() => setIsModalNewTaskOpen(true)}
                        >
                            <span className="text-lg">+</span>
                            Add Task
                        </button>
                    }
                    isSmallText
                />
            </div>

            {/* Toolbar */}
            <div className="mb-6 mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        All Tasks
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {isLoading
                            ? "Loading tasks..."
                            : `${filteredTasks.length} of ${tasks?.length || 0} tasks`}
                    </p>
                </div>

                <div className="relative w-full sm:max-w-xs">
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search tasks..."
                        className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-gray-700 dark:bg-dark-secondary dark:text-white dark:placeholder-gray-500"
                    />

                    <svg
                        className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <circle cx="11" cy="11" r="7" strokeWidth="2" />
                        <path d="m16 16 4 4" strokeWidth="2" strokeLinecap="round" />
                    </svg>
                </div>
            </div>

            {/* Loading */}
            {isLoading && (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div
                            key={item}
                            className="h-80 animate-pulse rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-dark-secondary"
                        >
                            <div className="h-32 rounded-t-xl bg-gray-200 dark:bg-gray-700" />
                            <div className="space-y-4 p-5">
                                <div className="h-4 w-1/3 rounded bg-gray-200 dark:bg-gray-700" />
                                <div className="h-5 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
                                <div className="h-4 w-full rounded bg-gray-200 dark:bg-gray-700" />
                                <div className="h-4 w-2/3 rounded bg-gray-200 dark:bg-gray-700" />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Task cards */}
            {!isLoading && filteredTasks.length > 0 && (
                <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {filteredTasks.map((task: Task) => (
                        <div key={task.id}>
                            <TaskCard task={task} onEditTask={onEditTask} />
                        </div>
                    ))}
                </div>
            )}

            {/* Empty states */}
            {!isLoading && filteredTasks.length === 0 && (
                <div className="rounded-xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-dark-secondary">
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl dark:bg-dark-tertiary">
                        {searchTerm ? "⌕" : "✓"}
                    </div>

                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                        {searchTerm ? "No matching tasks" : "No tasks yet"}
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                        {searchTerm
                            ? "Try a different search term."
                            : "Start organizing this project by creating your first task."}
                    </p>

                    {!searchTerm && (
                        <button
                            onClick={() => setIsModalNewTaskOpen(true)}
                            className="mt-5 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                        >
                            + Create your first task
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ListView;