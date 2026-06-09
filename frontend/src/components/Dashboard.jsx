import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, GraduationCap, BookOpen, UserPlus, Plus, Calendar, Mail } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function Dashboard() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    async function fetchStudents() {
      try {
        const data = await api.getAll();
        setStudents(data);
      } catch (err) {
        showToast(err.message || 'Failed to fetch dashboard metrics.', 'error');
      } finally {
        setLoading(false);
      }
    }
    fetchStudents();
  }, [showToast]);

  // Calculations for dashboard metrics
  const totalStudents = students.length;
  
  const uniqueBranches = new Set(students.map(s => s.branch.trim().toUpperCase())).size;
  const uniqueDepts = new Set(students.map(s => s.department.trim().toUpperCase())).size;
  
  // Get recent 5 registrations
  const recentStudents = students.slice(0, 5);

  // Group by department for visual breakdown
  const deptBreakdown = students.reduce((acc, student) => {
    const dept = student.department.trim();
    acc[dept] = (acc[dept] || 0) + 1;
    return acc;
  }, {});

  const deptArray = Object.keys(deptBreakdown).map(name => ({
    name,
    count: deptBreakdown[name],
    percentage: Math.round((deptBreakdown[name] / totalStudents) * 100)
  })).sort((a, b) => b.count - a.count).slice(0, 4);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="spinner" style={{ borderTopColor: 'var(--color-primary)' }}></div>
      </div>
    );
  }

  return (
    <div>
      {/* Dashboard Welcome Header */}
      <div style={{ marginBottom: '2rem', animation: 'scaleUp var(--transition-normal)' }}>
        <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
          Student Administration Dashboard
        </h1>
        <p style={{ color: 'var(--color-text-muted)', fontSize: '0.95rem' }}>
          Welcome back. Here is the registration overview for the current academic year.
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon primary">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Total Registered</span>
            <span className="stat-value">{totalStudents}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon success">
            <GraduationCap size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Branches</span>
            <span className="stat-value">{uniqueBranches}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon info">
            <BookOpen size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Departments</span>
            <span className="stat-value">{uniqueDepts}</span>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">
            <UserPlus size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-label">Recent Reg. (Today)</span>
            <span className="stat-value">
              {students.filter(s => {
                const today = new Date().toDateString();
                const regDate = new Date(s.created_at).toDateString();
                return today === regDate;
              }).length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1.1fr', gap: '1.5rem' }}>
        
        {/* Left Side: Recent Registrations list */}
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">Recent Registrations</h2>
            <Link to="/records" className="btn btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}>
              View All
            </Link>
          </div>
          
          {recentStudents.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem' }}>
              <Users size={40} />
              <h3>No Students Registered Yet</h3>
              <p>Add students to see details here.</p>
              <Link to="/register" className="btn btn-primary">
                Register Student
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentStudents.map((student) => (
                <div 
                  key={student.id} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.875rem 1rem',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius-md)',
                    transition: 'all var(--transition-fast)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--color-primary)';
                    e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-color)';
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div 
                      style={{
                        width: '2.5rem',
                        height: '2.5rem',
                        borderRadius: '50%',
                        backgroundColor: 'var(--color-primary-light)',
                        color: 'var(--color-primary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '0.9rem'
                      }}
                    >
                      {student.first_name[0]}{student.last_name[0]}
                    </div>
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-secondary)' }}>
                        {student.first_name} {student.last_name}
                      </h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Mail size={12} /> {student.email}
                      </p>
                    </div>
                  </div>
                  
                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span className="badge badge-branch">{student.branch}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-light)', display: 'flex', alignItems: 'center', gap: '0.25rem', justifyContent: 'flex-end' }}>
                      <Calendar size={12} /> {new Date(student.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Department Distribution & Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: '1.25rem' }}>Department Breakdown</h2>
            
            {deptArray.length === 0 ? (
              <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No records to show breakdown.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                {deptArray.map((dept) => (
                  <div key={dept.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 500, marginBottom: '0.35rem' }}>
                      <span style={{ color: 'var(--color-text)' }}>{dept.name}</span>
                      <span style={{ color: 'var(--color-text-muted)', fontWeight: 600 }}>{dept.count} ({dept.percentage}%)</span>
                    </div>
                    <div style={{ height: '0.5rem', backgroundColor: 'var(--border-color)', borderRadius: '9999px', overflow: 'hidden' }}>
                      <div 
                        style={{ 
                          width: `${dept.percentage}%`, 
                          height: '100%', 
                          backgroundColor: 'var(--color-primary)',
                          borderRadius: '9999px'
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card" style={{ backgroundColor: 'var(--color-secondary)', color: 'white' }}>
            <h2 className="card-title" style={{ color: 'white', marginBottom: '0.5rem' }}>Quick Registration</h2>
            <p style={{ color: 'var(--color-text-light)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Create a student enrollment form instantly. All fields are audited and validated.
            </p>
            <Link to="/register" className="btn btn-primary" style={{ backgroundColor: 'white', color: 'var(--color-secondary)', width: '100%' }}>
              Launch Form Builder
            </Link>
          </div>

        </div>

      </div>

      {/* Responsive adjustments for two-column grid */}
      <style>{`
        @media (max-width: 992px) {
          div[style*="grid-template-columns: 1.6fr 1.1fr"] {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* Floating Action Button (FAB) */}
      <Link to="/register" className="floating-btn" title="Add Student Record">
        <Plus size={24} />
      </Link>
    </div>
  );
}
