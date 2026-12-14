"use client";

import Header from "@/src/components/Header";
import ProjectCard from "@/src/components/ProjectCard";
import TaskCard from "@/src/components/TaskCard";
import UserCard from "@/src/components/UserCard";
import { useSearchQuery } from "@/src/state/api";
//import { debounce } from "lodash";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../redux";

const Search = () => {
    const isDarkMode = useAppSelector((state) => state.global.isDarkMode);
    const [inputValue, setInputValue] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const {
        data: searchResults,
        isLoading,
        isError,
    } = useSearchQuery(searchTerm, {
        skip: searchTerm.length < 3,
    });

    /*const handleSearch = debounce(
        (event: React.ChangeEvent<HTMLInputElement>) => {
            setSearchTerm(event.target.value);
        },
        500,
    );*/

    useEffect(() => {
        const timer = setTimeout(() => {
            setSearchTerm(inputValue.trim());
        }, 500);

        return () => clearTimeout(timer);
    }, [inputValue]);

    return (
        <div className="p-8">
            <Header name="Search" />
            <div>
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Search tasks, projects, or users..."
                    className={`w-full rounded-xl border p-4 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 ${
                        isDarkMode
                            ? "border-[#2d3135] bg-[#1b1f23] text-white placeholder-gray-400"
                            : "border-gray-300 bg-white text-gray-900 placeholder-gray-500"
                    }`}
                />
            </div>
            
            <div className="mt-6 space-y-8">
                {isLoading && (
                    <div className="py-12 text-center text-gray-500 dark:text-gray-400">
                        Searching...
                    </div>
                )}

                {isError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
                        Unable to fetch search results. Please try again.
                    </div>
                )}

                {!isLoading && !isError && searchResults && (
                    <>
                        {searchResults.tasks && searchResults.tasks.length > 0 && (
                            <section className="space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-700">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Tasks
                                    </h2>
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                                        {searchResults.tasks.length} results
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {searchResults.tasks.map((task) => (
                                        <TaskCard key={task.id} task={task} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {searchResults.projects && searchResults.projects.length > 0 && (
                            <section className="space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-700">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Projects
                                    </h2>
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                                        {searchResults.projects.length} results
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {searchResults.projects.map((project) => (
                                        <ProjectCard key={project.id} project={project} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {searchResults.users && searchResults.users.length > 0 && (
                            <section className="space-y-4">
                                <div className="flex items-center justify-between border-b border-gray-200 pb-3 dark:border-gray-700">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                        Users
                                    </h2>
                                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                                        {searchResults.users.length} results
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                    {searchResults.users.map((user) => (
                                        <UserCard key={user.userId} user={user} />
                                    ))}
                                </div>
                            </section>
                        )}

                        {(!searchResults.tasks?.length &&
                            !searchResults.projects?.length &&
                            !searchResults.users?.length) && (
                            <div className="rounded-xl border border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-dark-secondary">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    No results found
                                </h3>
                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Try different keywords or check your spelling.
                                </p>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}

export default Search;