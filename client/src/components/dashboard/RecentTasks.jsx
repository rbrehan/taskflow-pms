import { CalendarDays, CheckCircle2 } from "lucide-react";

const RecentTasks = ({ tasks = [] }) => {
  const priorityStyles = {
    Low: "bg-gray-100 text-gray-600",
    Medium: "bg-amber-50 text-amber-700",
    High: "bg-red-50 text-red-600",
  };

  const statusStyles = {
    Todo: "bg-gray-100 text-gray-600",
    "In Progress": "bg-blue-50 text-blue-700",
    Review: "bg-amber-50 text-amber-700",
    Done: "bg-green-50 text-green-700",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">Recent Tasks</h3>
          <p className="mt-1 text-sm text-gray-500">
            Your latest task updates
          </p>
        </div>

        <CheckCircle2 size={21} className="text-gray-400" />
      </div>

      {tasks.length === 0 ? (
        <p className="py-8 text-center text-sm text-gray-500">
          No tasks available yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100 text-xs text-gray-400">
                <th className="pb-3 font-medium">Task</th>
                <th className="pb-3 font-medium">Priority</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium">Due Date</th>
              </tr>
            </thead>

            <tbody>
              {tasks.map((task) => (
                <tr key={task._id} className="border-b border-gray-50 last:border-0">
                  <td className="py-4 pr-4">
                    <p className="min-w-32 text-sm font-medium text-gray-800">
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-gray-400">
                      {task.project?.name || "No project"}
                    </p>
                  </td>

                  <td className="py-4 pr-4">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priorityStyles[task.priority] || "bg-gray-100 text-gray-600"}`}>
                      {task.priority}
                    </span>
                  </td>

                  <td className="py-4 pr-4">
                    <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status] || "bg-gray-100 text-gray-600"}`}>
                      {task.status}
                    </span>
                  </td>

                  <td className="py-4 text-xs text-gray-500 whitespace-nowrap">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={13} />
                      {task.dueDate
                        ? new Date(task.dueDate).toLocaleDateString()
                        : "No date"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecentTasks;