import Modal from "@/src/components/Modal";
import { Priority, Status, useCreateTaskMutation } from "@/src/state/api";
import React, { useState } from "react";
import { formatISO } from "date-fns";

type Props = {
    isOpen: boolean;
    onClose: () => void;
    id?: string | null;
    initialStatus?: Status | "";
}

const ModalNewTask = ({ isOpen, onClose, id = null, initialStatus }: Props) => {
    const [createTask, {isLoading}] = useCreateTaskMutation();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [status, setStatus] = useState<Status | "">(initialStatus ?? "");
    const [priority, setPriority] = useState<Priority | "">("");
    const [tags, setTags] = useState("");
    const [startDate, setStartDate] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [authorUserId, setAuthorUserId] = useState("");
    const [assignedUserId, setAssignedUserId] = useState("");
    const [projectId, setProjectId] = useState("");
    
    
    const handleSubmit = async () => {
        const parsedProjectId = Number(id);
        const parsedAuthorUserId = Number(authorUserId);
        const parsedAssignedUserId = assignedUserId
            ? Number(assignedUserId)
            : undefined;

        if (
            !title.trim() ||
            status === "" ||
            priority === "" ||
            !Number.isInteger(parsedProjectId) ||
            parsedProjectId <= 0 ||
            !Number.isInteger(parsedAuthorUserId) ||
            parsedAuthorUserId <= 0 ||
            (
                parsedAssignedUserId !== undefined &&
                (
                    !Number.isInteger(parsedAssignedUserId) ||
                    parsedAssignedUserId <= 0
                )
            )
        ) {
            console.error("Invalid task details", {
                title,
                id,
                parsedProjectId,
                authorUserId,
                parsedAuthorUserId,
            });
            return;
        }

        const taskData = {
            title: title.trim(),
            description,
            status,
            priority,
            tags,
            startDate: startDate
                ? formatISO(new Date(startDate))
                : undefined,
            dueDate: dueDate
                ? formatISO(new Date(dueDate))
                : undefined,
            authorUserId: parsedAuthorUserId,
            assignedUserId: parsedAssignedUserId,
            projectId: id !== null ? Number(id) : Number(projectId),
        };

        console.log("Creating task with:", taskData);

        try {
            await createTask(taskData).unwrap();
            onClose();
        } catch (error) {
            console.error("Failed to create task:", error);
        }
    };

    const isFormValid = () => {
        const parsedProjectId = id !== null
            ? Number(id)
            : Number(projectId);

        const parsedAuthorUserId = Number(authorUserId);

        const parsedAssignedUserId = assignedUserId
            ? Number(assignedUserId)
            : undefined;

        return (
            title.trim().length > 0 &&
            status !== "" &&
            priority !== "" &&
            Number.isInteger(parsedProjectId) &&
            parsedProjectId > 0 &&
            Number.isInteger(parsedAuthorUserId) &&
            parsedAuthorUserId > 0 &&
            (
                parsedAssignedUserId === undefined ||
                (
                    Number.isInteger(parsedAssignedUserId) &&
                    parsedAssignedUserId > 0
                )
            )
        );
    };

    const inputStyles = "w-full rounded border border-gray-300 p-2 shadow-sm dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:outline-none";

    const selectStyles = "mb-4 block w-full rounded border border-gray-300 px-3 py-2 dark:border-dark-tertiary dark:bg-dark-tertiary dark:text-white dark:focus:outline-none";

    return (
        <Modal isOpen={isOpen} onClose={onClose} name="Create New Task">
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
                        <option value="">Select Status</option>
                        <option value={Status.ToDo}>To Do</option>
                        <option value={Status.WorkInProgress}>Work In Progress</option>
                        <option value={Status.UnderReview}>Under Review</option>
                        <option value={Status.Completed}>Completed</option>
                    </select>
                    <select
                        className={selectStyles}
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as Priority)}
                    >
                        <option value="">Select Priority</option>
                        <option value={Priority.Urgent}>Urgent</option>
                        <option value={Priority.High}>High</option>
                        <option value={Priority.Medium}>Medium</option>
                        <option value={Priority.Low}>Low</option>
                        <option value={Priority.Backlog}>Backlog</option>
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
                    placeholder="Author User ID"
                    value={authorUserId}
                    onChange={(e) => setAuthorUserId(e.target.value)}
                />
                <input
                    type="text"
                    className={inputStyles}
                    placeholder="Assigned User ID"
                    value={assignedUserId}
                    onChange={(e) => setAssignedUserId(e.target.value)}
                />
                {id === null && (
                    <input
                        type="text"
                        className={inputStyles}
                        placeholder="Project ID"
                        value={projectId}
                        onChange={(e) => setProjectId(e.target.value)}
                    />
                )}
                <button
                    type="submit"
                    className={`mt-4 flex w-full justify-center rounded-md border border-transparent bg-blue-500 px-4 py-2 text-base font-medium text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600 focus-offset-2 ${
                        !isFormValid() || isLoading ? "cursor-not-allowed opacity-50" : ""
                    }`}
                    disabled={!isFormValid() || isLoading}
                >
                    {isLoading ? "Creating..." : "Create Task"}
                </button>
            </form>
        </Modal>
    )
}

export default ModalNewTask;