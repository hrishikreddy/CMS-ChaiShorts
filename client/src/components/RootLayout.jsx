import { Outlet } from "react-router-dom";
import { useState } from "react";
import { LogOut, UserCircle2 } from "lucide-react";
import { useAuthStore } from "../store/authStore";

export default function Layout() {
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ✅ Top bar only */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* left logo/title */}
          <div className="flex items-center gap-2 font-extrabold text-gray-900">
            <div className="h-9 w-9 rounded-xl bg-yellow-600 text-white grid place-items-center font-black">
              C
            </div>
            <span>ChaiShorts</span>
          </div>

          {/* ✅ Profile icon top-right */}
          <div className="relative">
            <button
              onClick={() => setOpen((v) => !v)}
              className="h-10 w-10 rounded-full border border-gray-200 bg-white hover:bg-gray-100 transition grid place-items-center"
              title="Profile"
            >
              <UserCircle2 className="text-gray-700" />
            </button>

            {/* Dropdown */}
            {open && (
              <div
                className="absolute right-0 mt-2 w-56 rounded-2xl border border-gray-200 bg-white shadow-lg overflow-hidden"
                onMouseLeave={() => setOpen(false)}
              >
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-xs text-gray-500 font-semibold">
                    Signed in as
                  </p>
                  <p className="text-sm font-bold text-gray-900 truncate">
                    {user?.email || "admin@example.com"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user?.role || "Admin"}
                  </p>
                </div>

                <button
                  onClick={logout}
                  className="w-full px-4 py-3 text-left flex items-center gap-2 text-sm font-bold text-red-600 hover:bg-red-50 transition"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ✅ Full width content (no sidebar) */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <Outlet />
      </main>
    </div>
  );
}
