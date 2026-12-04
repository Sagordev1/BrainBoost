import { NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { user } = useAuth() || {};
  const linkClass = ({ isActive }) => (isActive ? "active" : undefined);

  return (
    <header className="header">
      <Link to="/" className="logo">BrainBoost</Link>
      <nav className="navbar">
        <NavLink to="/about" className={linkClass}>About</NavLink>
        <NavLink to="/startquiz" className={linkClass}>Categories</NavLink>
        <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
        {user?.role === "teacher" && <NavLink to="/teacher" className={linkClass}>Teacher</NavLink>}
        <NavLink to="/account" className={linkClass}>Account</NavLink>
      </nav>
    </header>
  );
}