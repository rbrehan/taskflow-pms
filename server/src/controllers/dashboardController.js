const Project = require("../models/Project");
const Task = require("../models/Task");

// GET DASHBOARD STATISTICS
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.user._id;

    // Find all projects owned by the logged-in user
    const projects = await Project.find({
      owner: userId,
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    // Get all project IDs owned by the user
    const projectIds = await Project.find({
      owner: userId,
    }).distinct("_id");

    // Calculate project statistics
    const [
      totalProjects,
      activeProjects,
      completedProjects,
      totalTasks,
      pendingTasks,
      inProgressTasks,
      reviewTasks,
      completedTasks,
      recentTasks,
    ] = await Promise.all([
      Project.countDocuments({ owner: userId }),

      Project.countDocuments({
        owner: userId,
        status: "Active",
      }),

      Project.countDocuments({
        owner: userId,
        status: "Completed",
      }),

      Task.countDocuments({
        project: { $in: projectIds },
      }),

      Task.countDocuments({
        project: { $in: projectIds },
        status: "Todo",
      }),

      Task.countDocuments({
        project: { $in: projectIds },
        status: "In Progress",
      }),

      Task.countDocuments({
        project: { $in: projectIds },
        status: "Review",
      }),

      Task.countDocuments({
        project: { $in: projectIds },
        status: "Done",
      }),

      Task.find({
        project: { $in: projectIds },
      })
        .sort({ updatedAt: -1 })
        .limit(5)
        .populate("project", "name")
        .populate("assignedTo", "name email")
        .lean(),
    ]);

    // Calculate overall task completion percentage
    const completionPercentage =
      totalTasks === 0
        ? 0
        : Math.round((completedTasks / totalTasks) * 100);

    return res.status(200).json({
      success: true,

      stats: {
        totalProjects,
        activeProjects,
        completedProjects,

        totalTasks,
        pendingTasks,
        inProgressTasks,
        reviewTasks,
        completedTasks,

        completionPercentage,
      },

      recentProjects: projects,
      recentTasks,
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics.",
    });
  }
};

module.exports = {
  getDashboardStats,
};