const express = require("express");

const {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  getKanbanBoard,
} = require("../controllers/taskController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All task routes require authentication
router.use(protect);

// Create a task
router.post("/", createTask);

// Get all tasks (supports search, filters and sorting)
router.get("/", getTasks);

// Get Kanban board for a project
router.get("/kanban", getKanbanBoard);

// Get a single task
router.get("/:id", getTaskById);

// Update a task
router.patch("/:id", updateTask);

// Delete a task
router.delete("/:id", deleteTask);

module.exports = router;