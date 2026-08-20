import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useNotifications } from "../../../context/notificationContext";

export default function MobileMenu({ user, navItems, setMobileMenuOpen }) {
  const { pendingCount } = useNotifications();

  return (
    <>
      {/* Backdrop */}
      <div
        className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Slide-in Panel */}
      <div className="lg:hidden fixed top-16 left-0 w-72 h-[calc(100vh-4rem)] bg-white shadow-xl z-40 overflow-y-auto animate-slide-in">
        <div className="p-4">
          {/* User Profile Section */}
          <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
            <div className="flex items-center gap-3">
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
              <div className="flex-1">
                <p className="font-semibold text-gray-800">
                  {user?.firstName || "User"}
                </p>
                <p className="text-xs text-gray-500">
                  @{user?.username || "user"}
                </p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? "bg-blue-50 text-blue-600 font-medium"
                      : "text-gray-700 hover:bg-gray-100"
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

          {/* Logout Button */}
          <button className="w-full flex items-center gap-3 px-4 py-3 mt-6 text-red-600 hover:bg-red-50 rounded-lg transition-colors">
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
