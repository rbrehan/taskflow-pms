const TaskProgress = ({ stats }) => {
  const total = stats?.totalTasks || 0;

  const items = [
    { label: "To Do", value: stats?.pendingTasks || 0, color: "bg-gray-400" },
    { label: "In Progress", value: stats?.inProgressTasks || 0, color: "bg-blue-500" },
    { label: "Review", value: stats?.reviewTasks || 0, color: "bg-amber-500" },
    { label: "Completed", value: stats?.completedTasks || 0, color: "bg-green-500" },
  ];

  const percentage = Math.min(
    100,
    Math.max(0, Number(stats?.completionPercentage) || 0)
  );

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">Task Progress</h3>
          <p className="mt-1 text-sm text-gray-500">
            Overview of your task completion
          </p>
        </div>

        <span className="text-xl font-bold text-blue-600">
          {percentage}%
        </span>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-blue-600 transition-all duration-500"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-5">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-3">
            <span className={`h-3 w-3 rounded-full ${item.color}`} />
            <div>
              <p className="text-sm font-medium text-gray-700">
                {item.label}
              </p>
              <p className="text-sm text-gray-500">
                {item.value} / {total} tasks
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskProgress;