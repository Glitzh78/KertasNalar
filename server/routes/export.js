// Export Routes
import express from 'express';
import { queryAll, queryOne, run } from '../database.js';

const router = express.Router();

// Helper function to get question options
function getQuestionOptions(questionId) {
  return queryAll(`
    SELECT option_label, content, is_correct 
    FROM question_options WHERE question_id = ?
  `, [questionId]).map(opt => ({
    option_label: opt.option_label,
    content: opt.content,
    is_correct: opt.is_correct === 1
  }));
}

// Helper function to get question answer
function getQuestionAnswer(questionId) {
  const answer = queryOne(`
    SELECT answer_text, correct_answer 
    FROM question_answers WHERE question_id = ?
  `, [questionId]);
  return answer || null;
}

// GET /api/export/json/:examId - Export exam to JSON
router.get('/json/:examId', (req, res) => {
  try {
    const { examId } = req.params;

    // Get exam data
    const exam = queryOne(`
      SELECT id, title, exam_type, description, time_limit, status, created_at 
      FROM exams WHERE id = ?
    `, [examId]);

    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    // Get grades
    const grades = queryAll(`SELECT grade FROM exam_classes WHERE exam_id = ?`, [examId]);
    exam.grades = grades.map(g => g.grade);

    // Get questions
    const questions = queryAll(`
      SELECT id, category_id, content, question_type, points, order_num, explanation 
      FROM questions WHERE exam_id = ? ORDER BY order_num
    `, [examId]);

    // Build full question data
    const questionsData = questions.map(q => ({
      id: q.id,
      category_id: q.category_id,
      content: q.content,
      question_type: q.question_type,
      points: q.points,
      order_num: q.order_num,
      explanation: q.explanation,
      options: getQuestionOptions(q.id),
      answer: getQuestionAnswer(q.id)
    }));

    const exportData = {
      exam: {
        id: exam.id,
        title: exam.title,
        exam_type: exam.exam_type,
        description: exam.description,
        time_limit: exam.time_limit,
        status: exam.status,
        created_at: exam.created_at,
        grades: exam.grades
      },
      questions: questionsData
    };

    // Return as downloadable JSON
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${exam.title.replace(/[^a-z0-9]/gi, '_')}_export.json"`);
    res.json(exportData);
  } catch (error) {
    console.error('Error exporting to JSON:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/export/import - Import exam from JSON
router.post('/import', (req, res) => {
  try {
    const { exam, questions } = req.body;

    if (!exam || !exam.title) {
      return res.status(400).json({ success: false, message: 'Invalid import data' });
    }

    // Create exam
    const examResult = run(`
      INSERT INTO exams (title, exam_type, description, time_limit, status) 
      VALUES (?, ?, ?, ?, ?)
    `, [
      exam.title,
      exam.exam_type || 'UTS',
      exam.description || null,
      exam.time_limit || 0,
      'draft'
    ]);

    const examId = examResult.lastInsertRowId;

    // Insert grades
    if (exam.grades && exam.grades.length > 0) {
      for (const grade of exam.grades) {
        run(`INSERT INTO exam_classes (exam_id, grade) VALUES (?, ?)`, [examId, grade]);
      }
    }

    // Insert questions
    if (questions && questions.length > 0) {
      for (const q of questions) {
        const qResult = run(`
          INSERT INTO questions (exam_id, category_id, content, question_type, points, order_num, explanation) 
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [
          examId,
          q.category_id || null,
          q.content,
          q.question_type || 'multiple_choice',
          q.points || 1,
          q.order_num || 0,
          q.explanation || null
        ]);
        const questionId = qResult.lastInsertRowId;

        // Insert options
        if (q.options && q.options.length > 0) {
          for (const opt of q.options) {
            run(`
              INSERT INTO question_options (question_id, option_label, content, is_correct) 
              VALUES (?, ?, ?, ?)
            `, [questionId, opt.option_label, opt.content, opt.is_correct ? 1 : 0]);
          }
        }

        // Insert answer
        if (q.answer) {
          run(`
            INSERT INTO question_answers (question_id, answer_text, correct_answer) 
            VALUES (?, ?, ?)
          `, [questionId, q.answer.answer_text || null, q.answer.correct_answer]);
        }
      }
    }

    // Return created exam
    const createdExam = queryOne(`
      SELECT id, title, exam_type, description, time_limit, status, created_at 
      FROM exams WHERE id = ?
    `, [examId]);

    const examGrades = queryAll(`SELECT grade FROM exam_classes WHERE exam_id = ?`, [examId]);
    createdExam.grades = examGrades.map(g => g.grade);

    res.status(201).json({
      success: true,
      message: 'Exam imported successfully',
      exam: createdExam
    });
  } catch (error) {
    console.error('Error importing exam:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
