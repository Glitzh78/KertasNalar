// Pinia Store - Exam Store
import { defineStore } from 'pinia';
import { ExamService, QuestionService } from '@/services/api';

export const useExamStore = defineStore('exam', {
  state: () => ({
    exams: [],
    currentExam: null,
    questions: [],
    loading: false,
    error: null,
    pagination: {
      total: 0,
      page: 1,
      limit: 10,
    },
    filters: {
      search: '',
      exam_type: '',
      status: '',
    },
  }),

  actions: {
    async fetchExams(page = 1) {
      this.loading = true;
      this.error = null;
      try {
        const result = await ExamService.getAll({
          page,
          limit: this.pagination.limit,
          ...this.filters,
        });
        this.exams = result.exams;
        this.pagination = {
          total: result.total,
          page: result.page,
          limit: result.limit,
        };
      } catch (error) {
        this.error = error;
        console.error('Error fetching exams:', error);
      } finally {
        this.loading = false;
      }
    },

    async fetchExamById(id) {
      this.loading = true;
      this.error = null;
      try {
        const exam = await ExamService.getById(id);
        this.currentExam = exam;
        
        // Also fetch questions
        const questionsResult = await QuestionService.getByExam(id);
        this.questions = questionsResult.questions;
        
        return exam;
      } catch (error) {
        this.error = error;
        console.error('Error fetching exam:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async createExam(examData) {
      this.loading = true;
      this.error = null;
      try {
        const exam = await ExamService.create(examData);
        this.exams.unshift(exam);
        return exam;
      } catch (error) {
        this.error = error;
        console.error('Error creating exam:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async updateExam(id, examData) {
      this.loading = true;
      this.error = null;
      try {
        const exam = await ExamService.update(id, examData);
        
        // Update in list
        const index = this.exams.findIndex(e => e.id === id);
        if (index !== -1) {
          this.exams[index] = exam;
        }
        
        // Update current if same
        if (this.currentExam?.id === id) {
          this.currentExam = exam;
        }
        
        return exam;
      } catch (error) {
        this.error = error;
        console.error('Error updating exam:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async deleteExam(id) {
      this.loading = true;
      this.error = null;
      try {
        await ExamService.delete(id);
        this.exams = this.exams.filter(e => e.id !== id);
      } catch (error) {
        this.error = error;
        console.error('Error deleting exam:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async publishExam(id) {
      return this.updateExam(id, { status: 'published' });
    },

    async createQuestion(questionData) {
      this.loading = true;
      this.error = null;
      try {
        const question = await QuestionService.create(questionData);
        this.questions.push(question);
        return question;
      } catch (error) {
        this.error = error;
        console.error('Error creating question:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async updateQuestion(id, questionData) {
      this.loading = true;
      this.error = null;
      try {
        const question = await QuestionService.update(id, questionData);
        
        // Update in list
        const index = this.questions.findIndex(q => q.id === id);
        if (index !== -1) {
          this.questions[index] = question;
        }
        
        return question;
      } catch (error) {
        this.error = error;
        console.error('Error updating question:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    async deleteQuestion(id) {
      this.loading = true;
      this.error = null;
      try {
        await QuestionService.delete(id);
        this.questions = this.questions.filter(q => q.id !== id);
      } catch (error) {
        this.error = error;
        console.error('Error deleting question:', error);
        throw error;
      } finally {
        this.loading = false;
      }
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters };
    },

    clearFilters() {
      this.filters = {
        search: '',
        exam_type: '',
        status: '',
      };
    },
  },
});
