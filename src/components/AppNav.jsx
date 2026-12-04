import { NavLink } from "react-router-dom";
import "../styles/appnav.css";


function AppNav() {
  return (
    <nav className="app-nav">
      <div className="app-nav-logo">
        <div className="logo-icon">W</div>
        <span>WorkSphere</span>
      </div>

      <div className="app-nav-links">
        <NavLink to="/projects">Projects</NavLink>
         <NavLink to="/tasks">Tasks</NavLink>
        <NavLink to="/profile">Profile</NavLink>
      </div>
      
    </nav>
  );
}

export default AppNav;
