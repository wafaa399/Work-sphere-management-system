import { NavLink } from "react-router-dom";
import { getUser } from "../utils/auth";
import "../styles/appnav.css";


function AppNav() {
  const isAdmin = getUser()?.role === "Admin";

  return (
    <nav className="app-nav">
      <div className="app-nav-logo">
        <div className="logo-icon">W</div>
        <span>WorkSphere</span>
      </div>

      <div className="app-nav-links">
        {isAdmin && (
          <>
            <NavLink to="/admin" end>Dashboard</NavLink>
            <NavLink to="/admin/employees">Employees</NavLink>
          </>
        )}
        <NavLink to="/projects">Projects</NavLink>
         <NavLink to="/tasks">Tasks</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </div>
      
    </nav>
  );
}

export default AppNav;
