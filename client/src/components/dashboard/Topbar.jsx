import { Menu, Bell, Search } from "lucide-react";
import { useAuth } from "../../context/useAuth";

const Topbar = ({ setIsOpen }) => {
  const { user } = useAuth();

  const userName = user?.name || user?.fullName || "User";

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setIsOpen(true)}
          className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            Dashboard
          </h1>
          <p className="hidden text-xs text-gray-500 sm:block">
            Manage your work and track progress.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 md:flex">
          <Search size={17} className="text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            className="w-32 bg-transparent text-sm outline-none placeholder:text-gray-400"
          />
        </div>

        <button className="relative rounded-xl p-2 text-gray-500 hover:bg-gray-100">
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="flex items-center gap-3 border-l border-gray-200 pl-3 sm:pl-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
            {userName.charAt(0).toUpperCase()}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-gray-800">
              {userName}
            </p>
            <p className="text-xs text-gray-500">
              Workspace Member
            </p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Topbar;