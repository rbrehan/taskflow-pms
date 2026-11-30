const Project = require("../models/Project");

// @desc    Create a new project
// @route   POST /api/projects
// @access  Private
const createProject = async (req, res) => {
  try {
    const { name, description, startDate, deadline, status } = req.body;

    if (!name || !startDate || !deadline) {
      return res.status(400).json({
        success: false,
        message: "Name, start date, and deadline are required.",
      });
    }

    const project = await Project.create({
      name,
      description,
      startDate,
      deadline,
      status,
      owner: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create project.",
    });
  }
};

// @desc    Get all projects belonging to logged-in user
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    const { search, sort = "newest" } = req.query;

    const filter = { owner: req.user._id };

    if (search && search.trim()) {
      filter.name = { $regex: search.trim(), $options: "i" };
    }

    const sortOption =
      sort === "oldest"
        ? { createdAt: 1 }
        : sort === "name"
        ? { name: 1 }
        : { createdAt: -1 };

    const projects = await Project.find(filter)
      .sort(sortOption)
      .populate("owner", "name email");

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects.",
    });
  }
};

// @desc    Get a single project
// @route   GET /api/projects/:id
// @access  Private
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      owner: req.user._id,
    }).populate("owner", "name email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID.",
    });
  }
};

// @desc    Update a project
// @route   PATCH /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "startDate",
      "deadline",
      "status",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.id,
        owner: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update project.",
    });
  }
};

// @desc    Delete a project
// @route   DELETE /api/projects/:id
// @access  Private
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid project ID.",
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
};