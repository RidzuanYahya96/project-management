import { Project } from "@/src/state/api";
import { format, isValid } from "date-fns";
import { CalendarDays, CheckCircle2, Users } from "lucide-react";
import Image from "next/image";
import React from "react";

type Props = {
    project: Project;
};

const statusStyles: Record<string, string> = {
    Planning: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
    Active: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    "On Hold": "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    Completed: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
};

const formatProjectDate = (value?: string | null) => {
    if (!value) return "Not set";

    const date = new Date(value);

    return isValid(date) ? format(date, "dd MMM yyyy") : "Invalid date";
};

const ProjectCard = ({ project }: Props) => {
    const totalTasks = project.totalTasks ?? project.tasks?.length ?? 0;
    const completedTasks =
        project.completedTasks ??
        project.tasks?.filter((task) => task.status === "Completed").length ??
        0;

    const progress =
        totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

    const members = project.members ?? [];
    const memberCount = project.memberCount ?? members.length;

    return (
        <article className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-dark-secondary">

            {/* Project ID and Status */}
            <div className="mb-4 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-gray-400 dark:text-gray-500">
                    PROJECT #{project.id}
                </span>

                <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        statusStyles[project.status] ||
                        "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
                    }`}
                >
                    {project.status}
                </span>
            </div>

            {/* Project Name and Description */}
            <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                {project.name}
            </h3>

            <p className="mb-5 line-clamp-3 min-h-[60px] text-sm leading-5 text-gray-600 dark:text-gray-400">
                {project.description || "No description provided."}
            </p>

            {/* Task Progress */}
            <div className="mb-5 rounded-lg bg-gray-50 p-4 dark:bg-dark-tertiary">
                <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        Task progress
                    </span>

                    <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                        {progress}%
                    </span>
                </div>

                <div className="mb-3 h-2 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-600">
                    <div
                        className="h-full rounded-full bg-blue-500 transition-all"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                    <span>{completedTasks} completed</span>
                    <span>{totalTasks} total tasks</span>
                </div>
            </div>

            {/* Project Dates */}
            <div className="mb-5 space-y-3">
                <div className="flex items-center gap-3">
                    <CalendarDays className="h-4 w-4 text-gray-400" />

                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Start date
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            {formatProjectDate(project.startDate)}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-4 w-4 text-gray-400" />

                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            End date
                        </p>
                        <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            {formatProjectDate(project.endDate)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Project Members */}
            <div className="mt-auto border-t border-gray-100 pt-4 dark:border-gray-700">
                <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-gray-400" />

                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            Project members
                        </span>
                    </div>

                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                        {memberCount}
                    </span>
                </div>

                {members.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-2">
                        {members.slice(0, 5).map((member) => (
                            <div
                                key={member.userId}
                                className="flex items-center gap-2 rounded-full bg-gray-100 py-1 pl-1 pr-3 dark:bg-gray-700"
                                title={member.username}
                            >
                                {member.profilePictureUrl ? (
                                    <Image
                                        src={`https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/${member.profilePictureUrl}`}
                                        alt={member.username}
                                        width={24}
                                        height={24}
                                        className="h-6 w-6 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                                        {member.username.charAt(0).toUpperCase()}
                                    </div>
                                )}

                                <span className="max-w-[100px] truncate text-xs text-gray-700 dark:text-gray-200">
                                    {member.username}
                                </span>
                            </div>
                        ))}

                        {members.length > 5 && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                +{members.length - 5} more
                            </span>
                        )}
                    </div>
                ) : (
                    <p className="text-sm text-gray-400 dark:text-gray-500">
                        No project members found.
                    </p>
                )}
            </div>
        </article>
    );
};

export default ProjectCard;