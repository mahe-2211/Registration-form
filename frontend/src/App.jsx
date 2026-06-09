import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, Link } from 'react-router-dom';
import { GraduationCap, LayoutDashboard, Database, PlusCircle } from 'lucide-react';
import { ToastProvider } from './context/ToastContext';
import Dashboard from './components/Dashboard';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';

export default function App() {
  return (
    <ToastProvider>
      <Router>
        <div className="app-container">
          
          {/* Professional Header Navigation */}
          <nav className="navbar">
            <Link to="/" className="nav-brand">
              <GraduationCap size={28} />
              <span>CampusPortal Admin</span>
            </Link>
            
            <div className="nav-links">
              <NavLink 
                to="/" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                end
              >
                <LayoutDashboard size={18} />
                <span>Dashboard</span>
              </NavLink>
              
              <NavLink 
                to="/records" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <Database size={18} />
                <span>Records Registry</span>
              </NavLink>
              
              <NavLink 
                to="/register" 
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                <PlusCircle size={18} />
                <span>New Register</span>
              </NavLink>
            </div>
          </nav>

          {/* Main Content Viewport */}
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/records" element={<StudentList />} />
              <Route path="/register" element={<StudentForm />} />
              <Route path="/edit/:id" element={<StudentForm />} />
            </Routes>
          </main>

          {/* Clean Portal Footer */}
          <footer className="footer">
            <p>&copy; {new Date().getFullYear()} CampusPortal Student Registration Management System. All rights reserved.</p>
          </footer>
          
        </div>
      </Router>
    </ToastProvider>
  );
}
