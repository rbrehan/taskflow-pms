const mongoose = require("mongoose");
const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      assignedTo,
      priority,
      status,
      dueDate,
    } = req.body;

    if (!title || !project) {
      return res.status(400).json({
        success: false,
        message: "Task title and project are required.",
      });
    }

    // Verify project ownership
    const existingProject = await Project.findOne({
      _id: project,
      owner: req.user._id,
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // Validate assigned user
    if (assignedTo) {
      const userExists = await User.findById(assignedTo);

      if (!userExists) {
        return res.status(404).json({
          success: false,
          message: "Assigned user not found.",
        });
      }
    }

    const task = await Task.create({
      title,
      description,
      project,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority,
      status,
      dueDate: dueDate || null,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      task,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create task.",
    });
  }
};

// GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const {
      project,
      search,
      status,
      priority,
      sort = "newest",
    } = req.query;

    // Only access tasks from projects owned by logged-in user
    const ownedProjects = await Project.find({
      owner: req.user._id,
    }).select("_id");

    const projectIds = ownedProjects.map((item) => item._id);

    const filter = {
      project: { $in: projectIds },
    };

    if (project) {
      if (!mongoose.isValidObjectId(project)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID.",
        });
      }

      if (!projectIds.some((id) => id.equals(project))) {
        return res.status(404).json({
          success: false,
          message: "Project not found.",
        });
      }

      filter.project = project;
    }

    if (search && search.trim()) {
      filter.title = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    if (status) {
      if (!["Todo", "In Progress", "Review", "Done"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status.",
        });
      }

      filter.status = status;
    }

    if (priority) {
      if (!["Low", "Medium", "High"].includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task priority.",
        });
      }

      filter.priority = priority;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      dueDate: { dueDate: 1 },
      priority: { priority: 1 },
    };

    if (!sortOptions[sort]) {
      return res.status(400).json({
        success: false,
        message: "Invalid sort option.",
      });
    }

    const tasks = await Task.find(filter)
      .sort(sortOptions[sort])
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("project", "name status");

    return res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch tasks.",
    });
  }
};

// GET KANBAN BOARD
const getKanbanBoard = async (req, res) => {
  try {
    const { project } = req.query;

    if (!project || !mongoose.isValidObjectId(project)) {
      return res.status(400).json({
        success: false,
        message: "A valid project ID is required.",
      });
    }

    // Verify project ownership
    const existingProject = await Project.findOne({
      _id: project,
      owner: req.user._id,
    });

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    // Fetch all tasks belonging to the project
    const tasks = await Task.find({
      project,
    })
      .sort({ createdAt: -1 })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .lean();

    // Group tasks by status
    const board = {
      Todo: [],
      "In Progress": [],
      Review: [],
      Done: [],
    };

    tasks.forEach((task) => {
      board[task.status].push(task);
    });

    return res.status(200).json({
      success: true,
      project: {
        _id: existingProject._id,
        name: existingProject.name,
      },
      board,
      totalTasks: tasks.length,
    });
  } catch (error) {
    console.error("Get Kanban board error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch Kanban board.",
    });
  }
};

// GET SINGLE TASK
const getTaskById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const ownedProjects = await Project.find({
      owner: req.user._id,
    }).select("_id");

    const projectIds = ownedProjects.map((item) => item._id);

    const task = await Task.findOne({
      _id: req.params.id,
      project: { $in: projectIds },
    })
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("project", "name status");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    console.error("Get task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch task.",
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "assignedTo",
      "priority",
      "status",
      "dueDate",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Verify task belongs to user's project
    const ownedProjects = await Project.find({
      owner: req.user._id,
    }).select("_id");

    const projectIds = ownedProjects.map((item) => item._id);

    const task = await Task.findOne({
      _id: req.params.id,
      project: { $in: projectIds },
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    if (updates.assignedTo) {
      const userExists = await User.findById(updates.assignedTo);

      if (!userExists) {
        return res.status(404).json({
          success: false,
          message: "Assigned user not found.",
        });
      }
    }

    Object.assign(task, updates);

    await task.save();

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
      task,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Update task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update task.",
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const ownedProjects = await Project.find({
      owner: req.user._id,
    }).select("_id");

    const projectIds = ownedProjects.map((item) => item._id);

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      project: { $in: projectIds },
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
    });
  } catch (error) {
    console.error("Delete task error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete task.",
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getKanbanBoard,
};