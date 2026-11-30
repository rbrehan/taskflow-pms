import { FolderKanban, CalendarDays } from "lucide-react";

const RecentProjects = ({ projects = [] }) => {
  const statusStyles = {
    Planning: "bg-amber-50 text-amber-700",
    Active: "bg-green-50 text-green-700",
    Completed: "bg-blue-50 text-blue-700",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">Recent Projects</h3>
          <p className="mt-1 text-sm text-gray-500">
            Your latest projects
          </p>
        </div>

        <FolderKanban className="text-gray-400" size={21} />
      </div>

      {projects.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          No projects available yet.
        </p>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => (
            <div
              key={project._id}
              className="flex flex-col gap-3 rounded-xl border border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <h4 className="font-medium text-gray-800">
                  {project.name}
                </h4>

                <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <CalendarDays size={14} />
                  Deadline:{" "}
                  {project.deadline
                    ? new Date(project.deadline).toLocaleDateString()
                    : "Not specified"}
                </div>
              </div>

              <span
                className={`w-fit rounded-full px-3 py-1 text-xs font-medium ${
                  statusStyles[project.status] || "bg-gray-100 text-gray-600"
                }`}
              >
                {project.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RecentProjects;