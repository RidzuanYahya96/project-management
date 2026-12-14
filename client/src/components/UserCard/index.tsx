import { User } from "@/src/state/api";
import { ClipboardList, Users, UserCheck } from "lucide-react";
import Image from "next/image";
import React from "react";

type Props = {
    user: User;
};

const UserCard = ({ user }: Props) => {
    const authoredTasks = user._count?.authoredTasks ?? 0;
    const assignedTasks = user._count?.assignedTasks ?? 0;
    const taskAssignments = user._count?.taskAssignments ?? 0;

    return (
        <article className="flex h-full flex-col rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-gray-700 dark:bg-dark-secondary">

            {/* User Profile */}
            <div className="mb-5 flex items-center gap-3">
                {user.profilePictureUrl ? (
                    <Image
                        src={`https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/${user.profilePictureUrl}`}
                        alt={user.username}
                        width={56}
                        height={56}
                        className="h-14 w-14 rounded-full object-cover"
                    />
                ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-semibold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                        {user.username.charAt(0).toUpperCase()}
                    </div>
                )}

                <div className="min-w-0">
                    <h3 className="truncate text-base font-semibold text-gray-900 dark:text-white">
                        {user.username}
                    </h3>

                    <p className="truncate text-sm text-gray-500 dark:text-gray-400">
                        {user.email || "Email not available"}
                    </p>
                </div>
            </div>

            {/* Team */}
            <div className="mb-5 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                <div className="mb-1 flex items-center gap-2">
                    <Users className="h-4 w-4 text-blue-600 dark:text-blue-400" />

                    <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                        TEAM
                    </span>
                </div>

                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                    {user.team?.teamName || "No team assigned"}
                </p>
            </div>

            {/* Task Statistics */}
            <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-gray-50 p-3 text-center dark:bg-dark-tertiary">
                    <ClipboardList className="mx-auto mb-2 h-5 w-5 text-blue-500" />

                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {authoredTasks}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Created
                    </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 text-center dark:bg-dark-tertiary">
                    <UserCheck className="mx-auto mb-2 h-5 w-5 text-green-500" />

                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {assignedTasks}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Assigned
                    </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 text-center dark:bg-dark-tertiary">
                    <Users className="mx-auto mb-2 h-5 w-5 text-purple-500" />

                    <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {taskAssignments}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Team tasks
                    </p>
                </div>
            </div>
        </article>
    );
};

export default UserCard;