import {
    useGetTasksQuery,
    useUpdateTaskStatusMutation,
    useDeleteTaskMutation,
    type Task as TaskType,
    Status,
} from "@/src/state/api";
import React from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
    CalendarDays,
    CheckCircle2,
    Circle,
    Clock3,
    MessageSquareMore,
    Plus,
    AlertCircle,
    GripVertical,
    Pencil,
    Trash2,
} from "lucide-react";
import { format, isValid } from "date-fns";
import Image from "next/image";

type BoardProps = {
    id: string;
    setIsModalNewTaskOpen: (isOpen: boolean) => void;
    setSelectedStatus: (status: Status) => void;
    onEditTask: (task: TaskType) => void;
};

const taskStatus: Status[] = [
    Status.ToDo,
    Status.WorkInProgress,
    Status.UnderReview,
    Status.Completed,
];

const columnStyles: Record<
    string,
    { color: string; background: string; icon: React.ReactNode }
> = {
    "To Do": {
        color: "bg-blue-500",
        background: "bg-blue-50 dark:bg-blue-500/10",
        icon: <Circle className="h-4 w-4 text-blue-500" />,
    },
    "Work In Progress": {
        color: "bg-emerald-500",
        background: "bg-emerald-50 dark:bg-emerald-500/10",
        icon: <Clock3 className="h-4 w-4 text-emerald-500" />,
    },
    "Under Review": {
        color: "bg-amber-500",
        background: "bg-amber-50 dark:bg-amber-500/10",
        icon: <AlertCircle className="h-4 w-4 text-amber-500" />,
    },
    Completed: {
        color: "bg-violet-500",
        background: "bg-violet-50 dark:bg-violet-500/10",
        icon: <CheckCircle2 className="h-4 w-4 text-violet-500" />,
    },
};

const formatTaskDate = (date?: string | null) => {
    if (!date) return "";

    const parsed = new Date(date);
    return isValid(parsed) ? format(parsed, "dd MMM yyyy") : "";
};

