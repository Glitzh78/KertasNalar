// AI Service - Handles AI-powered exam generation
import { invoke } from '@tauri-apps/api/core';

/**
 * AI Service for generating exams and questions
 * Uses built-in template-based question generator
 */
const AIService = {
  // Configuration (not used anymore, kept for compatibility)
  config: {
    apiUrl: '',
    model: 'template-generator',
    timeout: 30000,
  },

  /**
   * Generate exam with AI
   * @param {Object} params - Exam generation parameters
   * @param {string} params.topic - Topic/subject for the exam
   * @param {string} params.examType - Type of exam (UTS, UAS, etc.)
   * @param {number} params.questionCount - Number of questions to generate
   * @param {string} params.difficulty - Difficulty level (easy, medium, hard)
   * @param {string} params.questionType - Type of questions (multiple_choice, essay, etc.)
   * @returns {Promise<Object>} Generated exam data
   */
  async generateExam(params) {
    const {
      topic,
      examType = 'UTS',
      questionCount = 10,
      difficulty = 'medium',
      questionType = 'multiple_choice'
    } = params;

    try {
      // Call backend to generate exam using AI
      const result = await invoke('ai_generate_exam', {
        request: {
          topic,
          exam_type: examType,
          question_count: questionCount,
          difficulty,
          question_type: questionType,
        }
      });
      return result;
    } catch (error) {
      console.error('AI generate exam error:', error);
      throw error;
    }
  },

  /**
   * Generate questions for existing exam
   * @param {number} examId - Exam ID to add questions to
   * @param {Object} params - Question generation parameters
   * @returns {Promise<Object>} Generated questions
   */
  async generateQuestions(examId, params) {
    const {
      topic,
      questionCount = 5,
      difficulty = 'medium',
      questionType = 'multiple_choice'
    } = params;

    try {
      const result = await invoke('ai_generate_questions', {
        examId,
        request: {
          topic,
          question_count: questionCount,
          difficulty,
          question_type: questionType,
        }
      });
      return result;
    } catch (error) {
      console.error('AI generate questions error:', error);
      throw error;
    }
  },

  /**
   * Generate a single question
   * @param {Object} params - Question parameters
   * @returns {Promise<Object>} Generated question
   */
  async generateSingleQuestion(params) {
    const {
      topic,
      questionType = 'multiple_choice',
      difficulty = 'medium'
    } = params;

    try {
      const result = await invoke('ai_generate_single_question', {
        request: {
          topic,
          question_type: questionType,
          difficulty,
        }
      });
      return result;
    } catch (error) {
      console.error('AI generate single question error:', error);
      throw error;
    }
  },

  /**
   * Check if AI service is available
   * @returns {Promise<boolean>} True if AI is available
   */
  async checkAvailability() {
    try {
      const result = await invoke('ai_check_status');
      return result.available;
    } catch (error) {
      console.error('AI status check error:', error);
      return false;
    }
  },

  /**
   * Get available AI models
   * @returns {Promise<Array>} List of available models
   */
  async getModels() {
    try {
      const result = await invoke('ai_get_models');
      return result.models || [];
    } catch (error) {
      console.error('AI get models error:', error);
      return [];
    }
  },

  /**
   * Update AI configuration
   * @param {Object} newConfig - New configuration
   */
  setConfig(newConfig) {
    this.config = { ...this.config, ...newConfig };
  },
};

export default AIService;
