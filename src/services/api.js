// API Service Layer - REST API for Web
// Replaces Tauri invoke calls with HTTP fetch requests

const API_BASE_URL = '/api';

// Store for application state
const Store = {
  state: {
    exams: [],
    questions: [],
    categories: [],
    settings: {},
  },
  listeners: [],
  
  getState() {
    return this.state;
  },
  
  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.notify();
  },
  
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  },
  
  notify() {
    this.listeners.forEach(listener => listener(this.state));
  },
};

function initStore() {
  console.log('Store initialized');
  return Store;
}

// Helper function for API requests
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, config);
  
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || `HTTP error ${response.status}`);
  }

  return response.json();
}

// Exam Commands
const ExamService = {
  async getAll(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      if (params.search) queryParams.append('search', params.search);
      if (params.exam_type) queryParams.append('exam_type', params.exam_type);
      if (params.status) queryParams.append('status', params.status);
      if (params.grade) queryParams.append('grade', params.grade);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);

      const queryString = queryParams.toString();
      const endpoint = queryString ? `/exams?${queryString}` : '/exams';
      
      return await apiRequest(endpoint);
    } catch (error) {
      console.error('Error fetching exams:', error);
      throw error;
    }
  },
  
  async getById(id) {
    try {
      return await apiRequest(`/exams/${id}`);
    } catch (error) {
      console.error('Error fetching exam:', error);
      throw error;
    }
  },
  
  async create(examData) {
    try {
      return await apiRequest('/exams', {
        method: 'POST',
        body: examData,
      });
    } catch (error) {
      console.error('Error creating exam:', error);
      throw error;
    }
  },
  
  async update(id, examData) {
    try {
      return await apiRequest(`/exams/${id}`, {
        method: 'PUT',
        body: examData,
      });
    } catch (error) {
      console.error('Error updating exam:', error);
      throw error;
    }
  },
  
  async delete(id) {
    try {
      return await apiRequest(`/exams/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting exam:', error);
      throw error;
    }
  },
};

// Question Commands
const QuestionService = {
  async getByExam(examId) {
    try {
      return await apiRequest(`/questions/exam/${examId}`);
    } catch (error) {
      console.error('Error fetching questions:', error);
      throw error;
    }
  },
  
  async create(questionData) {
    try {
      return await apiRequest('/questions', {
        method: 'POST',
        body: questionData,
      });
    } catch (error) {
      console.error('Error creating question:', error);
      throw error;
    }
  },
  
  async update(id, questionData) {
    try {
      return await apiRequest(`/questions/${id}`, {
        method: 'PUT',
        body: questionData,
      });
    } catch (error) {
      console.error('Error updating question:', error);
      throw error;
    }
  },
  
  async delete(id) {
    try {
      return await apiRequest(`/questions/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting question:', error);
      throw error;
    }
  },
  
  async reorder(examId, questionIds) {
    try {
      return await apiRequest('/questions/reorder', {
        method: 'POST',
        body: {
          exam_id: examId,
          question_ids: questionIds,
        },
      });
    } catch (error) {
      console.error('Error reordering questions:', error);
      throw error;
    }
  },
};

// Question Bank Commands
const QuestionBankService = {
  async getQuestions(params = {}) {
    try {
      const queryParams = new URLSearchParams();
      if (params.category_id) queryParams.append('category_id', params.category_id);
      if (params.question_type) queryParams.append('question_type', params.question_type);
      if (params.search) queryParams.append('search', params.search);
      if (params.page) queryParams.append('page', params.page);
      if (params.limit) queryParams.append('limit', params.limit);

      const queryString = queryParams.toString();
      const endpoint = queryString ? `/question-bank?${queryString}` : '/question-bank';
      
      return await apiRequest(endpoint);
    } catch (error) {
      console.error('Error fetching bank questions:', error);
      throw error;
    }
  },
  
  async addToBank(questionData) {
    try {
      return await apiRequest('/question-bank', {
        method: 'POST',
        body: questionData,
      });
    } catch (error) {
      console.error('Error adding to bank:', error);
      throw error;
    }
  },
  
  async copyToExam(questionIds, targetExamId) {
    try {
      return await apiRequest('/question-bank/copy-to-exam', {
        method: 'POST',
        body: {
          question_ids: questionIds,
          target_exam_id: targetExamId,
        },
      });
    } catch (error) {
      console.error('Error copying to exam:', error);
      throw error;
    }
  },

  async delete(id) {
    try {
      return await apiRequest(`/question-bank/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting from bank:', error);
      throw error;
    }
  },
};

// Category Commands
const CategoryService = {
  async getAll(parentId = null) {
    try {
      const queryParams = parentId !== null ? `?parent_id=${parentId}` : '';
      return await apiRequest(`/categories${queryParams}`);
    } catch (error) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },
  
  async create(categoryData) {
    try {
      return await apiRequest('/categories', {
        method: 'POST',
        body: categoryData,
      });
    } catch (error) {
      console.error('Error creating category:', error);
      throw error;
    }
  },

  async update(id, categoryData) {
    try {
      return await apiRequest(`/categories/${id}`, {
        method: 'PUT',
        body: categoryData,
      });
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  },

  async delete(id) {
    try {
      return await apiRequest(`/categories/${id}`, {
        method: 'DELETE',
      });
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  },
};

// Export Commands
const ExportService = {
  async toJSON(examId) {
    try {
      // Trigger download
      window.open(`${API_BASE_URL}/export/json/${examId}`, '_blank');
      return { success: true, message: 'Export started' };
    } catch (error) {
      console.error('Error exporting to JSON:', error);
      throw error;
    }
  },
  
  async fromJSON(data) {
    try {
      return await apiRequest('/export/import', {
        method: 'POST',
        body: data,
      });
    } catch (error) {
      console.error('Error importing from JSON:', error);
      throw error;
    }
  },
};

export { 
  Store, 
  initStore, 
  ExamService, 
  QuestionService, 
  QuestionBankService, 
  CategoryService, 
  ExportService 
};