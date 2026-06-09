import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { User, BookOpen, Heart, ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function StudentForm() {
  const { id } = useParams(); // exists if in edit mode
  const isEditMode = !!id;
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    register_number: '',
    date_of_birth: '',
    branch: '',
    department: '',
    father_name: '',
    mother_name: '',
    email: '',
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditMode);

  // Departments and Branches dropdown data
  const branchesList = ['B.E', 'B.Tech', 'M.E', 'M.Tech', 'MBA', 'MCA'];
  const departmentsList = [
    'Computer Science & Engineering',
    'Information Technology',
    'Electronics & Communication Engineering',
    'Electrical & Electronics Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Artificial Intelligence & Data Science',
    'Business Administration',
    'Computer Applications'
  ];

  // Fetch student details if in edit mode
  useEffect(() => {
    if (isEditMode) {
      async function loadStudent() {
        try {
          const student = await api.getById(id);
          // Format date to YYYY-MM-DD for date input
          if (student.date_of_birth) {
            student.date_of_birth = new Date(student.date_of_birth).toISOString().split('T')[0];
          }
          setFormData(student);
        } catch (err) {
          showToast(err.message || 'Failed to load student details.', 'error');
          navigate('/records');
        } finally {
          setLoading(false);
        }
      }
      loadStudent();
    }
  }, [id, isEditMode, navigate, showToast]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field-specific error as user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = async () => {
    const newErrors = {};
    
    // Check required fields
    const required = [
      'first_name', 'last_name', 'register_number', 
      'date_of_birth', 'branch', 'department', 
      'father_name', 'mother_name', 'email'
    ];
    
    required.forEach(field => {
      if (!formData[field] || formData[field].toString().trim() === '') {
        newErrors[field] = `${field.replace(/_/g, ' ')} is required.`;
      }
    });

    // Email validation
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address.';
    }

    // Date of Birth validation (not in the future)
    if (formData.date_of_birth) {
      const selectedDate = new Date(formData.date_of_birth);
      const today = new Date();
      if (selectedDate > today) {
        newErrors.date_of_birth = 'Date of birth cannot be in the future.';
      }
    }

    // Unique Register Number validation
    if (formData.register_number && !newErrors.register_number) {
      try {
        const check = await api.checkRegister(formData.register_number, isEditMode ? id : null);
        if (check.exists) {
          newErrors.register_number = 'This Register Number is already registered.';
        }
      } catch (err) {
        console.error('Failed to verify register number:', err);
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setSubmitting(true);
    const isValid = await validate();
    
    if (!isValid) {
      setSubmitting(false);
      showToast('Please correct the validation errors in the form.', 'error');
      return;
    }

    try {
      if (isEditMode) {
        await api.update(id, formData);
        showToast('Student details updated successfully.', 'success');
      } else {
        await api.create(formData);
        showToast('Student registered successfully.', 'success');
      }
      navigate('/records');
    } catch (err) {
      showToast(err.message || 'An error occurred while saving student.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div className="spinner" style={{ borderTopColor: 'var(--color-primary)' }}></div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', animation: 'scaleUp var(--transition-normal)' }}>
      {/* Header section with back button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <Link to={isEditMode ? '/records' : '/'} className="btn btn-secondary" style={{ padding: '0.5rem', borderRadius: '50%' }} title="Back">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: 'var(--color-secondary)' }}>
            {isEditMode ? 'Modify Student Details' : 'Student Registration Portal'}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            {isEditMode ? 'Update academic and contact information for the student record.' : 'Fill in the information below to enroll a new student.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        
        {/* Section 1: Personal Details */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="form-section-title">
            <User size={18} /> Personal Information
          </h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label className="required">First Name</label>
              <input
                type="text"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                className={`form-control ${errors.first_name ? 'error' : ''}`}
                placeholder="e.g. John"
                required
              />
              {errors.first_name && (
                <span className="error-message"><AlertCircle size={14} /> {errors.first_name}</span>
              )}
            </div>

            <div className="form-group">
              <label className="required">Last Name</label>
              <input
                type="text"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                className={`form-control ${errors.last_name ? 'error' : ''}`}
                placeholder="e.g. Doe"
                required
              />
              {errors.last_name && (
                <span className="error-message"><AlertCircle size={14} /> {errors.last_name}</span>
              )}
            </div>

            <div className="form-group">
              <label className="required">Date of Birth</label>
              <input
                type="date"
                name="date_of_birth"
                value={formData.date_of_birth}
                onChange={handleChange}
                className={`form-control ${errors.date_of_birth ? 'error' : ''}`}
                required
              />
              {errors.date_of_birth && (
                <span className="error-message"><AlertCircle size={14} /> {errors.date_of_birth}</span>
              )}
            </div>

            <div className="form-group">
              <label className="required">Email Address</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`form-control ${errors.email ? 'error' : ''}`}
                placeholder="e.g. john.doe@example.com"
                required
              />
              {errors.email && (
                <span className="error-message"><AlertCircle size={14} /> {errors.email}</span>
              )}
            </div>
          </div>
        </div>

        {/* Section 2: Academic Details */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="form-section-title">
            <BookOpen size={18} /> Academic Details
          </h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label className="required">Register Number</label>
              <input
                type="text"
                name="register_number"
                value={formData.register_number}
                onChange={handleChange}
                className={`form-control ${errors.register_number ? 'error' : ''}`}
                placeholder="e.g. 2026CS101"
                disabled={isEditMode} // Usually register number shouldn't change
                required
              />
              {errors.register_number && (
                <span className="error-message"><AlertCircle size={14} /> {errors.register_number}</span>
              )}
            </div>

            <div className="form-group">
              <label className="required">Branch</label>
              <select
                name="branch"
                value={formData.branch}
                onChange={handleChange}
                className={`form-control ${errors.branch ? 'error' : ''}`}
                style={{ padding: '0.625rem 0.875rem' }}
                required
              >
                <option value="">Select Branch</option>
                {branchesList.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
              {errors.branch && (
                <span className="error-message"><AlertCircle size={14} /> {errors.branch}</span>
              )}
            </div>

            <div className="form-group full-width">
              <label className="required">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                className={`form-control ${errors.department ? 'error' : ''}`}
                style={{ padding: '0.625rem 0.875rem' }}
                required
              >
                <option value="">Select Department</option>
                {departmentsList.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
              {errors.department && (
                <span className="error-message"><AlertCircle size={14} /> {errors.department}</span>
              )}
            </div>
          </div>
        </div>

        {/* Section 3: Parental Information */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <h3 className="form-section-title">
            <Heart size={18} /> Parental Information
          </h3>
          
          <div className="form-grid">
            <div className="form-group">
              <label className="required">Father Name</label>
              <input
                type="text"
                name="father_name"
                value={formData.father_name}
                onChange={handleChange}
                className={`form-control ${errors.father_name ? 'error' : ''}`}
                placeholder="e.g. Richard Doe"
                required
              />
              {errors.father_name && (
                <span className="error-message"><AlertCircle size={14} /> {errors.father_name}</span>
              )}
            </div>

            <div className="form-group">
              <label className="required">Mother Name</label>
              <input
                type="text"
                name="mother_name"
                value={formData.mother_name}
                onChange={handleChange}
                className={`form-control ${errors.mother_name ? 'error' : ''}`}
                placeholder="e.g. Sarah Doe"
                required
              />
              {errors.mother_name && (
                <span className="error-message"><AlertCircle size={14} /> {errors.mother_name}</span>
              )}
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate(isEditMode ? '/records' : '/')}
            disabled={submitting}
          >
            Cancel
          </button>
          
          <button
            type="submit"
            className="btn btn-primary"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <div className="spinner"></div> Saving...
              </>
            ) : (
              <>
                <Save size={18} /> {isEditMode ? 'Update Record' : 'Save & Register'}
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
