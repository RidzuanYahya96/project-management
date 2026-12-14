"use client";

import React, { useState } from "react";
import ProjectHeader from "@/app/projects/ProjectHeader";
import {
    useGetProjectsQuery,
    type Project,
    type Task,
    Status,
} from "@/src/state/api";
import Board from "../BoardView";
import List from "../ListView";
import Timeline from "../TimelineView";
import Table from "../TableView";
import ModalNewTask from "@/src/components/ModalNewTask";
import ModalEditTask from "@/src/components/ModalEditTask";

type Props = {
    id: string;
};

const ProjectClient = ({ id }: Props) => {
    const [activeTab, setActiveTab] = useState("Board");
    const [isModalNewTaskOpen, setIsModalNewTaskOpen] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<Status | "">("");
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);

    const { data: projects, isLoading } = useGetProjectsQuery();

    const project: Project | undefined = projects?.find(
        (item) => item.id === Number(id)
    );

    return (
        <div>
            <ModalNewTask
                key={`${isModalNewTaskOpen}-${selectedStatus}`}
                isOpen={isModalNewTaskOpen}
                onClose={() => setIsModalNewTaskOpen(false)}
                id={id}
                initialStatus={selectedStatus}
            />

            {selectedTask && (
                <ModalEditTask
                    key={selectedTask.id}
                    isOpen={true}
                    onClose={() => setSelectedTask(null)}
                    task={selectedTask}
                />
            )}

            <ProjectHeader
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                project={project}
                isLoading={isLoading}
            />

            {activeTab === "Board" && (
                <Board
                    id={id}
                    setIsModalNewTaskOpen={setIsModalNewTaskOpen}
                    setSelectedStatus={setSelectedStatus}
                    onEditTask={setSelectedTask}
                />
            )}

            {activeTab === "List" && (
                <List
                    id={id}
                    setIsModalNewTaskOpen={(isOpen) => {
                        setSelectedStatus("");
                        setIsModalNewTaskOpen(isOpen);
                    }}
                    onEditTask={setSelectedTask}
                />
            )}

            {activeTab === "Timeline" && (
                <Timeline
                    id={id}
                    setIsModalNewTaskOpen={(isOpen) => {
                        setSelectedStatus("");
                        setIsModalNewTaskOpen(isOpen);
                    }}
                />
            )}

            {activeTab === "Table" && (
                <Table
                    id={id}
                    setIsModalNewTaskOpen={(isOpen) => {
                        setSelectedStatus("");
                        setIsModalNewTaskOpen(isOpen);
                    }}
                    onEditTask={setSelectedTask}
                />
            )}
        </div>
    );
};

export default ProjectClient;