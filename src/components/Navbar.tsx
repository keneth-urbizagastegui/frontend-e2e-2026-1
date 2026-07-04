import { Car, History, LogOut, User as UserIcon } from "lucide-react";
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const dashboardPath = user.role === "DRIVER" ? "/driver" : "/passenger";

  return (
    <div className="navbar bg-base-200 border-b border-base-300 px-4 md:px-8 shadow-sm">
      <div className="flex-1">
        <Link
          to={dashboardPath}
          className="flex items-center gap-2 font-extrabold text-xl text-primary tracking-wider hover:opacity-90"
        >
          <Car className="h-6 w-6 text-primary" />
          <span>
            UBER<span className="text-secondary">CLONE</span>
          </span>
        </Link>
      </div>

      <div className="flex-none gap-4">
        {/* Navigation Links */}
        <div className="flex items-center gap-1 md:gap-2">
          <Link
            to={dashboardPath}
            className="btn btn-ghost btn-sm normal-case flex items-center gap-1.5"
          >
            Dashboard
          </Link>
          <Link
            to="/history"
            className="btn btn-ghost btn-sm normal-case flex items-center gap-1.5"
          >
            <History className="h-4 w-4" />
            <span className="hidden sm:inline">Historial</span>
          </Link>
        </div>

        <div className="divider divider-horizontal my-2"></div>

        {/* User Profile Info and Dropdown */}
        <div className="flex items-center gap-3">
          <div className="flex-col text-right hidden sm:flex">
            <span className="text-sm font-semibold">
              {user.firstName} {user.lastName}
            </span>
            <div className="flex items-center gap-1.5 justify-end">
              <span
                className={`badge badge-xs ${user.role === "DRIVER" ? "badge-secondary" : "badge-primary"} font-bold`}
              >
                {user.role === "DRIVER" ? "CONDUCTOR" : "PASAJERO"}
              </span>
              {user.role === "DRIVER" && (
                <span className="text-xs font-semibold text-warning flex items-center gap-0.5">
                  ★ {user.rating.toFixed(1)}
                </span>
              )}
            </div>
          </div>

          <div className="dropdown dropdown-end">
            <label
              tabIndex={0}
              className="btn btn-ghost btn-circle avatar bg-neutral text-neutral-content flex items-center justify-center"
            >
              <div className="w-10 rounded-full flex items-center justify-center">
                <UserIcon className="h-5 w-5 mx-auto mt-2" />
              </div>
            </label>
            <ul
              tabIndex={0}
              className="menu menu-sm dropdown-content mt-3 z-1 p-2 shadow bg-base-100 rounded-box w-52 border border-base-300"
            >
              <li className="sm:hidden p-2 border-b border-base-300">
                <div className="flex flex-col items-start gap-1 p-0">
                  <span className="font-bold text-sm">
                    {user.firstName} {user.lastName}
                  </span>
                  <div className="flex items-center gap-1">
                    <span
                      className={`badge badge-xs ${user.role === "DRIVER" ? "badge-secondary" : "badge-primary"} font-bold`}
                    >
                      {user.role === "DRIVER" ? "CONDUCTOR" : "PASAJERO"}
                    </span>
                    {user.role === "DRIVER" && (
                      <span className="text-xs font-semibold text-warning">
                        ★ {user.rating.toFixed(1)}
                      </span>
                    )}
                  </div>
                </div>
              </li>
              <li>
                <button
                  onClick={handleLogout}
                  className="text-error flex items-center gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Cerrar Sesión
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
