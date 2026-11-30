import { useEffect, useState } from "react";
import {
  FolderKanban,
  Activity,
  ListTodo,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";

import api from "../../api/axios";
import DashboardLayout from "../../components/layout/DashboardLayout";
import StatCard from "../../components/dashboard/StateCard";
import TaskProgress from "../../components/dashboard/TaskProgress";
import RecentProjects from "../../components/dashboard/RecentProjects";
import RecentTasks from "../../components/dashboard/RecentTasks";

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
  try {
    const response = await api.get("/dashboard");
    setDashboardData(response.data);
  } catch (error) {
    console.error("Dashboard fetch error:", error);
    setError(
      error.response?.data?.message || "Failed to load dashboard."
    );
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
  let ignore = false;

  const loadDashboard = async () => {
    try {
      const response = await api.get("/dashboard");

      if (!ignore) {
        setDashboardData(response.data);
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);

      if (!ignore) {
        setError(
          error.response?.data?.message ||
          "Unable to load dashboard. Please try again."
        );
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  };

  loadDashboard();

  return () => {
    ignore = true;
  };
}, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="mt-4 text-sm text-gray-500">
              Loading your dashboard...
            </p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
          <p className="font-medium text-red-600">{error}</p>

          <button
            onClick={() => {
              setError("");
              setLoading(true);
              fetchDashboard();
            }}
            className="mt-5 flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const stats = dashboardData?.stats || {};

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Welcome */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Welcome back!
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Here's what's happening with your workspace today.
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Projects"
            value={stats.totalProjects}
            icon={FolderKanban}
            color="bg-blue-50 text-blue-600"
            description="All your projects"
          />

          <StatCard
            title="Active Projects"
            value={stats.activeProjects}
            icon={Activity}
            color="bg-green-50 text-green-600"
            description="Currently in progress"
          />

          <StatCard
            title="Total Tasks"
            value={stats.totalTasks}
            icon={ListTodo}
            color="bg-purple-50 text-purple-600"
            description="Tasks across projects"
          />

          <StatCard
            title="Completed Tasks"
            value={stats.completedTasks}
            icon={CheckCircle2}
            color="bg-amber-50 text-amber-600"
            description="Successfully completed"
          />
        </div>

        {/* Progress */}
        <TaskProgress stats={stats} />

        {/* Recent Projects */}
        <RecentProjects projects={dashboardData?.recentProjects || []} />

        {/* Recent Tasks */}
        <RecentTasks tasks={dashboardData?.recentTasks || []} />

      </div>
    </DashboardLayout>
  );
};

export default Dashboard;