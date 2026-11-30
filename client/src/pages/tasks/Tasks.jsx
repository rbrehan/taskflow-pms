import { useCallback, useEffect, useMemo, useState } from "react";

import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";

import { CSS } from "@dnd-kit/utilities";

import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  Edit2,
  Filter,
  GripVertical,
  ListTodo,
  Loader2,
  MoreHorizontal,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";

import toast from "react-hot-toast";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";

const STATUSES = ["Todo", "In Progress", "Review", "Done"];

const PRIORITIES = ["Low", "Medium", "High"];

const EMPTY_FORM = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Todo",
  dueDate: "",
};

const getId = (value) => {
  if (!value) return "";
  return typeof value === "object" ? value._id || value.id || "" : value;
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const formatDate = (date) => {
  if (!date) return "No due date";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "No due date";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const isOverdue = (task) => {
  if (!task.dueDate || task.status === "Done") return false;

  const due = new Date(task.dueDate);
  if (Number.isNaN(due.getTime())) return false;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  return due < today;
};

const getPriorityStyles = (priority) => {
  switch (priority) {
    case "High":
      return "bg-red-50 text-red-600 border-red-100";
    case "Low":
      return "bg-green-50 text-green-600 border-green-100";
    default:
      return "bg-amber-50 text-amber-600 border-amber-100";
  }
};

const getStatusStyles = (status) => {
  switch (status) {
    case "Todo":
      return "bg-slate-100 text-slate-600";
    case "In Progress":
      return "bg-blue-50 text-blue-600";
    case "Review":
      return "bg-purple-50 text-purple-600";
    case "Done":
      return "bg-green-50 text-green-600";
    default:
      return "bg-slate-100 text-slate-600";
  }
};

const getAssigneeName = (task) => {
  if (!task.assignedTo) return "Unassigned";

  if (typeof task.assignedTo === "string") {
    return "Assigned";
  }

  return (
    task.assignedTo.name ||
    task.assignedTo.fullName ||
    task.assignedTo.email ||
    "Assigned"
  );
};

/* TASK MODAL */

const TaskModal = ({
  isOpen,
  onClose,
  onSubmit,
  form,
  setForm,
  projects,
  selectedProject,
  isEditing,
  saving,
}) => {
  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {isEditing ? "Edit Task" : "Create New Task"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {isEditing
                ? "Update the details of your task."
                : "Add a new task to your project."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Task Title <span className="text-red-500">*</span>
            </label>

            <input
              type="text"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter task title"
              required
              maxLength={100}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe what needs to be done..."
              rows={3}
              className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Project
            </label>

            <select
              name="project"
              value={selectedProject}
              disabled
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600 outline-none"
            >
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Priority
              </label>

              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Status
              </label>

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Due Date
            </label>

            <input
              type="date"
              name="dueDate"
              value={form.dueDate}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            />
          </div>

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving || !form.title.trim()}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {isEditing ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

/*  DELETE MODAL */

const DeleteModal = ({ task, onClose, onConfirm, deleting }) => {
  if (!task) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Trash2 size={22} />
        </div>

        <h2 className="text-lg font-bold text-slate-800">Delete Task?</h2>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Are you sure you want to delete{" "}
          <span className="font-semibold text-slate-700">
            "{task.title}"
          </span>
          ? This action cannot be undone.
        </p>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
          >
            {deleting && <Loader2 size={16} className="animate-spin" />}
            Delete Task
          </button>
        </div>
      </div>
    </div>
  );
};

/*  TASK CARD   */

const TaskCard = ({ task, onEdit, onDelete }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task._id,
    data: {
      task,
      status: task.status,
    },
  });

  const overdue = isOverdue(task);

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.45 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group rounded-xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        overdue
          ? "border-red-200"
          : "border-slate-100"
      } ${isDragging ? "z-50 shadow-xl" : ""}`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <button
            type="button"
            {...listeners}
            {...attributes}
            aria-label="Drag task"
            className="mt-0.5 cursor-grab rounded p-0.5 text-slate-300 opacity-0 transition hover:text-slate-500 group-hover:opacity-100 active:cursor-grabbing"
          >
            <GripVertical size={17} />
          </button>

          <h3 className="break-words text-sm font-semibold leading-5 text-slate-800">
            {task.title}
          </h3>
        </div>

        <div className="relative flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(task)}
            title="Edit task"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
          >
            <Edit2 size={15} />
          </button>

          <button
            type="button"
            onClick={() => onDelete(task)}
            title="Delete task"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="mb-3 line-clamp-2 pl-7 text-xs leading-5 text-slate-500">
          {task.description}
        </p>
      )}

      <div className="mb-3 flex flex-wrap gap-2 pl-7">
        <span
          className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${getPriorityStyles(
            task.priority
          )}`}
        >
          {task.priority || "Medium"} Priority
        </span>

        {overdue && (
          <span className="flex items-center gap-1 rounded-full border border-red-100 bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-600">
            <AlertCircle size={11} />
            Overdue
          </span>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 pt-3 pl-7">
        <div
          className={`flex items-center gap-1.5 text-xs ${
            overdue ? "font-semibold text-red-600" : "text-slate-400"
          }`}
        >
          <Calendar size={13} />
          <span>{formatDate(task.dueDate)}</span>
        </div>

        {task.assignedTo && (
          <div
            title={getAssigneeName(task)}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 text-[10px] font-bold text-blue-600"
          >
            {getInitials(getAssigneeName(task)) || "A"}
          </div>
        )}
      </div>
    </div>
  );
};

/*   KANBAN COLUMN   */

const KanbanColumn = ({
  status,
  tasks,
  onEdit,
  onDelete,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
    data: {
      status,
    },
  });

  const statusIcons = {
    Todo: <Circle size={16} className="text-slate-400" />,
    "In Progress": <Clock size={16} className="text-blue-500" />,
    Review: <AlertCircle size={16} className="text-purple-500" />,
    Done: <CheckCircle2 size={16} className="text-green-500" />,
  };

  return (
    <div className="flex min-h-[400px] min-w-[260px] flex-1 flex-col">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {statusIcons[status]}

          <h3 className="text-sm font-bold text-slate-700">{status}</h3>

          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-500">
            {tasks.length}
          </span>
        </div>

        <MoreHorizontal size={18} className="text-slate-400" />
      </div>

      <div
        ref={setNodeRef}
        className={`flex flex-1 flex-col gap-3 rounded-xl p-2 transition ${
          isOver
            ? "bg-blue-50 ring-2 ring-inset ring-blue-200"
            : "bg-slate-50/80"
        }`}
      >
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        ) : (
          <div className="flex min-h-[140px] flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 text-center">
            <ListTodo size={23} className="mb-2 text-slate-300" />
            <p className="text-xs font-medium text-slate-400">
              No tasks here
            </p>
            <p className="mt-1 text-[11px] text-slate-300">
              Drag a task into this column
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/*   MAIN TASKS PAGE  */

const Tasks = () => {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState("");

  const [board, setBoard] = useState({
    Todo: [],
    "In Progress": [],
    Review: [],
    Done: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dueDateSort, setDueDateSort] = useState("none");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTask, setDeleteTask] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor)
  );

  /* ----------------------------- FETCH PROJECTS ---------------------------- */

  const fetchProjects = useCallback(async () => {
    try {
      const response = await api.get("/projects");

      const fetchedProjects = response.data.projects || [];

      setProjects(fetchedProjects);

      if (fetchedProjects.length > 0) {
        setSelectedProject((current) => {
          const stillExists = fetchedProjects.some(
            (project) => project._id === current
          );

          return stillExists ? current : fetchedProjects[0]._id;
        });
      } else {
        setSelectedProject("");
        setBoard({
          Todo: [],
          "In Progress": [],
          Review: [],
          Done: [],
        });
      }
    } catch (error) {
      console.error("Failed to fetch projects:", error);
      toast.error(
        error.response?.data?.message || "Failed to load projects"
      );
    }
  }, []);

  /* ------------------------------ FETCH BOARD ------------------------------ */

  const fetchTasks = useCallback(async () => {
    if (!selectedProject) {
      setBoard({
        Todo: [],
        "In Progress": [],
        Review: [],
        Done: [],
      });
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      const response = await api.get(
        `/tasks/kanban?project=${selectedProject}`
      );

      const fetchedBoard = response.data.board || {};

      setBoard({
        Todo: fetchedBoard.Todo || [],
        "In Progress": fetchedBoard["In Progress"] || [],
        Review: fetchedBoard.Review || [],
        Done: fetchedBoard.Done || [],
      });
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      toast.error(
        error.response?.data?.message || "Failed to load tasks"
      );
    } finally {
      setLoading(false);
    }
  }, [selectedProject]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  /* ------------------------------- TASK COUNT ------------------------------ */

  const allTasks = useMemo(
    () => STATUSES.flatMap((status) => board[status] || []),
    [board]
  );

  const overdueCount = useMemo(
    () => allTasks.filter((task) => isOverdue(task)).length,
    [allTasks]
  );

  const completedCount = board.Done.length;

  /* ------------------------------ FILTER TASKS ----------------------------- */

  const filteredBoard = useMemo(() => {
    const result = {};

    STATUSES.forEach((status) => {
      let tasks = [...(board[status] || [])];

      if (statusFilter !== "All" && status !== statusFilter) {
        tasks = [];
      }

      if (search.trim()) {
        const searchTerm = search.trim().toLowerCase();

        tasks = tasks.filter((task) =>
          (task.title || "").toLowerCase().includes(searchTerm)
        );
      }

      if (priorityFilter !== "All") {
        tasks = tasks.filter(
          (task) => task.priority === priorityFilter
        );
      }

      if (dueDateSort === "earliest") {
        tasks.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;

          return new Date(a.dueDate) - new Date(b.dueDate);
        });
      }

      if (dueDateSort === "latest") {
        tasks.sort((a, b) => {
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;

          return new Date(b.dueDate) - new Date(a.dueDate);
        });
      }

      result[status] = tasks;
    });

    return result;
  }, [board, search, priorityFilter, statusFilter, dueDateSort]);

  const visibleTaskCount = useMemo(
    () => STATUSES.reduce(
      (total, status) => total + filteredBoard[status].length,
      0
    ),
    [filteredBoard]
  );

  const hasActiveFilters =
    search.trim() !== "" ||
    priorityFilter !== "All" ||
    statusFilter !== "All" ||
    dueDateSort !== "none";

  const clearFilters = () => {
    setSearch("");
    setPriorityFilter("All");
    setStatusFilter("All");
    setDueDateSort("none");
  };

  /* ------------------------------- OPEN MODAL ------------------------------ */

  const openCreateModal = () => {
    if (!selectedProject) {
      toast.error("Please select a project first");
      return;
    }

    setIsEditing(false);
    setEditingTaskId(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setIsEditing(true);
    setEditingTaskId(task._id);

    setForm({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "Medium",
      status: task.status || "Todo",
      dueDate: task.dueDate
        ? new Date(task.dueDate).toISOString().slice(0, 10)
        : "",
    });

    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;

    setIsModalOpen(false);
    setIsEditing(false);
    setEditingTaskId(null);
    setForm(EMPTY_FORM);
  };

  /* ------------------------------ SAVE TASK -------------------------------- */

  const handleSaveTask = async () => {
    if (!form.title.trim()) {
      toast.error("Task title is required");
      return;
    }

    if (!selectedProject) {
      toast.error("Please select a project");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate || null,
    };

    setSaving(true);

    try {
      if (isEditing && editingTaskId) {
        await api.patch(`/tasks/${editingTaskId}`, payload);
        toast.success("Task updated successfully");
      } else {
        await api.post("/tasks", {
          ...payload,
          project: selectedProject,
        });

        toast.success("Task created successfully");
      }

      setIsModalOpen(false);
      setIsEditing(false);
      setEditingTaskId(null);
      setForm(EMPTY_FORM);

      await fetchTasks();
    } catch (error) {
      console.error("Failed to save task:", error);
      toast.error(
        error.response?.data?.message || "Failed to save task"
      );
    } finally {
      setSaving(false);
    }
  };

  /* ------------------------------ DELETE TASK ------------------------------ */

  const handleDeleteTask = async () => {
    if (!deleteTask?._id) return;

    setDeleting(true);

    try {
      await api.delete(`/tasks/${deleteTask._id}`);

      toast.success("Task deleted successfully");
      setDeleteTask(null);

      await fetchTasks();
    } catch (error) {
      console.error("Failed to delete task:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete task"
      );
    } finally {
      setDeleting(false);
    }
  };

  /* ---------------------------- UPDATE TASK STATUS ------------------------- */

  const updateTaskStatus = async (taskId, newStatus, oldStatus) => {
    if (!taskId || !newStatus || newStatus === oldStatus) return;

    const previousBoard = board;

    const task = board[oldStatus]?.find(
      (item) => item._id === taskId
    );

    if (!task) return;

    const optimisticBoard = {
      ...board,
      [oldStatus]: board[oldStatus].filter(
        (item) => item._id !== taskId
      ),
      [newStatus]: [
        { ...task, status: newStatus },
        ...board[newStatus],
      ],
    };

    setBoard(optimisticBoard);

    try {
      await api.patch(`/tasks/${taskId}`, {
        status: newStatus,
      });

      toast.success(`Task moved to ${newStatus}`);
    } catch (error) {
      console.error("Failed to update task status:", error);
      setBoard(previousBoard);

      toast.error(
        error.response?.data?.message || "Failed to move task"
      );
    }
  };

  /* ------------------------------- DRAG DROP ------------------------------- */

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over) return;

    const taskId = active.id;
    const destination = over.id;

    const oldStatus = STATUSES.find((status) =>
      board[status].some((task) => task._id === taskId)
    );

    if (!oldStatus) return;

    let newStatus = destination;

    if (!STATUSES.includes(newStatus)) {
      const destinationTask = STATUSES
        .flatMap((status) => board[status])
        .find((task) => task._id === destination);

      if (!destinationTask) return;

      newStatus = destinationTask.status;
    }

    if (!STATUSES.includes(newStatus)) return;

    updateTaskStatus(taskId, newStatus, oldStatus);
  };

  /* --------------------------------- RENDER -------------------------------- */

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-8">
        {/* PAGE HEADER */}

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ListTodo size={21} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                  Tasks
                </h1>

                <p className="mt-0.5 text-sm text-slate-500">
                  Manage and track your project tasks.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={!selectedProject}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Create Task
          </button>
        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Tasks
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  {allTasks.length}
                </h2>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <ListTodo size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  In Progress
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  {board["In Progress"].length}
                </h2>
              </div>

              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Completed
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-800">
                  {completedCount}
                </h2>
              </div>

              <div className="rounded-xl bg-green-50 p-3 text-green-600">
                <CheckCircle2 size={21} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Overdue Tasks
                </p>
                <h2 className="mt-2 text-2xl font-bold text-red-600">
                  {overdueCount}
                </h2>
              </div>

              <div className="rounded-xl bg-red-50 p-3 text-red-600">
                <AlertCircle size={21} />
              </div>
            </div>
          </div>
        </div>

        {/* PROJECT SELECTOR */}

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-800">
                Select Project
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Choose a project to view and manage its tasks.
              </p>
            </div>

            <div className="w-full sm:max-w-xs">
              <select
                value={selectedProject}
                onChange={(event) =>
                  setSelectedProject(event.target.value)
                }
                disabled={projects.length === 0}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50 disabled:bg-slate-50"
              >
                {projects.length === 0 ? (
                  <option value="">No projects available</option>
                ) : (
                  projects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>
        </div>

        {/* FILTERS */}

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                <SlidersHorizontal size={17} />
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Filters and Sorting
                </h2>

                <p className="text-xs text-slate-500">
                  Refine the tasks displayed on your board.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              disabled={!hasActiveFilters}
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <X size={14} />
              Clear Filters
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {/* SEARCH */}

            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search task title..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              />
            </div>

            {/* PRIORITY FILTER */}

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={priorityFilter}
                onChange={(event) =>
                  setPriorityFilter(event.target.value)
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-600 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              >
                <option value="All">All Priorities</option>

                {PRIORITIES.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority} Priority
                  </option>
                ))}
              </select>
            </div>

            {/* STATUS FILTER */}

            <div className="relative">
              <CheckCircle2
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value)
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-600 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              >
                <option value="All">All Statuses</option>

                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            {/* DUE DATE SORT */}

            <div className="relative">
              <Calendar
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <select
                value={dueDateSort}
                onChange={(event) =>
                  setDueDateSort(event.target.value)
                }
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-600 outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              >
                <option value="none">Default Due Date Order</option>
                <option value="earliest">Earliest Due Date</option>
                <option value="latest">Latest Due Date</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {visibleTaskCount}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-700">
                {allTasks.length}
              </span>{" "}
              tasks
            </p>

            {hasActiveFilters && (
              <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-blue-600">
                Filters applied
              </span>
            )}
          </div>
        </div>

        {/* KANBAN BOARD */}

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Kanban Board
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Drag and drop tasks between columns to update their status.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-400">
              <GripVertical size={15} />
              Drag tasks to change status
            </div>
          </div>

          {!selectedProject ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
              <ListTodo size={38} className="mb-3 text-slate-300" />

              <h3 className="font-semibold text-slate-700">
                No project selected
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Create or select a project to manage its tasks.
              </p>
            </div>
          ) : loading ? (
            <div className="flex min-h-[250px] items-center justify-center">
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <Loader2 size={20} className="animate-spin text-blue-600" />
                Loading tasks...
              </div>
            </div>
          ) : allTasks.length === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
              <div className="mb-3 rounded-2xl bg-blue-50 p-4 text-blue-500">
                <ListTodo size={30} />
              </div>

              <h3 className="font-semibold text-slate-700">
                No tasks found
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Create your first task to get started.
              </p>

              <button
                type="button"
                onClick={openCreateModal}
                className="mt-4 flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                <Plus size={16} />
                Create Task
              </button>
            </div>
          ) : visibleTaskCount === 0 ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center text-center">
              <Search size={30} className="mb-3 text-slate-300" />

              <h3 className="font-semibold text-slate-700">
                No matching tasks
              </h3>

              <p className="mt-1 text-sm text-slate-400">
                Try changing your filters or clearing them.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragEnd={handleDragEnd}
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                {STATUSES.map((status) => (
                  <KanbanColumn
                    key={status}
                    status={status}
                    tasks={filteredBoard[status]}
                    onEdit={openEditModal}
                    onDelete={setDeleteTask}
                  />
                ))}
              </div>
            </DndContext>
          )}
        </div>
      </div>

      {/* CREATE / EDIT MODAL */}

      <TaskModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSaveTask}
        form={form}
        setForm={setForm}
        projects={projects}
        selectedProject={selectedProject}
        isEditing={isEditing}
        saving={saving}
      />

      {/* DELETE CONFIRMATION MODAL */}

      <DeleteModal
        task={deleteTask}
        onClose={() => !deleting && setDeleteTask(null)}
        onConfirm={handleDeleteTask}
        deleting={deleting}
      />
    </DashboardLayout>
  );
};

export default Tasks;