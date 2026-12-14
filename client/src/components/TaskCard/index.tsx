import { Task, useDeleteTaskMutation } from "@/src/state/api";
import { format, isValid } from "date-fns";
import { MessageSquare, Paperclip, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import React from "react";

type Props = {
    task: Task;
    onEditTask?: (task: Task) => void;
};

const statusStyles: Record<string, string> = {
    "To Do": "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
    "Work In Progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    "Under Review": "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    "Completed": "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
};

const priorityStyles: Record<string, string> = {
    "Urgent": "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
    "High": "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
    "Medium": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
    "Low": "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    "Backlog": "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
};

const formatTaskDate = (value?: string | null) => {
    if (!value) return "Not set";

    const date = new Date(value);

    return isValid(date) ? format(date, "dd MMM yyyy") : "Invalid date";
};

const TaskCard = ({ task, onEditTask }: Props) => {
    const [deleteTask] = useDeleteTaskMutation();

    const status = task.status || "Unknown";
    const priority = task.priority || "Not set";
    const attachment = task.attachments?.[0];

    const attachmentCount =
        task._count?.attachments ?? task.attachments?.length ?? 0;

    const commentCount =
        task._count?.comments ?? task.comments?.length ?? 0;

    return (
        <article className="flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-dark-secondary">

            {/* Attachment Preview */}
            {attachment && (
                <div className="relative h-40 w-full overflow-hidden bg-gray-100 dark:bg-gray-800">
                    <Image
                        src={`https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/${attachment.fileURL}`}
                        alt={attachment.fileName || "Task attachment"}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover"
                    />
                </div>
            )}

            <div className="flex flex-1 flex-col p-5">

                {/* Task ID and Actions */}
                <div className="mb-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                        TASK #{task.id}
                    </span>

                    <div className="flex items-center gap-1">
                        {onEditTask && (
                            <button
                                type="button"
                                onClick={() => onEditTask(task)}
                                className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-blue-900/30 dark:hover:text-blue-400"
                                title="Edit task"
                                aria-label="Edit task"
                            >
                                <Pencil className="h-4 w-4" />
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={async () => {
                                const confirmed = window.confirm(
                                    `Delete "${task.title}"? This action cannot be undone.`
                                );

                                if (!confirmed) return;

                                try {
                                    await deleteTask(task.id).unwrap();
                                } catch (error) {
                                    console.error("Failed to delete task:", error);
                                    window.alert("Unable to delete task. Please try again.");
                                }
                            }}
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/30 dark:hover:text-red-400"
                            title="Delete task"
                            aria-label="Delete task"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Status and Priority */}
                <div className="mb-4 flex flex-wrap gap-2">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status] || "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200"}`}>
                        {status}
                    </span>

                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityStyles[priority] || "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200"}`}>
                        {priority}
                    </span>
                </div>

                {/* Title and Description */}
                <h3 className="mb-2 text-base font-semibold text-gray-900 dark:text-white">
                    {task.title}
                </h3>

                <p className="mb-4 line-clamp-3 min-h-[60px] text-sm leading-5 text-gray-600 dark:text-gray-400">
                    {task.description || "No description provided."}
                </p>

                {/* Project */}
                <div className="mb-4 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                    <p className="mb-1 text-xs font-medium text-blue-600 dark:text-blue-400">
                        PROJECT
                    </p>
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {task.project?.name || `Project #${task.projectId}`}
                    </p>
                </div>

                {/* Tags */}
                <div className="mb-4">
                    <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
                        Tags
                    </p>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        {task.tags || "No tags"}
                    </p>
                </div>

                {/* Dates */}
                <div className="mb-4 grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 dark:bg-dark-tertiary">
                    <div>
                        <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                            Start date
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            {formatTaskDate(task.startDate)}
                        </p>
                    </div>

                    <div>
                        <p className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                            Due date
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            {formatTaskDate(task.dueDate)}
                        </p>
                    </div>
                </div>

                {/* Attachment and Comment Counts */}
                <div className="mb-4 flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-1.5">
                        <Paperclip className="h-4 w-4" />
                        <span>{attachmentCount} attachments</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <MessageSquare className="h-4 w-4" />
                        <span>{commentCount} comments</span>
                    </div>
                </div>

                {/* People */}
                <div className="mt-auto space-y-3 border-t border-gray-100 pt-4 dark:border-gray-700">
                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            Created by
                        </span>
                        <span className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                            {task.author?.username || "Unknown"}
                        </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            Assigned to
                        </span>
                        <span className="truncate text-sm font-medium text-gray-800 dark:text-gray-200">
                            {task.assignee?.username || "Unassigned"}
                        </span>
                    </div>
                </div>
            </div>
        </article>
    );
};

export default TaskCard;