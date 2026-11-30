import { useEffect, useState, useCallback } from "react";
import {
    FolderKanban,
    Plus,
    Search,
    X,
    CalendarDays,
    FileText,
    Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const initialForm = {
    name: "",
    description: "",
    startDate: "",
    deadline: "",
    status: "Planning",
};

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [submitting, setSubmitting] = useState(false);

    // Fetch projects
   const fetchProjects = async () => {
  try {
    const response = await api.get("/projects");
    setProjects(response.data.projects || []);
  } catch (error) {
    console.error("Fetch projects error:", error);
    toast.error(
      error.response?.data?.message || "Failed to load projects."
    );
  } finally {
    setLoading(false);
  }
};

   useEffect(() => {
  let ignore = false;

  const loadProjects = async () => {
    try {
      const response = await api.get("/projects");

      if (!ignore) {
        setProjects(response.data.projects || []);
      }
    } catch (error) {
      console.error("Fetch projects error:", error);

      if (!ignore) {
        toast.error(
          error.response?.data?.message ||
          "Failed to load projects."
        );
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  loadProjects();

  return () => {
    ignore = true;
  };
}, []);

    // Close modal
   const closeModal = useCallback(() => {
  if (submitting) return;

  setIsModalOpen(false);
  setFormData(initialForm);
}, [submitting]);

    // Close modal using Escape key
    useEffect(() => {
  if (!isModalOpen) return;

  const handleEscape = (event) => {
    if (event.key === "Escape") {
      closeModal();
    }
  };

  window.addEventListener("keydown", handleEscape);

  return () => {
    window.removeEventListener("keydown", handleEscape);
  };
}, [isModalOpen, submitting, closeModal]);

    // Open modal
    const openModal = () => {
        setFormData(initialForm);
        setIsModalOpen(true);
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // Create project
    const handleSubmit = async (e) => {
        e.preventDefault();

        const name = formData.name.trim();

        if (name.length < 3 || name.length > 100) {
            toast.error("Project name must contain 3 to 100 characters.");
            return;
        }

        if (!formData.startDate || !formData.deadline) {
            toast.error("Please select both project dates.");
            return;
        }

        if (formData.deadline < formData.startDate) {
            toast.error("Deadline cannot be earlier than start date.");
            return;
        }

        try {
            setSubmitting(true);

            const projectData = {
                ...formData,
                name,
                description: formData.description.trim(),
            };

            const response = await api.post("/projects", projectData);

            toast.success(
                response.data.message || "Project created successfully!"
            );

            setIsModalOpen(false);
            setFormData(initialForm);

            // Refresh projects without replacing the entire page with a loader
            await fetchProjects(false);
        } catch (error) {
            console.error("Create project error:", error);

            toast.error(
                error.response?.data?.message || "Failed to create project."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Search projects
    const filteredProjects = projects.filter((project) =>
        project.name.toLowerCase().includes(search.toLowerCase())
    );

    const statusStyles = {
        Planning: "bg-amber-50 text-amber-700",
        Active: "bg-green-50 text-green-700",
        Completed: "bg-blue-50 text-blue-700",
    };

    return (
        <DashboardLayout>
            <div className="mx-auto max-w-7xl space-y-7">

                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Projects
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Manage and track all your projects.
                        </p>
                    </div>

                    <button
                        onClick={openModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                    >
                        <Plus size={18} />
                        Create Project
                    </button>
                </div>

                {/* Search */}
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="relative max-w-md">
                        <Search
                            size={19}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            placeholder="Search projects..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />
                    </div>
                </div>

                {/* Projects List */}
                {loading ? (
                    <div className="py-20 text-center text-sm text-gray-500">
                        Loading projects...
                    </div>
                ) : filteredProjects.length === 0 ? (
                    <div className="rounded-2xl border border-gray-100 bg-white py-16 text-center shadow-sm">
                        <FolderKanban
                            size={42}
                            className="mx-auto text-gray-300"
                        />

                        <h3 className="mt-4 font-semibold text-gray-800">
                            {search ? "No matching projects" : "No projects yet"}
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            {search
                                ? "Try another search term."
                                : "Create your first project to get started."}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                        {filteredProjects.map((project) => (
                            <div
                                key={project._id}
                                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                        <FolderKanban size={22} />
                                    </div>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${statusStyles[project.status] ||
                                            "bg-gray-100 text-gray-600"
                                            }`}
                                    >
                                        {project.status}
                                    </span>
                                </div>

                                <h3 className="mt-5 text-lg font-semibold text-gray-900">
                                    {project.name}
                                </h3>

                                <p className="mt-2 line-clamp-2 min-h-10 text-sm text-gray-500">
                                    {project.description || "No description provided."}
                                </p>

                                <div className="mt-5 border-t border-gray-100 pt-4 text-xs text-gray-500">
                                    Deadline:{" "}
                                    {project.deadline
                                        ? new Date(project.deadline).toLocaleDateString()
                                        : "Not specified"}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Create Project Modal */}
                {isModalOpen && (
                    <div
                        className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/50 p-4 backdrop-blur-sm"
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget) closeModal();
                        }}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="create-project-title"
                            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                                <div>
                                    <h2
                                        id="create-project-title"
                                        className="text-xl font-bold text-gray-900"
                                    >
                                        Create New Project
                                    </h2>

                                    <p className="mt-1 text-sm text-gray-500">
                                        Add details to get your project started.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={submitting}
                                    className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                                >
                                    <X size={21} />
                                </button>
                            </div>

                            {/* Modal Form */}
                            <form onSubmit={handleSubmit} className="space-y-5 p-6">

                                {/* Project Name */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Project Name <span className="text-red-500">*</span>
                                    </label>

                                    <div className="relative">
                                        <FolderKanban
                                            size={18}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        />

                                        <input
                                            type="text"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            placeholder="Enter project name"
                                            maxLength={100}
                                            required
                                            minLength={3}
                                            autoFocus
                                            className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Description
                                    </label>

                                    <div className="relative">
                                        <FileText
                                            size={18}
                                            className="absolute left-3 top-3 text-gray-400"
                                        />

                                        <textarea
                                            name="description"
                                            value={formData.description}
                                            onChange={handleChange}
                                            placeholder="Describe your project..."
                                            rows={3}
                                            maxLength={2000}
                                            className="w-full resize-none rounded-xl border border-gray-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                        />
                                    </div>

                                    <p className="mt-1 text-right text-xs text-gray-400">
                                        {formData.description.length}/2000
                                    </p>
                                </div>

                                {/* Dates */}
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Start Date <span className="text-red-500">*</span>
                                        </label>

                                        <div className="relative">
                                            <CalendarDays
                                                size={17}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                            />

                                            <input
                                                type="date"
                                                name="startDate"
                                                value={formData.startDate}
                                                onChange={handleChange}
                                                max={formData.deadline || undefined}
                                                required
                                                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-medium text-gray-700">
                                            Deadline <span className="text-red-500">*</span>
                                        </label>

                                        <div className="relative">
                                            <CalendarDays
                                                size={17}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                            />

                                            <input
                                                type="date"
                                                name="deadline"
                                                value={formData.deadline}
                                                onChange={handleChange}
                                                min={formData.startDate || undefined}
                                                required
                                                className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-2 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Status */}
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-gray-700">
                                        Project Status
                                    </label>

                                    <select
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                    >
                                        <option value="Planning">Planning</option>
                                        <option value="Active">Active</option>
                                        <option value="Completed">Completed</option>
                                    </select>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={submitting}
                                        className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                        {submitting ? (
                                            <>
                                                <Loader2 size={17} className="animate-spin" />
                                                Creating...
                                            </>
                                        ) : (
                                            <>
                                                <Plus size={18} />
                                                Create Project
                                            </>
                                        )}
                                    </button>
                                </div>

                            </form>
                        </div>
                    </div>
                )}

            </div>
        </DashboardLayout>
    );
};

export default Projects;