const BoardView = ({ id, setIsModalNewTaskOpen, setSelectedStatus, onEditTask, }: BoardProps) => {
    const {
        data: tasks,
        isLoading,
        error,
    } = useGetTasksQuery({ projectId: Number(id) });

    const [updateTaskStatus] = useUpdateTaskStatusMutation();

    const moveTask = (taskId: number, toStatus: string) => {
        updateTaskStatus({ taskId, status: toStatus });
    };

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 xl:grid-cols-4">
                {taskStatus.map((status) => (
                    <div
                        key={status}
                        className="min-h-[280px] animate-pulse rounded-xl border border-gray-200 bg-gray-100 p-4 dark:border-[#343e48] dark:bg-[#1c242c]"
                    >
                        <div className="mb-6 h-5 w-32 rounded bg-gray-300 dark:bg-gray-700" />
                        <div className="space-y-3">
                            <div className="h-28 rounded-lg bg-gray-200 dark:bg-gray-700" />
                            <div className="h-28 rounded-lg bg-gray-200 dark:bg-gray-700" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="m-4 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
                Unable to load tasks. Please refresh the page and try again.
            </div>
        );
    }

    return (
        <DndProvider backend={HTML5Backend}>
            <div className="p-4 xl:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                            Task board
                        </h2>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Drag and drop tasks to update their status.
                        </p>
                    </div>

                    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-600 dark:border-[#343e48] dark:bg-[#181e24] dark:text-gray-300">
                        {tasks?.length ?? 0} total tasks
                    </div>
                </div>

                <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
                    {taskStatus.map((status) => (
                        <TaskColumn
                            key={status}
                            status={status}
                            tasks={tasks || []}
                            moveTask={moveTask}
                            setIsModalNewTaskOpen={setIsModalNewTaskOpen}
                            setSelectedStatus={setSelectedStatus}
                            onEditTask={onEditTask}
                        />
                    ))}
                </div>
            </div>
        </DndProvider>
    );
};

type TaskColumnProps = {
    status: Status;
    tasks: TaskType[];
    moveTask: (taskId: number, toStatus: string) => void;
    setIsModalNewTaskOpen: (isOpen: boolean) => void;
    setSelectedStatus: (status: Status) => void;
    onEditTask: (task: TaskType) => void;
};

const TaskColumn = ({
    status,
    tasks,
    moveTask,
    setIsModalNewTaskOpen,
    setSelectedStatus,
    onEditTask,
}: TaskColumnProps) => {
    const [{ isOver }, drop] = useDrop(
        () => ({
            accept: "task",
            drop: (item: { id: number }) => moveTask(item.id, status),
            collect: (monitor) => ({
                isOver: monitor.isOver(),
            }),
        }),
        [status, moveTask]
    );

    const columnTasks = tasks.filter((task) => task.status === status);
    const styles = columnStyles[status];

    return (
        <section
            ref={(instance) => {
                drop(instance);
            }}
            className={`flex min-h-[320px] flex-col overflow-hidden rounded-xl border transition-colors ${
                isOver
                    ? "border-blue-400 bg-blue-50/70 ring-2 ring-blue-500/20 dark:border-blue-500 dark:bg-blue-500/10"
                    : "border-gray-200 bg-gray-50/80 dark:border-[#343e48] dark:bg-[#161d24]"
            }`}
        >
            <div className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 dark:border-[#343e48] dark:bg-[#1c242c]">
                <div className="flex min-w-0 items-center gap-2.5">
                    <div className={`h-7 w-1 rounded-full ${styles.color}`} />
                    {styles.icon}

                    <h3 className="truncate text-sm font-semibold text-gray-800 dark:text-gray-100">
                        {status}
                    </h3>

                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-gray-100 px-1.5 text-xs font-semibold text-gray-600 dark:bg-[#303b46] dark:text-gray-300">
                        {columnTasks.length}
                    </span>
                </div>

                <button
                    type="button"
                    aria-label={`Add task to ${status}`}
                    title={`Add task to ${status}`}
                    onClick={() => {
                        setSelectedStatus(status);
                        setIsModalNewTaskOpen(true);
                    }}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-[#303b46] dark:hover:text-blue-400"
                >
                    <Plus className="h-5 w-5" />
                </button>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-3">
                {columnTasks.length > 0 ? (
                    columnTasks.map((task) => (
                        <Task
                            key={task.id}
                            task={task}
                            onEditTask={onEditTask}
                        />
                    ))
                ) : (
                    <div
                        className={`flex min-h-[150px] flex-1 flex-col items-center justify-center rounded-lg border border-dashed p-4 text-center transition-colors ${
                            isOver
                                ? "border-blue-400 bg-blue-100/60 dark:bg-blue-500/10"
                                : "border-gray-300 dark:border-[#3b4652]"
                        }`}
                    >
                        <div className="mb-2 rounded-full bg-white p-2.5 text-gray-400 shadow-sm dark:bg-[#26313b] dark:text-gray-500">
                            <GripVertical className="h-5 w-5" />
                        </div>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                            No tasks yet
                        </p>
                        <p className="mt-1 text-[11px] text-gray-400 dark:text-gray-500">
                            Drag a task here or add a new one.
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
};

type TaskProps = {
    task: TaskType;
    onEditTask: (task: TaskType) => void;
};

const priorityStyles: Record<string, string> = {
    Urgent: "bg-red-50 text-red-700 ring-red-200 dark:bg-red-500/10 dark:text-red-300 dark:ring-red-500/30",
    High: "bg-orange-50 text-orange-700 ring-orange-200 dark:bg-orange-500/10 dark:text-orange-300 dark:ring-orange-500/30",
    Medium: "bg-yellow-50 text-yellow-700 ring-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-300 dark:ring-yellow-500/30",
    Low: "bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/30",
};

const PriorityTag = ({
    priority,
}: {
    priority: TaskType["priority"];
}) => {
    if (!priority) return null;

    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${
                priorityStyles[priority] ??
                "bg-gray-100 text-gray-600 ring-gray-200 dark:bg-gray-500/10 dark:text-gray-300 dark:ring-gray-500/30"
            }`}
        >
            {priority}
        </span>
    );
};

const Task = ({ task, onEditTask }: TaskProps) => {
    const [deleteTask] = useDeleteTaskMutation();
    const [{ isDragging }, drag] = useDrag(
        () => ({
            type: "task",
            item: { id: task.id },
            collect: (monitor) => ({
                isDragging: monitor.isDragging(),
            }),
        }),
        [task.id]
    );

    const taskTags = task.tags
        ? task.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
        : [];

    const formattedStartDate = formatTaskDate(task.startDate);
    const formattedDueDate = formatTaskDate(task.dueDate);

    const numberOfComments = task.comments?.length ?? 0;

    const attachment = task.attachments?.[0];

    return (
        <article
            ref={(instance) => {
                drag(instance);
            }}
            className={`group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md dark:border-[#343e48] dark:bg-[#202830] dark:hover:border-blue-500/40 ${
                isDragging ? "scale-[0.98] opacity-40" : "opacity-100"
            }`}
        >
            {attachment && (
                <div className="relative h-36 w-full overflow-hidden bg-gray-100 dark:bg-[#161d24]">
                    <Image
                        src={`https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/${attachment.fileURL}`}
                        alt={attachment.fileName || "Task attachment"}
                        fill
                        sizes="(max-width: 768px) 100vw, 320px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                </div>
            )}

            <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <PriorityTag priority={task.priority} />

                        {typeof task.points === "number" && (
                            <span className="rounded-md bg-gray-100 px-2 py-1 text-[10px] font-semibold text-gray-600 dark:bg-[#303b46] dark:text-gray-300">
                                {task.points} pts
                            </span>
                        )}
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                        <button
                            type="button"
                            onClick={() => onEditTask(task)}
                            className="rounded-lg p-2 text-gray-500 transition hover:bg-blue-50 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-blue-900/30 dark:hover:text-blue-400"
                            title="Edit task"
                            aria-label="Edit task"
                        >
                            <Pencil className="h-4 w-4" />
                        </button>

                        <button
                            type="button"
                            onClick={async (e) => {
                                e.stopPropagation();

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

                <h4 className="mt-3 break-words text-sm font-semibold leading-5 text-gray-900 dark:text-gray-100">
                    {task.title}
                </h4>

                {task.description && (
                    <p className="mt-2 line-clamp-3 break-words text-xs leading-5 text-gray-500 dark:text-gray-400">
                        {task.description}
                    </p>
                )}

                {taskTags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {taskTags.map((tag, index) => (
                            <span
                                key={`${tag}-${index}`}
                                className="rounded-md bg-indigo-50 px-2 py-1 text-[10px] font-medium text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300"
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                )}

                {(formattedStartDate || formattedDueDate) && (
                    <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 dark:text-gray-400">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0" />

                        {formattedStartDate && (
                            <span>{formattedStartDate}</span>
                        )}

                        {formattedStartDate && formattedDueDate && (
                            <span className="text-gray-300 dark:text-gray-600">
                                →
                            </span>
                        )}

                        {formattedDueDate && (
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                                {formattedDueDate}
                            </span>
                        )}
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-[#39444f]">
                    <div className="flex items-center">
                        {task.assignee?.profilePictureUrl && (
                            <Image
                                src={`https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/${task.assignee.profilePictureUrl}`}
                                alt={task.assignee.username}
                                width={28}
                                height={28}
                                className="h-7 w-7 rounded-full border-2 border-white object-cover dark:border-[#202830]"
                            />
                        )}

                        {task.author?.profilePictureUrl && (
                            <Image
                                src={`https://pm-s3-image1.s3.ap-southeast-2.amazonaws.com/${task.author.profilePictureUrl}`}
                                alt={task.author.username}
                                width={28}
                                height={28}
                                className="-ml-2 h-7 w-7 rounded-full border-2 border-white object-cover dark:border-[#202830]"
                            />
                        )}

                        {!task.assignee?.profilePictureUrl &&
                            !task.author?.profilePictureUrl && (
                                <span className="text-[10px] text-gray-400 dark:text-gray-500">
                                    Unassigned
                                </span>
                            )}
                    </div>

                    <div className="flex items-center gap-1.5 text-gray-400 dark:text-gray-500">
                        <MessageSquareMore className="h-4 w-4" />
                        <span className="text-xs font-medium">
                            {numberOfComments}
                        </span>
                    </div>
                </div>
            </div>
        </article>
    );
};

export default BoardView;