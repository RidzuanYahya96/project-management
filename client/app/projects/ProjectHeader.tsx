"use client";

import Header from "@/src/components/Header";
import {
    CalendarDays,
    Clock,
    Filter,
    FileText,
    Grid3x3,
    List,
    PlusSquare,
    Share2,
    Table,
    Pencil,
    Save,
    X,
    Search,
} from "lucide-react";
import React, { useState } from "react";
import ModalNewProject from "./ModalNewProject";
import {
    useUpdateProjectMutation,
    type Project,
    type ProjectStatus,
} from "@/src/state/api";

type Props = {
    activeTab: string;
    setActiveTab: (tabName: string) => void;
    project?: Project;
    isLoading: boolean;
};

const statuses: ProjectStatus[] = [
    "Planning",
    "Active",
    "On Hold",
    "Completed",
];

const statusStyles: Record<ProjectStatus, string> = {
    Planning:
        "bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-500/15 dark:text-slate-300 dark:ring-slate-500/30",
    Active:
        "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/30",
    "On Hold":
        "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-400/30",
    Completed:
        "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-400/30",
};

const inputStyles =
    "w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-[#3b4652] dark:bg-[#202830] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-blue-400 dark:focus:bg-[#252e38]";

const labelStyles =
    "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400";

const formatDate = (date?: string | null) => {
    if (!date) return "Not set";

    const parsedDate = new Date(date);
    if (Number.isNaN(parsedDate.getTime())) return "Not set";

    return parsedDate.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

const ProjectHeader = ({
    activeTab,
    setActiveTab,
    project,
    isLoading,
}: Props) => {
    const [isModalNewProjectOpen, setIsModalNewProjectOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);

    const [projectName, setProjectName] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState<ProjectStatus>("Planning");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [error, setError] = useState("");

    const [updateProject, { isLoading: isSaving }] =
        useUpdateProjectMutation();

    const handleCancel = () => {
        setIsEditing(false);
        setError("");
    };

    const handleSave = async () => {
        if (!project) return;

        if (!projectName.trim()) {
            setError("Project name cannot be empty.");
            return;
        }

        if (startDate && endDate && endDate < startDate) {
            setError("End date cannot be earlier than start date.");
            return;
        }

        setError("");

        try {
            await updateProject({
                id: project.id,
                name: projectName.trim(),
                description: description.trim(),
                status,
                startDate: startDate || null,
                endDate: endDate || null,
            }).unwrap();

            setIsEditing(false);
        } catch {
            setError("Unable to update project. Please try again.");
        }
    };

    const startEditing = () => {
        if (!project) return;

        setProjectName(project.name);
        setDescription(project.description ?? "");
        setStatus(project.status ?? "Planning");
        setStartDate(project.startDate?.slice(0, 10) ?? "");
        setEndDate(project.endDate?.slice(0, 10) ?? "");
        setError("");
        setIsEditing(true);
    };

    return (
        <div className="px-4 xl:px-6">
            <ModalNewProject
                isOpen={isModalNewProjectOpen}
                onClose={() => setIsModalNewProjectOpen(false)}
            />

            {/* Page heading */}
            <div className="pb-5 pt-6 lg:pt-8">
                <Header
                    name={
                        isLoading
                            ? "Loading project..."
                            : project?.name ?? "Project not found"
                    }
                    buttonComponent={
                        <button
                            onClick={() => setIsModalNewProjectOpen(true)}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20"
                        >
                            <PlusSquare className="h-4 w-4" />
                            New Project
                        </button>
                    }
                />

                {/* Project information */}
                {project && (
                    <section className="mt-5 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-[#343e48] dark:bg-[#181e24]">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 dark:border-[#303943]">
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                                    <FileText className="h-5 w-5" />
                                </div>
                                <div>
                                    <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        Project overview
                                    </h2>
                                    <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                        Project details and schedule
                                    </p>
                                </div>
                            </div>

                            {!isEditing ? (
                                <button
                                    onClick={startEditing}
                                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-[#424d58] dark:bg-[#202830] dark:text-gray-200 dark:hover:border-blue-500/50 dark:hover:bg-blue-500/10 dark:hover:text-blue-300"
                                >
                                    <Pencil className="h-4 w-4" />
                                    Edit project
                                </button>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:opacity-50 dark:border-[#424d58] dark:text-gray-300 dark:hover:bg-[#29333d]"
                                    >
                                        <X className="h-4 w-4" />
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={isSaving}
                                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        <Save className="h-4 w-4" />
                                        {isSaving ? "Saving..." : "Save changes"}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="p-5">
                            {isEditing ? (
                                <div className="space-y-5">
                                    <div>
                                        <label className={labelStyles}>
                                            Project name
                                        </label>
                                        <input
                                            type="text"
                                            value={projectName}
                                            onChange={(e) =>
                                                setProjectName(e.target.value)
                                            }
                                            className={inputStyles}
                                            placeholder="Enter project name"
                                        />
                                    </div>

                                    <div>
                                        <label className={labelStyles}>
                                            Description
                                        </label>
                                        <textarea
                                            value={description}
                                            onChange={(e) =>
                                                setDescription(e.target.value)
                                            }
                                            className={inputStyles}
                                            placeholder="Describe your project..."
                                            rows={3}
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                                        <div>
                                            <label className={labelStyles}>
                                                Status
                                            </label>
                                            <select
                                                value={status}
                                                onChange={(e) =>
                                                    setStatus(
                                                        e.target.value as ProjectStatus
                                                    )
                                                }
                                                className={inputStyles}
                                            >
                                                {statuses.map((item) => (
                                                    <option
                                                        key={item}
                                                        value={item}
                                                    >
                                                        {item}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className={labelStyles}>
                                                Start date
                                            </label>
                                            <input
                                                type="date"
                                                value={startDate}
                                                onChange={(e) =>
                                                    setStartDate(e.target.value)
                                                }
                                                className={inputStyles}
                                            />
                                        </div>

                                        <div>
                                            <label className={labelStyles}>
                                                End date
                                            </label>
                                            <input
                                                type="date"
                                                value={endDate}
                                                min={startDate || undefined}
                                                onChange={(e) =>
                                                    setEndDate(e.target.value)
                                                }
                                                className={inputStyles}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div>
                                        <p className={labelStyles}>
                                            Description
                                        </p>
                                        <p className="max-w-4xl whitespace-pre-wrap text-sm leading-7 text-gray-700 dark:text-gray-300">
                                            {project.description ||
                                                "No description provided."}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                                        <InfoItem
                                            label="Status"
                                            icon={<Clock className="h-4 w-4" />}
                                        >
                                            <span
                                                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                                                    statusStyles[
                                                        project.status
                                                    ] ?? statusStyles.Planning
                                                }`}
                                            >
                                                <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
                                                {project.status ?? "Planning"}
                                            </span>
                                        </InfoItem>

                                        <InfoItem
                                            label="Start date"
                                            icon={
                                                <CalendarDays className="h-4 w-4" />
                                            }
                                        >
                                            {formatDate(project.startDate)}
                                        </InfoItem>

                                        <InfoItem
                                            label="End date"
                                            icon={
                                                <CalendarDays className="h-4 w-4" />
                                            }
                                        >
                                            {formatDate(project.endDate)}
                                        </InfoItem>

                                        <InfoItem
                                            label="Created"
                                            icon={
                                                <Clock className="h-4 w-4" />
                                            }
                                        >
                                            {formatDate(project.createdAt)}
                                        </InfoItem>
                                    </div>
                                </div>
                            )}

                            {error && (
                                <p
                                    role="alert"
                                    className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
                                >
                                    {error}
                                </p>
                            )}
                        </div>
                    </section>
                )}
            </div>

            {/* View navigation and actions */}
            <div className="flex flex-col gap-3 border-b border-gray-200 pb-3 dark:border-[#343e48] md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-1 overflow-x-auto rounded-lg bg-gray-100 p-1 dark:bg-[#202830]">
                    <TabButton
                        name="Board"
                        icon={<Grid3x3 className="h-4 w-4" />}
                        setActiveTab={setActiveTab}
                        activeTab={activeTab}
                    />
                    <TabButton
                        name="List"
                        icon={<List className="h-4 w-4" />}
                        setActiveTab={setActiveTab}
                        activeTab={activeTab}
                    />
                    <TabButton
                        name="Timeline"
                        icon={<Clock className="h-4 w-4" />}
                        setActiveTab={setActiveTab}
                        activeTab={activeTab}
                    />
                    <TabButton
                        name="Table"
                        icon={<Table className="h-4 w-4" />}
                        setActiveTab={setActiveTab}
                        activeTab={activeTab}
                    />
                </div>

                <div className="flex items-center gap-2">
                    <button
                        aria-label="Filter tasks"
                        title="Filter tasks"
                        className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900 dark:border-[#3b4652] dark:bg-[#202830] dark:text-gray-400 dark:hover:bg-[#2a3540] dark:hover:text-white"
                    >
                        <Filter className="h-4 w-4" />
                    </button>

                    <button
                        aria-label="Share project"
                        title="Share project"
                        className="rounded-lg border border-gray-200 bg-white p-2.5 text-gray-500 transition hover:bg-gray-50 hover:text-gray-900 dark:border-[#3b4652] dark:bg-[#202830] dark:text-gray-400 dark:hover:bg-[#2a3540] dark:hover:text-white"
                    >
                        <Share2 className="h-4 w-4" />
                    </button>

                    <div className="relative min-w-0 flex-1 md:w-56 md:flex-none">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            aria-label="Search tasks"
                            className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-[#3b4652] dark:bg-[#202830] dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:border-blue-400"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

type InfoItemProps = {
    label: string;
    icon: React.ReactNode;
    children: React.ReactNode;
};

const InfoItem = ({ label, icon, children }: InfoItemProps) => (
    <div className="min-w-0 rounded-lg border border-gray-100 bg-gray-50/80 p-3.5 dark:border-[#303943] dark:bg-[#202830]/70">
        <div className="mb-2 flex items-center gap-2 text-gray-400 dark:text-gray-500">
            {icon}
            <span className="text-[11px] font-semibold uppercase tracking-wider">
                {label}
            </span>
        </div>
        <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            {children}
        </div>
    </div>
);

type TabButtonProps = {
    name: string;
    icon: React.ReactNode;
    setActiveTab: (tabName: string) => void;
    activeTab: string;
};

const TabButton = ({
    name,
    icon,
    setActiveTab,
    activeTab,
}: TabButtonProps) => {
    const isActive = activeTab === name;

    return (
        <button
            type="button"
            aria-pressed={isActive}
            onClick={() => setActiveTab(name)}
            className={`inline-flex shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-all ${
                isActive
                    ? "bg-white text-blue-700 shadow-sm dark:bg-[#354252] dark:text-blue-300"
                    : "text-gray-500 hover:bg-white/70 hover:text-gray-800 dark:text-gray-400 dark:hover:bg-[#2a3540] dark:hover:text-gray-100"
            }`}
        >
            {icon}
            {name}
        </button>
    );
};

export default ProjectHeader;