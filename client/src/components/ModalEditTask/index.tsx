import Modal from "@/src/components/Modal";
import {
    Priority,
    Status,
    Task,
    useUpdateTaskMutation,
} from "@/src/state/api";
import React, { useState } from "react";
import { formatISO } from "date-fns";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    task: Task | null;
};

const getDateInputValue = (value?: string) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, "0"),
        String(date.getDate()).padStart(2, "0"),
    ].join("-");
};

const ModalEditTask = ({ isOpen, onClose, task }: Props) => {
    const [updateTask, { isLoading }] = useUpdateTaskMutation();

    const [title, setTitle] = useState(task?.title ?? "");
    const [description, setDescription] = useState(task?.description ?? "");
    const [status, setStatus] = useState<Status>(
        task?.status ?? Status.ToDo
    );
    const [priority, setPriority] = useState<Priority>(
        task?.priority ?? Priority.Backlog
    );
    const [tags, setTags] = useState(task?.tags ?? "");
    const [startDate, setStartDate] = useState(
        getDateInputValue(task?.startDate ?? undefined)
    );
    const [dueDate, setDueDate] = useState(
        getDateInputValue(task?.dueDate ?? undefined)
    );
    const [assignedUserId, setAssignedUserId] = useState(
        task?.assignedUserId != null
            ? String(task.assignedUserId)
            : ""
    );

    const isFormValid = () => {
        if (!task || !title.trim()) return false;

        if (!assignedUserId.trim()) return true;

        const parsedId = Number(assignedUserId);

        return Number.isInteger(parsedId) && parsedId > 0;
    };

    const handleSubmit = async () => {
        if (!task || !isFormValid()) return;

        try {
            await updateTask({
                taskId: task.id,
                title: title.trim(),
                description,
                status,
                priority,
                tags,
                startDate: startDate
                    ? formatISO(new Date(`${startDate}T00:00:00`))
                    : null,
                dueDate: dueDate
                    ? formatISO(new Date(`${dueDate}T00:00:00`))
                    : null,
                assignedUserId: assignedUserId.trim()
                    ? Number(assignedUserId)
                    : null,
            }).unwrap();

            onClose();
        } catch (error) {
            console.error("Failed to update task:", error);
        }
    };

    const inputStyles =
        "w-full rounded border border-gray-300 p-2 shadow-sm dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:outline-none";

    const selectStyles =
        "mb-4 block w-full rounded border border-gray-300 px-3 py-2 dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:outline-none";

    return (
        <Modal isOpen={isOpen} onClose={onClose} name="Edit Task">
            <form
                className="mt-4 space-y-6"
                onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmit();
                }}
            >
                <input
                    type="text"
                    className={inputStyles}
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                    className={inputStyles}
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-2">
                    <select
                        className={selectStyles}
                        value={status}
                        onChange={(e) => setStatus(e.target.value as Status)}
                    >
                        {Object.values(Status).map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>

                    <select
                        className={selectStyles}
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as Priority)}
                    >
                        {Object.values(Priority).map((value) => (
                            <option key={value} value={value}>
                                {value}
                            </option>
                        ))}
                    </select>
                </div>

                <input
                    type="text"
                    className={inputStyles}
                    placeholder="Tags"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                />

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-2">
                    <input
                        type="date"
                        className={inputStyles}
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                    />

                    <input
                        type="date"
                        className={inputStyles}
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />
                </div>

                <input
                    type="text"
                    className={inputStyles}
                    placeholder="Assigned User ID (optional)"
                    value={assignedUserId}
                    onChange={(e) => setAssignedUserId(e.target.value)}
                />

                <button
                    type="submit"
                    disabled={!isFormValid() || isLoading}
                    className={`mt-4 flex w-full justify-center rounded-md bg-blue-500 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-600 ${
                        !isFormValid() || isLoading
                            ? "cursor-not-allowed opacity-50"
                            : ""
                    }`}
                >
                    {isLoading ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </Modal>
    );
};

export default ModalEditTask;