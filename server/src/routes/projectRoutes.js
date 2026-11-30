const express = require("express");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All project routes require authentication
router.use(protect);

// Create a project
router.post("/", createProject);

// Get all projects
router.get("/", getProjects);

// Get a single project
router.get("/:id", getProjectById);

// Update a project
router.patch("/:id", updateProject);

// Delete a project
router.delete("/:id", deleteProject);

module.exports = router;