const API_BASE_URL = 'http://localhost:5000/api/students';

// Helper for error handling
async function handleResponse(response) {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData.message || `HTTP error! status: ${response.status}`;
    throw new Error(errorMessage);
  }
  return response.json();
}

export const api = {
  // Get all students
  async getAll() {
    const response = await fetch(API_BASE_URL);
    return handleResponse(response);
  },

  // Get student by ID
  async getById(id) {
    const response = await fetch(`${API_BASE_URL}/${id}`);
    return handleResponse(response);
  },

  // Check if register number exists
  async checkRegister(registerNumber, excludeId = null) {
    let url = `${API_BASE_URL}/check-register/${encodeURIComponent(registerNumber)}`;
    if (excludeId) {
      url += `?excludeId=${excludeId}`;
    }
    const response = await fetch(url);
    return handleResponse(response);
  },

  // Create student
  async create(studentData) {
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    });
    return handleResponse(response);
  },

  // Update student
  async update(id, studentData) {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    });
    return handleResponse(response);
  },

  // Delete student
  async delete(id) {
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
    });
    return handleResponse(response);
  },
};
