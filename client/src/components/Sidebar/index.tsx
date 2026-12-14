"use client";

import { useAppDispatch, useAppSelector } from "@/app/redux";
import { setIsSidebarCollapsed } from "@/src/state";
import { useGetAuthUserQuery, useGetProjectsQuery } from "@/src/state/api";
import { signOut } from "@aws-amplify/auth/cognito";
import {
    AlertCircle,
    AlertOctagon,
    AlertTriangle,
    Briefcase,
    ChevronDown,
    ChevronUp,
    Home,
    Layers3,
    LockKeyhole,
    LucideIcon,
    Search,
    Settings,
    ShieldAlert,
    User,
    Users,
    X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";

const Sidebar = () => {
    const [showProjects, setShowProjects] = useState(true);
    const [showPriority, setShowPriority] = useState(true);

    const dispatch = useAppDispatch();
    const pathname = usePathname();

    const isSidebarCollapsed = useAppSelector(
        (state) => state.global.isSidebarCollapsed
    );

    const { data: projects } = useGetProjectsQuery();
    const { data: currentUser } = useGetAuthUserQuery(undefined);

    const currentUserDetails = currentUser?.userDetails;

    const handleSignOut = async () => {
        try {
            await signOut();
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    if (!currentUser) return null;

    const teamName = currentUserDetails?.team?.teamName || "My Workspace";

    const sidebarClassNames = `
        fixed z-40 flex h-full flex-col justify-between overflow-y-auto
        bg-white shadow-xl transition-all duration-300 dark:bg-black
        ${isSidebarCollapsed ? "hidden w-0" : "w-64"}
    `;

    return (
        <aside className={sidebarClassNames}>
            <div className="flex min-h-0 w-full flex-1 flex-col">

                {/* Application Branding */}
                <div className="flex min-h-[64px] w-full items-center justify-between px-6">
                    <Link href="/" className="text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Project Management
                    </Link>

                    <button
                        className="rounded-lg p-2 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                        onClick={() =>
                            dispatch(setIsSidebarCollapsed(!isSidebarCollapsed))
                        }
                        aria-label="Collapse sidebar"
                    >
                        <X className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                    </button>
                </div>

                {/* Workspace Information */}
                <div className="flex items-center gap-3 border-y border-gray-200 px-6 py-4 dark:border-gray-700">
                    <Image
                        src="https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/logo.png"
                        alt="Workspace logo"
                        width={40}
                        height={40}
                        className="rounded-lg"
                    />

                    <div className="min-w-0">
                        <h3 className="text-md font-bold tracking-wide dark:text-gray-200">
                            {teamName}
                        </h3>

                        <div className="mt-1 flex items-center gap-1.5">
                            <LockKeyhole className="h-3 w-3 text-gray-500" />
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                Private Workspace
                            </span>
                        </div>
                    </div>
                </div>

                {/* Primary Navigation */}
                <nav className="mt-4 space-y-1 px-3">
                    <SidebarSectionTitle title="WORKSPACE" />

                    <SidebarLink icon={Home} label="Overview" href="/" />
                    <SidebarLink icon={Briefcase} label="Project Timeline" href="/timeline" />
                    <SidebarLink icon={Search} label="Global Search" href="/search" />

                    <SidebarSectionTitle title="ORGANIZATION" />

                    <SidebarLink icon={Users} label="Teams" href="/teams" />
                    <SidebarLink icon={User} label="Team Members" href="/users" />

                    <SidebarSectionTitle title="PREFERENCES" />

                    <SidebarLink icon={Settings} label="Account Settings" href="/settings" />
                </nav>

                {/* Projects */}
                <div className="mt-5 px-3">
                    <button
                        onClick={() => setShowProjects((prev) => !prev)}
                        className="flex w-full items-center justify-between rounded-lg px-4 py-2 text-xs font-semibold tracking-wider text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <span>PROJECTS</span>
                        {showProjects ? (
                            <ChevronUp className="h-4 w-4" />
                        ) : (
                            <ChevronDown className="h-4 w-4" />
                        )}
                    </button>

                    {showProjects && (
                        <div className="mt-1 space-y-1">
                            {[...(projects ?? [])]
                                .sort((a, b) => a.id - b.id)
                                .map((project) => (
                                    <SidebarLink
                                        key={project.id}
                                        icon={Briefcase}
                                        label={project.name}
                                        href={`/projects/${project.id}`}
                                    />
                                ))}

                            {(!projects || projects.length === 0) && (
                                <p className="px-4 py-2 text-xs text-gray-400">
                                    No projects available
                                </p>
                            )}
                        </div>
                    )}
                </div>

                {/* Task Priorities */}
                <div className="mt-4 px-3">
                    <button
                        onClick={() => setShowPriority((prev) => !prev)}
                        className="flex w-full items-center justify-between rounded-lg px-4 py-2 text-xs font-semibold tracking-wider text-gray-500 transition hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <span>TASK PRIORITIES</span>
                        {showPriority ? (
                            <ChevronUp className="h-4 w-4" />
                        ) : (
                            <ChevronDown className="h-4 w-4" />
                        )}
                    </button>

                    {showPriority && (
                        <div className="mt-1 space-y-1">
                            <SidebarLink
                                icon={AlertTriangle}
                                label="Urgent"
                                href="/priority/urgent"
                            />
                            <SidebarLink
                                icon={ShieldAlert}
                                label="High Priority"
                                href="/priority/high"
                            />
                            <SidebarLink
                                icon={AlertCircle}
                                label="Medium Priority"
                                href="/priority/medium"
                            />
                            <SidebarLink
                                icon={AlertOctagon}
                                label="Low Priority"
                                href="/priority/low"
                            />
                            <SidebarLink
                                icon={Layers3}
                                label="Backlog"
                                href="/priority/backlog"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Current User */}
            <div className="border-t border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-black md:hidden">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                        {currentUserDetails?.profilePictureUrl ? (
                            <Image
                                src={`https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/${currentUserDetails.profilePictureUrl}`}
                                alt={currentUserDetails.username || "Profile picture"}
                                width={36}
                                height={36}
                                unoptimized
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <User className="h-5 w-5 text-gray-500" />
                        )}
                    </div>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                            {currentUserDetails?.username}
                        </p>
                        <p className="text-xs text-gray-500">
                            {currentUserDetails?.team?.teamName || "No team assigned"}
                        </p>
                    </div>

                    <button
                        onClick={handleSignOut}
                        className="rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950"
                    >
                        Sign Out
                    </button>
                </div>
            </div>
        </aside>
    );
};

interface SidebarLinkProps {
    href: string;
    icon: LucideIcon;
    label: string;
}

const SidebarSectionTitle = ({ title }: { title: string }) => (
    <p className="px-4 pb-2 pt-4 text-[10px] font-bold tracking-[0.15em] text-gray-400">
        {title}
    </p>
);

const SidebarLink = ({
    href,
    icon: Icon,
    label,
}: SidebarLinkProps) => {
    const pathname = usePathname();

    const isActive =
        pathname === href ||
        (href !== "/" && pathname.startsWith(`${href}/`));

    return (
        <Link href={href} className="block w-full">
            <div
                className={`
                    relative flex items-center gap-3 rounded-lg px-4 py-2.5
                    transition-colors duration-150
                    ${
                        isActive
                            ? "bg-blue-50 font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            : "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                    }
                `}
            >
                {isActive && (
                    <div className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-blue-600" />
                )}

                <Icon className="h-[18px] w-[18px] shrink-0" />

                <span className="font-medium text-gray-800 dark:text-gray-100">
                    {label}
                </span>
            </div>
        </Link>
    );
};

export default Sidebar;