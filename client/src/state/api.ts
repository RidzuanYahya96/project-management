import {
    createApi,
    fetchBaseQuery,
    type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";

import {
    fetchAuthSession,
    getCurrentUser,
} from "aws-amplify/auth";

// Project Types
export type ProjectStatus =
    | "Planning"
    | "Active"
    | "On Hold"
    | "Completed";

export interface ProjectMember {
    userId: number;
    username: string;
    profilePictureUrl?: string | null;
}

export interface ProjectTaskSummary {
    id: number;
    status: string | null;
}

export interface Project {
    id: number;
    name: string;
    description?: string | null;
    status: ProjectStatus;
    startDate?: string | null;
    endDate?: string | null;
    createdAt: string;

    // Additional search information
    tasks?: ProjectTaskSummary[];
    totalTasks?: number;
    completedTasks?: number;
    memberCount?: number;
    members?: ProjectMember[];
}

// Task Types
export enum Status {
    ToDo = "To Do",
    WorkInProgress = "Work In Progress",
    UnderReview = "Under Review",
    Completed = "Completed",
}

export enum Priority {
    Urgent = "Urgent",
    High = "High",
    Medium = "Medium",
    Low = "Low",
    Backlog = "Backlog",
}

export interface Attachment {
    id: number;
    fileURL: string;
    fileName: string | null;
    taskId: number;
    uploadedById: number;
}

export interface Task {
    id: number;
    title: string;
    description?: string | null;
    status?: Status | null;
    priority?: Priority | null;
    tags?: string | null;
    startDate?: string | null;
    dueDate?: string | null;
    points?: number | null;
    projectId: number;
    authorUserId?: number;
    assignedUserId?: number | null;

    // Related records
    project?: {
        id: number;
        name: string;
    };

    author?: User;
    assignee?: User | null;

    comments?: Comment[];
    attachments?: Attachment[];

    // Additional search information
    _count?: {
        attachments: number;
        comments: number;
    };
}

// User and Team Types
export interface User {
    userId?: number;
    username: string;
    email?: string;
    profilePictureUrl?: string | null;
    cognitoId?: string;
    teamId?: number | null;
    team?: Team | null;

    // Additional search information
    _count?: {
        authoredTasks: number;
        assignedTasks: number;
        taskAssignments: number;
    };
}

export interface UpdateUserRequest {
    username?: string;
    profilePictureUrl?: string | null;
}

export interface UpdateUserResponse {
    message: string;
    user: User;
}

export interface Team {
    id: number;
    teamName: string;
    productOwnerUserId?: number | null;
    projectManagerUserId?: number | null;
}

// Search Types
export interface SearchResults {
    tasks?: Task[];
    projects?: Project[];
    users?: User[];
}

// API Configuration
export const api = createApi({
    baseQuery: fetchBaseQuery({
        baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,

        prepareHeaders: async (headers) => {
            const session = await fetchAuthSession();
            const { accessToken } = session.tokens ?? {};

            if (accessToken) {
                headers.set("Authorization", `Bearer ${accessToken}`);
            }

            return headers;
        },
    }),

    reducerPath: "api",

    tagTypes: ["Projects", "Tasks", "Users", "Teams"],

    endpoints: (build) => ({

        // Authentication
        getAuthUser: build.query<
            {
                user: Awaited<ReturnType<typeof getCurrentUser>>;
                userSub: string;
                userDetails: User;
            },
            void
        >({
            queryFn: async (_, _queryApi, _extraOptions, fetchWithBQ) => {
                try {
                    const user = await getCurrentUser();
                    const session = await fetchAuthSession();

                    if (!session) {
                        throw new Error("No session found");
                    }

                    const { userSub } = session;

                    if (!userSub) {
                        throw new Error("User ID not found in authentication session");
                    }

                    const userDetailsResponse = await fetchWithBQ("users/me");

                    if (userDetailsResponse.error) {
                        return { error: userDetailsResponse.error };
                    }

                    const userDetails = userDetailsResponse.data as User;

                    return {
                        data: {
                            user,
                            userSub,
                            userDetails,
                        },
                    };
                } catch (error: unknown) {
                    return {
                        error: {
                            status: "CUSTOM_ERROR",
                            error:
                                error instanceof Error
                                    ? error.message
                                    : "Could not fetch user data",
                        } satisfies FetchBaseQueryError,
                    };
                }
            },
            providesTags: ["Users"],
        }),

        // Projects
        getProjects: build.query<Project[], void>({
            query: () => "projects",
            providesTags: ["Projects"],
        }),

        createProject: build.mutation<Project, Partial<Project>>({
            query: (project) => ({
                url: "projects",
                method: "POST",
                body: project,
            }),
            invalidatesTags: ["Projects"],
        }),

        updateProject: build.mutation<
            Project,
            {
                id: number;
                name?: string;
                description?: string | null;
                status?: ProjectStatus;
                startDate?: string | null;
                endDate?: string | null;
            }
        >({
            query: ({ id, ...updates }) => ({
                url: `projects/${id}`,
                method: "PATCH",
                body: updates,
            }),
            invalidatesTags: ["Projects"],
        }),

        // Tasks
        getTasks: build.query<Task[], { projectId?: number }>({
            query: ({ projectId } = {}) =>
                projectId ? `tasks?projectId=${projectId}` : "tasks",
            providesTags: (result) =>
                result
                    ? [
                        ...result.map(({ id }) => ({
                            type: "Tasks" as const,
                            id,
                        })),
                        { type: "Tasks" as const },
                    ]
                    : [{ type: "Tasks" as const }],
        }),

        getAllTasks: build.query<Task[], void>({
            query: () => "tasks",
            providesTags: (result) =>
                result
                    ? [
                        ...result.map(({ id }) => ({
                            type: "Tasks" as const,
                            id,
                        })),
                        { type: "Tasks" as const },
                    ]
                    : [{ type: "Tasks" as const }],
        }),

        getTaskByUser: build.query<Task[], number>({
            query: (userId) => `tasks/user/${userId}`,
            providesTags: (result, error, userId) =>
                result
                    ? result.map(({ id }) => ({
                        type: "Tasks" as const,
                        id,
                    }))
                    : [{ type: "Tasks" as const, id: userId }],
        }),

        createTask: build.mutation<Task, Partial<Task>>({
            query: (task) => ({
                url: "tasks",
                method: "POST",
                body: task,
            }),
            invalidatesTags: [{ type: "Tasks" as const }],
        }),

        updateTask: build.mutation<
            Task,
            {
                taskId: number;
                title?: string;
                description?: string;
                status?: Status;
                priority?: Priority;
                tags?: string;
                startDate?: string | null;
                dueDate?: string | null;
                points?: number | null;
                projectId?: number;
                assignedUserId?: number | null;
            }
        >({
            query: ({ taskId, ...updates }) => ({
                url: `tasks/${taskId}`,
                method: "PATCH",
                body: updates,
            }),
            invalidatesTags: (result, error, { taskId }) => [
                { type: "Tasks", id: taskId },
                { type: "Tasks" },
            ],
        }),

        deleteTask: build.mutation<{ message: string }, number>({
            query: (taskId) => ({
                url: `tasks/${taskId}`,
                method: "DELETE",
            }),
            invalidatesTags: (result, error, taskId) => [
                { type: "Tasks", id: taskId },
                { type: "Tasks" },
            ],
        }),

        updateTaskStatus: build.mutation<
            Task,
            { taskId: number; status: string }
        >({
            query: ({ taskId, status }) => ({
                url: `tasks/${taskId}/status`,
                method: "PATCH",
                body: { status },
            }),
            invalidatesTags: (result, error, { taskId }) => [
                { type: "Tasks", id: taskId },
            ],
        }),

        // Users and Teams
        getUsers: build.query<User[], void>({
            query: () => "users",
            providesTags: ["Users"],
        }),

        getTeams: build.query<Team[], void>({
            query: () => "teams",
            providesTags: ["Teams"],
        }),

        updateUser: build.mutation<
            UpdateUserResponse,
            UpdateUserRequest
        >({
            query: (updates) => ({
                url: "users/me",
                method: "PUT",
                body: updates,
            }),
            invalidatesTags: ["Users"],
        }),

        // Search
        search: build.query<SearchResults, string>({
            query: (query) => `search?query=${encodeURIComponent(query)}`,
        }),
    }),
});

// Export Hooks
export const {
    useGetProjectsQuery,
    useGetAllTasksQuery,
    useCreateProjectMutation,
    useUpdateProjectMutation,
    useGetTasksQuery,
    useCreateTaskMutation,
    useUpdateTaskMutation,
    useDeleteTaskMutation,
    useUpdateTaskStatusMutation,
    useSearchQuery,
    useGetUsersQuery,
    useGetTeamsQuery,
    useGetTaskByUserQuery,
    useGetAuthUserQuery,
    useUpdateUserMutation,
} = api;