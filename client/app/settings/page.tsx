"use client";

import React, { useState } from "react";
import Image from "next/image";
import Header from "@/src/components/Header";
import {
    useGetAuthUserQuery,
    useUpdateUserMutation,
} from "@/src/state/api";
import { useAppSelector } from "../redux";
import {
    User,
    Mail,
    Users,
    BriefcaseBusiness,
    Save,
    X,
    Pencil,
    Camera,
    ShieldCheck,
    Loader2,
} from "lucide-react";

const Settings = () => {
    const isDarkMode = useAppSelector(
        (state) => state.global.isDarkMode
    );

    const { data, isLoading, isError } =
        useGetAuthUserQuery(undefined);

    const [updateUser, { isLoading: isSaving }] =
        useUpdateUserMutation();

    const currentUser = data?.userDetails;
    const currentTeam = currentUser?.team;

    // Determine the user's role within their team.
    const currentRole = !currentTeam
        ? "Unassigned"
        : currentUser?.userId != null &&
            currentTeam.productOwnerUserId === currentUser.userId
          ? "Product Owner"
          : currentUser?.userId != null &&
              currentTeam.projectManagerUserId === currentUser.userId
            ? "Project Manager"
            : "Team Member";

    const teamName = currentTeam?.teamName ?? "Not assigned";

    const [isEditing, setIsEditing] = useState(false);

    const [usernameDraft, setUsernameDraft] =
        useState<string | null>(null);

    const [profilePictureDraft, setProfilePictureDraft] =
        useState<string | null>(null);

    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const username = usernameDraft ?? currentUser?.username ?? "";

    const profilePictureUrl =
        profilePictureDraft ??
        currentUser?.profilePictureUrl ??
        "";

    const theme = {
        card: isDarkMode
            ? "bg-[#1b1f23] border-[#2d3135]"
            : "bg-white border-gray-200",

        heading: isDarkMode
            ? "text-white"
            : "text-gray-900",

        text: isDarkMode
            ? "text-gray-400"
            : "text-gray-500",

        input: isDarkMode
            ? "bg-[#252a30] border-[#363c44] text-white placeholder-gray-500"
            : "bg-white border-gray-300 text-gray-900 placeholder-gray-400",

        field: isDarkMode
            ? "bg-[#252a30] border-[#363c44] text-gray-300"
            : "bg-gray-50 border-gray-200 text-gray-700",
    };

    const handleEdit = () => {
        setUsernameDraft(currentUser?.username ?? "");

        setProfilePictureDraft(
            currentUser?.profilePictureUrl ?? ""
        );

        setSuccessMessage("");
        setErrorMessage("");
        setIsEditing(true);
    };

    const handleCancel = () => {
        setUsernameDraft(null);
        setProfilePictureDraft(null);

        setIsEditing(false);
        setSuccessMessage("");
        setErrorMessage("");
    };

    const handleSave = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setSuccessMessage("");
        setErrorMessage("");

        const trimmedUsername = username.trim();
        const trimmedPictureUrl = profilePictureUrl.trim();

        if (
            trimmedUsername.length < 3 ||
            trimmedUsername.length > 30
        ) {
            setErrorMessage(
                "Username must be between 3 and 30 characters."
            );
            return;
        }

        if (trimmedPictureUrl.length > 2048) {
            setErrorMessage(
                "Profile picture URL is too long."
            );
            return;
        }

        try {
            await updateUser({
                username: trimmedUsername,
                profilePictureUrl: trimmedPictureUrl || null,
            }).unwrap();

            setUsernameDraft(null);
            setProfilePictureDraft(null);

            setSuccessMessage(
                "Your profile has been updated successfully."
            );

            setIsEditing(false);
        } catch (error: unknown) {
            const apiError = error as {
                data?: { message?: string };
                error?: string;
            };

            setErrorMessage(
                apiError.data?.message ||
                    apiError.error ||
                    "Unable to update your profile. Please try again."
            );
        }
    };

    const avatarInitials = (
        currentUser?.username || "U"
    )
        .slice(0, 2)
        .toUpperCase();

    const renderField = (
        label: string,
        value: string,
        icon: React.ElementType
    ) => {
        const Icon = icon;

        return (
            <div>
                <label
                    className={`mb-2 block text-sm font-medium ${theme.text}`}
                >
                    {label}
                </label>

                <div
                    className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${theme.field}`}
                >
                    <Icon size={18} className={theme.text} />

                    <span className={`text-sm ${theme.heading}`}>
                        {value || "Not available"}
                    </span>
                </div>
            </div>
        );
    };

    if (isLoading) {
        return (
            <div className="p-8">
                <Header name="Settings" />

                <div className="mt-10 flex items-center justify-center gap-3">
                    <Loader2 className="animate-spin" />

                    <span className={theme.text}>
                        Loading your settings...
                    </span>
                </div>
            </div>
        );
    }

    if (isError || !currentUser) {
        return (
            <div className="p-8">
                <Header name="Settings" />

                <div className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-500">
                    Unable to load your account information.
                    Please refresh the page or sign in again.
                </div>
            </div>
        );
    }

    return (
        <div className="p-8">
            <Header name="Settings" />

            <div className="mt-6 max-w-5xl space-y-6">

                {/* Profile Overview */}
                <section
                    className={`rounded-xl border p-6 ${theme.card}`}
                >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-center">

                        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-600 text-2xl font-semibold text-white">
                            {currentUser.profilePictureUrl ? (
                                <Image
                                    src={currentUser.profilePictureUrl}
                                    alt="Profile"
                                    width={80}
                                    height={80}
                                    unoptimized
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                avatarInitials
                            )}

                            <span className="sr-only">
                                {avatarInitials}
                            </span>
                        </div>

                        <div className="flex-1">
                            <h2
                                className={`text-xl font-semibold ${theme.heading}`}
                            >
                                {currentUser.username}
                            </h2>

                            <p className={`mt-1 text-sm ${theme.text}`}>
                                {data?.user?.username || "Authenticated user"}
                            </p>

                            <div className="mt-3 flex items-center gap-2 text-sm text-green-500">
                                <ShieldCheck size={17} />
                                Authenticated account
                            </div>
                        </div>

                        {!isEditing && (
                            <button
                                type="button"
                                onClick={handleEdit}
                                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
                            >
                                <Pencil size={16} />
                                Edit Profile
                            </button>
                        )}
                    </div>
                </section>

                {/* Notifications */}
                {successMessage && (
                    <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-500">
                        {successMessage}
                    </div>
                )}

                {errorMessage && (
                    <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-500">
                        {errorMessage}
                    </div>
                )}

                {/* Personal Information */}
                <section
                    className={`rounded-xl border p-6 ${theme.card}`}
                >
                    <div className="mb-6">
                        <h3
                            className={`text-lg font-semibold ${theme.heading}`}
                        >
                            Personal Information
                        </h3>

                        <p className={`mt-1 text-sm ${theme.text}`}>
                            Manage your personal account information.
                        </p>
                    </div>

                    {isEditing ? (
                        <form onSubmit={handleSave}>
                            <div className="grid gap-5 sm:grid-cols-2">

                                {/* Username */}
                                <div>
                                    <label
                                        className={`mb-2 block text-sm font-medium ${theme.text}`}
                                    >
                                        Username
                                    </label>

                                    <div className="relative">
                                        <User
                                            size={18}
                                            className={`absolute left-3 top-1/2 -translate-y-1/2 ${theme.text}`}
                                        />

                                        <input
                                            type="text"
                                            value={username}
                                            onChange={(event) =>
                                                setUsernameDraft(event.target.value)
                                            }
                                            minLength={3}
                                            maxLength={30}
                                            required
                                            className={`w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${theme.input}`}
                                            placeholder="Enter username"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <label
                                        className={`mb-2 block text-sm font-medium ${theme.text}`}
                                    >
                                        Email address
                                    </label>

                                    <div
                                        className={`flex items-center gap-3 rounded-lg border px-4 py-3 ${theme.field}`}
                                    >
                                        <Mail size={18} className={theme.text} />

                                        <span className="text-sm">
                                            {currentUser.email || "Managed by Cognito"}
                                        </span>
                                    </div>

                                    <p className={`mt-2 text-xs ${theme.text}`}>
                                        Email changes require Cognito verification.
                                    </p>
                                </div>

                                {/* Profile Picture */}
                                <div className="sm:col-span-2">
                                    <label
                                        className={`mb-2 block text-sm font-medium ${theme.text}`}
                                    >
                                        Profile Picture URL
                                    </label>

                                    <div className="relative">
                                        <Camera
                                            size={18}
                                            className={`absolute left-3 top-1/2 -translate-y-1/2 ${theme.text}`}
                                        />

                                        <input
                                            type="url"
                                            value={profilePictureUrl}
                                            onChange={(event) =>
                                                setProfilePictureDraft(event.target.value)
                                            }
                                            maxLength={2048}
                                            className={`w-full rounded-lg border py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${theme.input}`}
                                            placeholder="https://example.com/profile.jpg"
                                        />
                                    </div>

                                    <p className={`mt-2 text-xs ${theme.text}`}>
                                        Enter a publicly accessible image URL.
                                        Leave empty to remove your profile picture.
                                    </p>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-gray-500/20 pt-5">

                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    disabled={isSaving}
                                    className={`flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition disabled:opacity-50 ${theme.field}`}
                                >
                                    <X size={16} />
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {isSaving ? (
                                        <>
                                            <Loader2
                                                size={16}
                                                className="animate-spin"
                                            />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={16} />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2">
                            {renderField(
                                "Username",
                                currentUser.username,
                                User
                            )}

                            {renderField(
                                "Email address",
                                currentUser.email || "Managed by Cognito",
                                Mail
                            )}

                            {renderField(
                                "Team",
                                teamName,
                                Users
                            )}

                            {renderField(
                                "Role",
                                currentRole,
                                BriefcaseBusiness
                            )}
                        </div>
                    )}
                </section>

                {/* Account Information */}
                <section
                    className={`rounded-xl border p-6 ${theme.card}`}
                >
                    <h3
                        className={`text-lg font-semibold ${theme.heading}`}
                    >
                        Account Information
                    </h3>

                    <p className={`mt-1 text-sm ${theme.text}`}>
                        Your account identification details.
                    </p>

                    <div className="mt-5">
                        {renderField(
                            "Cognito User ID",
                            currentUser.cognitoId || data?.userSub || "",
                            ShieldCheck
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Settings;