import { useAppSelector } from "@/app/redux";
import Header from "@/src/components/Header";
import { dataGridClassNames, dataGridSxStyles } from "@/src/lib/util";
import { Task, useGetTasksQuery, useDeleteTaskMutation } from "@/src/state/api";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { format, isValid } from "date-fns";
import React, { useMemo, useState } from "react";

type Props = {
    id: string;
    setIsModalNewTaskOpen: (isOpen: boolean) => void;
    onEditTask: (task: Task) => void;
};

const formatDate = (value: string | null | undefined) => {
    if (!value) return "—";

    const date = new Date(value);
    return isValid(date) ? format(date, "dd MMM yyyy") : "—";
};

const getStatusStyle = (status: string) => {
    const styles: Record<string, string> = {
        "To Do": "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200",
        "Work In Progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
        "Under Review": "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
        "Completed": "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    };

    return styles[status] || "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200";
};

const getPriorityStyle = (priority: string) => {
    const styles: Record<string, string> = {
        Urgent: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
        High: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
        Medium: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300",
        Low: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    };

    return styles[priority] || "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200";
};

const TableView = ({ id, setIsModalNewTaskOpen, onEditTask }: Props) => {
    
    const [deleteTask] = useDeleteTaskMutation();

    const columns: GridColDef[] = [
        {
            field: "id",
            headerName: "ID",
            width: 80,
            renderCell: (params) => (
                <span className="font-medium text-gray-400">
                    #{params.value}
                </span>
            ),
        },
        {
            field: "title",
            headerName: "Task",
            minWidth: 180,
            flex: 1.4,
            renderCell: (params) => (
                <span className="font-semibold text-gray-900 dark:text-gray-100">
                    {params.value || "Untitled"}
                </span>
            ),
        },
        {
            field: "description",
            headerName: "Description",
            minWidth: 180,
            flex: 1.5,
            renderCell: (params) => (
                <span className="line-clamp-2 text-sm text-gray-500 dark:text-gray-400">
                    {params.value || "No description"}
                </span>
            ),
        },
        {
            field: "status",
            headerName: "Status",
            minWidth: 145,
            flex: 1,
            renderCell: (params) => (
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(params.value || "")}`}>
                    {params.value || "Unknown"}
                </span>
            ),
        },
        {
            field: "priority",
            headerName: "Priority",
            minWidth: 110,
            flex: 0.7,
            renderCell: (params) => (
                <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(params.value || "")}`}>
                    {params.value || "Not set"}
                </span>
            ),
        },
        {
            field: "tags",
            headerName: "Tags",
            minWidth: 120,
            flex: 1,
            renderCell: (params) => (
                <span className="text-sm text-gray-600 dark:text-gray-300">
                    {params.value || "—"}
                </span>
            ),
        },
        {
            field: "startDate",
            headerName: "Start Date",
            minWidth: 125,
            flex: 0.9,
            renderCell: (params) => (
                <span className="text-sm text-gray-600 dark:text-gray-300">
                    {formatDate(params.value)}
                </span>
            ),
        },
        {
            field: "dueDate",
            headerName: "Due Date",
            minWidth: 125,
            flex: 0.9,
            renderCell: (params) => (
                <span className="text-sm text-gray-600 dark:text-gray-300">
                    {formatDate(params.value)}
                </span>
            ),
        },
        {
            field: "author",
            headerName: "Created By",
            minWidth: 130,
            flex: 0.9,
            renderCell: (params) => (
                <span className="text-sm text-gray-700 dark:text-gray-300">
                    {params.row.author?.username || "Unknown"}
                </span>
            ),
        },
        {
            field: "assignee",
            headerName: "Assignee",
            minWidth: 130,
            flex: 0.9,
            renderCell: (params) => (
                <span className="text-sm text-gray-700 dark:text-gray-300">
                    {params.row.assignee?.username || "Unassigned"}
                </span>
            ),
        },
        {
            field: "actions",
            headerName: "Actions",
            width: 110,
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <div className="flex items-center gap-1">
                    {/* Edit button */}
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onEditTask(params.row as Task);
                        }}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-blue-900/30 dark:hover:text-blue-400"
                        title="Edit task"
                        aria-label="Edit task"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M12 20h9" />
                            <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                        </svg>
                    </button>

                    {/* Delete button */}
                    <button
                        onClick={async (e) => {
                            e.stopPropagation();

                            const confirmed = window.confirm(
                                `Delete "${params.row.title}"? This action cannot be undone.`
                            );

                            if (!confirmed) return;

                            try {
                                await deleteTask(params.row.id).unwrap();
                            } catch (error) {
                                console.error("Failed to delete task:", error);
                                window.alert("Unable to delete task. Please try again.");
                            }
                        }}
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600 dark:text-gray-400 dark:hover:bg-red-900/30 dark:hover:text-red-400"
                        title="Delete task"
                        aria-label="Delete task"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M3 6h18" />
                            <path d="M8 6V4h8v2" />
                            <path d="M19 6l-1 14H6L5 6" />
                            <path d="M10 11v5" />
                            <path d="M14 11v5" />
                        </svg>
                    </button>
                </div>
            ),
        },
    ];

    const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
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

        return tasks.filter((task: Task) => {
            const searchableValues = [
                task.id,
                task.title,
                task.description,
                task.status,
                task.priority,
                task.tags,
                task.author?.username,
                task.assignee?.username,
            ];

            return searchableValues.some((value) =>
                String(value ?? "").toLowerCase().includes(search)
            );
        });
    }, [tasks, searchTerm]);

    if (error) {
        return (
            <div className="mx-4 mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
                Unable to load tasks. Please try refreshing the page.
            </div>
        );
    }

    return (
        <div className="w-full px-4 pb-8 xl:px-6">
            {/* Header */}
            <div className="pt-5">
                <Header
                    name="Table"
                    buttonComponent={
                        <button
                            onClick={() => setIsModalNewTaskOpen(true)}
                            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700"
                        >
                            <span className="text-lg">+</span>
                            Add Task
                        </button>
                    }
                    isSmallText
                />
            </div>

            {/* Toolbar */}
            <div className="mb-5 mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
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
                        <path
                            d="m16 16 4 4"
                            strokeWidth="2"
                            strokeLinecap="round"
                        />
                    </svg>
                </div>
            </div>

            {/* Data Grid */}
            <div className="h-[540px] w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-dark-secondary">
                <DataGrid
                    rows={filteredTasks}
                    columns={columns}
                    loading={isLoading}
                    className={dataGridClassNames}
                    sx={{
                        ...dataGridSxStyles(isDarkMode),
                        border: 0,
                        "& .MuiDataGrid-columnHeaders": {
                            minHeight: "56px !important",
                            maxHeight: "56px !important",
                            borderBottom: "1px solid",
                            borderColor: isDarkMode ? "#374151" : "#e5e7eb",
                        },
                        "& .MuiDataGrid-columnHeaderTitle": {
                            fontWeight: 700,
                            fontSize: "0.8rem",
                        },
                        "& .MuiDataGrid-cell": {
                            display: "flex",
                            alignItems: "center",
                            borderColor: isDarkMode ? "#374151" : "#f3f4f6",
                        },
                        "& .MuiDataGrid-row:hover": {
                            backgroundColor: isDarkMode ? "#252b31" : "#f9fafb",
                        },
                        "& .MuiDataGrid-footerContainer": {
                            borderTop: "1px solid",
                            borderColor: isDarkMode ? "#374151" : "#e5e7eb",
                        },
                    }}
                    rowHeight={64}
                    columnHeaderHeight={56}
                    pageSizeOptions={[10, 25, 50]}
                    initialState={{
                        pagination: {
                            paginationModel: {
                                pageSize: 10,
                                page: 0,
                            },
                        },
                    }}
                    disableRowSelectionOnClick
                    localeText={{
                        noRowsLabel: searchTerm
                            ? "No matching tasks found"
                            : "No tasks in this project",
                    }}
                />
            </div>
        </div>
    );
};

export default TableView;