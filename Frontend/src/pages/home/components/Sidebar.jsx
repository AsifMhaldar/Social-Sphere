import { NavLink } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import SocialSphere from "../../../assets/socialsphere.png";
import { useNotifications } from "../../../context/notificationContext";

export default function Sidebar({ user, navItems }) {
  const { pendingCount } = useNotifications();

  return (
    <aside className="hidden lg:block fixed left-0 top-0 w-72 h-screen bg-white border-r shadow-sm overflow-y-auto">
      <div className="p-6">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <img
            src={SocialSphere}
            className="w-10 h-10 rounded-xl shadow-md"
            alt="SocialSphere logo"
          />
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            SocialSphere
          </h1>
        </div>

        {/* Navigation */}
        <nav className="space-y-1 mb-8">
          {navItems.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? "bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600 font-medium border-l-4 border-blue-600"
                    : "text-gray-700 hover:bg-gray-100 hover:pl-6"
                }`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
              {item.to === "/notifications" && pendingCount > 0 && (
                <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-red-500 text-white text-xs font-semibold flex items-center justify-center">
                  {pendingCount > 99 ? "99+" : pendingCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* User Profile Card */}
        <NavLink
          to={`/profile/${user?._id}`}
          className="block mt-auto border-t pt-6"
        >
          <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl hover:shadow-md transition-shadow">
            {user?.profilePic ? (
              <img
                src={user.profilePic}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                alt="profile"
              />
            ) : (
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full text-white flex items-center justify-center font-bold text-lg shadow">
                {user?.firstName?.[0] || user?.username?.[0] || "U"}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800 truncate">
                {user?.firstName || "User"} {user?.lastName || ""}
              </p>
              <p className="text-xs text-gray-500 truncate">
                @{user?.username || "user"}
              </p>
            </div>
            <MoreHorizontal size={18} className="text-gray-400" />
          </div>
        </NavLink>
      </div>
    </aside>
  );
}
