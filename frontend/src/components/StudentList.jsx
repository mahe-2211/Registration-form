import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, Edit, Trash2, Users, AlertTriangle, Plus, Calendar, FilterX } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function StudentList() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  
  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();
  const { showToast } = useToast();

  const fetchStudents = async () => {
    try {
      const data = await api.getAll();
      setStudents(data);
    } catch (err) {
      showToast(err.message || 'Failed to fetch student records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // Filter options list derived from data
  const branchesList = [...new Set(students.map(s => s.branch.trim()))].sort();
  const departmentsList = [...new Set(students.map(s => s.department.trim()))].sort();

  // Filter logic
  const filteredStudents = students.filter(student => {
    const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
    const regNum = student.register_number.toLowerCase();
    const query = searchQuery.toLowerCase();
    
    const matchesSearch = fullName.includes(query) || regNum.includes(query);
    const matchesBranch = branchFilter === '' || student.branch === branchFilter;
    const matchesDept = deptFilter === '' || student.department === deptFilter;
    
    return matchesSearch && matchesBranch && matchesDept;
  });

  // Delete handlers
  const openDeleteModal = (student) => {
    setStudentToDelete(student);
    setDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setStudentToDelete(null);
    setDeleteModalOpen(false);
  };

  const handleDeleteConfirm = async () => {
    if (!studentToDelete) return;
    setDeleting(true);
    try {
      await api.delete(studentToDelete.id);
      showToast(`Record for ${studentToDelete.first_name} ${studentToDelete.last_name} has been deleted.`, 'success');
      // Update local state instead of refetching
      setStudents(prev => prev.filter(s => s.id !== studentToDelete.id));
      closeDeleteModal();
    } catch (err) {
      showToast(err.message || 'Failed to delete student record.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setBranchFilter('');
    setDeptFilter('');
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="spinner" style={{ borderTopColor: 'var(--color-primary)' }}></div>
      </div>
    );
  }

  return (
    <div style={{ animation: 'fadeIn var(--transition-normal)' }}>
      {/* Header section */}
      <div className="flex-between" style={{ marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
            Student Registry Database
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            List of all enrolled students. Use the filters to narrow search results.
          </p>
        </div>
        
        <Link to="/register" className="btn btn-primary">
          <Plus size={18} /> Register Student
        </Link>
      </div>

      {/* Main Database Table Container */}
      <div className="table-wrapper">
        {/* Search and Filter Inputs */}
        <div className="table-controls">
          <div className="search-input-wrapper">
            <Search />
            <input
              type="text"
              placeholder="Search by name or register number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="form-control search-control"
            />
          </div>

          <div className="filters-wrapper">
            <select
              value={branchFilter}
              onChange={(e) => setBranchFilter(e.target.value)}
              className="select-control"
            >
              <option value="">All Branches</option>
              {branchesList.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="select-control"
            >
              <option value="">All Departments</option>
              {departmentsList.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>

            {(searchQuery || branchFilter || deptFilter) && (
              <button 
                onClick={clearFilters} 
                className="btn btn-secondary" 
                style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem', display: 'flex', gap: '0.35rem' }}
                title="Clear Filters"
              >
                <FilterX size={14} /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Responsive Table */}
        <div className="table-responsive">
          {filteredStudents.length === 0 ? (
            <div className="empty-state">
              <Users size={48} />
              <h3>No Records Found</h3>
              <p>No student records match the selected search criteria or database is empty.</p>
              {(searchQuery || branchFilter || deptFilter) && (
                <button onClick={clearFilters} className="btn btn-secondary">
                  Reset Search Filters
                </button>
              )}
            </div>
          ) : (
            <table className="student-table">
              <thead>
                <tr>
                  <th>First Name</th>
                  <th>Last Name</th>
                  <th>Register Number</th>
                  <th>Date of Birth</th>
                  <th>Branch</th>
                  <th>Department</th>
                  <th>Father Name</th>
                  <th>Mother Name</th>
                  <th>Email</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>
                      <span className="student-name">{student.first_name}</span>
                    </td>
                    <td>
                      <span className="student-name">{student.last_name}</span>
                    </td>
                    <td>
                      <code style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-secondary)' }}>
                        {student.register_number}
                      </code>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={14} style={{ color: 'var(--color-text-light)' }} />
                        {new Date(student.date_of_birth).toLocaleDateString()}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-branch">{student.branch}</span>
                    </td>
                    <td>
                      <span className="badge badge-dept">{student.department}</span>
                    </td>
                    <td style={{ fontSize: '0.85rem' }}>{student.father_name}</td>
                    <td style={{ fontSize: '0.85rem' }}>{student.mother_name}</td>
                    <td>
                      <a 
                        href={`mailto:${student.email}`} 
                        style={{ color: 'var(--color-primary)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500 }}
                      >
                        {student.email}
                      </a>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div className="actions-cell" style={{ justifyContent: 'center' }}>
                        <button
                          onClick={() => navigate(`/edit/${student.id}`)}
                          className="action-btn edit"
                          title="Edit Student Record"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => openDeleteModal(student)}
                          className="action-btn delete"
                          title="Delete Student Record"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal Overlay */}
      {deleteModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">
              <AlertTriangle size={22} /> Confirm Deletion
            </h3>
            <p className="modal-text">
              Are you sure you want to delete the student profile for{' '}
              <strong>
                {studentToDelete?.first_name} {studentToDelete?.last_name}
              </strong>{' '}
              (Register: <code>{studentToDelete?.register_number}</code>)? This action is permanent and cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                onClick={closeDeleteModal}
                className="btn btn-secondary"
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="btn btn-danger"
                disabled={deleting}
                style={{ minWidth: '100px' }}
              >
                {deleting ? <div className="spinner"></div> : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
