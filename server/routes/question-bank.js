// Question Bank Routes
import express from 'express';
import { queryAll, queryOne, run } from '../database.js';

const router = express.Router();

// Helper function to get question options
function getQuestionOptions(questionId) {
  return queryAll(`
    SELECT id, option_label, content, is_correct 
    FROM question_options WHERE question_id = ?
  `, [questionId]).map(opt => ({
    ...opt,
    is_correct: opt.is_correct === 1
  }));
}

// Helper function to get question answer
function getQuestionAnswer(questionId) {
  const answer = queryOne(`
    SELECT id, answer_text, correct_answer 
    FROM question_answers WHERE question_id = ?
  `, [questionId]);
  return answer || null;
}

// Helper function to build full question response
function buildQuestionResponse(question) {
  const options = getQuestionOptions(question.id);
  let answer = null;
  
  if (question.question_type === 'essay' || question.question_type === 'fill_blank') {
    answer = getQuestionAnswer(question.id);
  }

  return {
    ...question,
    options,
    answer
  };
}

// GET /api/question-bank - Get bank questions (questions without exam_id)
router.get('/', (req, res) => {
  try {
    const { category_id, question_type, search, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let sql = `
      SELECT q.id, q.exam_id, q.category_id, q.content, q.question_type, q.points, q.order_num, q.explanation, c.name as category_name 
      FROM questions q 
      LEFT JOIN categories c ON q.category_id = c.id 
      WHERE q.exam_id IS NULL
    `;
    const conditions = [];
    const params = [];

    if (category_id) {
      conditions.push('q.category_id = ?');
      params.push(parseInt(category_id));
    }

    if (question_type) {
      conditions.push('q.question_type = ?');
      params.push(question_type);
    }

    if (search) {
      conditions.push('q.content LIKE ?');
      params.push(`%${search}%`);
    }

    for (const cond of conditions) {
      sql += ` AND ${cond}`;
    }

    // Get total count
    const countSql = sql.replace(
      `SELECT q.id, q.exam_id, q.category_id, q.content, q.question_type, q.points, q.order_num, q.explanation, c.name as category_name`,
      `SELECT COUNT(*) as count`
    );
    const totalResult = queryOne(countSql, params);
    const total = totalResult ? totalResult.count : 0;

    // Add pagination
    sql += ` ORDER BY q.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const questions = queryAll(sql, params);
    const questionsWithOptions = questions.map(buildQuestionResponse);

    res.json({ questions: questionsWithOptions, total });
  } catch (error) {
    console.error('Error fetching bank questions:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/question-bank - Add question to bank
router.post('/', (req, res) => {
  try {
    const { category_id, content, question_type, points, explanation, options, answer } = req.body;

    const result = run(`
      INSERT INTO questions (exam_id, category_id, content, question_type, points, order_num, explanation) 
      VALUES (NULL, ?, ?, ?, ?, 0, ?)
    `, [
      category_id || null,
      content,
      question_type || 'multiple_choice',
      points || 1,
      explanation || null
    ]);

    const questionId = result.lastInsertRowId;

    // Insert options for multiple choice
    if (options && options.length > 0) {
      for (const opt of options) {
        run(`
          INSERT INTO question_options (question_id, option_label, content, is_correct) 
          VALUES (?, ?, ?, ?)
        `, [questionId, opt.option_label, opt.content, opt.is_correct ? 1 : 0]);
      }
    }

    // Insert answer for essay/fill_blank
    if (answer) {
      run(`
        INSERT INTO question_answers (question_id, answer_text, correct_answer) 
        VALUES (?, ?, ?)
      `, [questionId, answer.answer_text || null, answer.correct_answer]);
    }

    // Return created question
    const question = queryOne(`
      SELECT id, exam_id, category_id, content, question_type, points, order_num, explanation 
      FROM questions WHERE id = ?
    `, [questionId]);

    res.status(201).json(buildQuestionResponse(question));
  } catch (error) {
    console.error('Error adding to bank:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/question-bank/copy-to-exam - Copy questions to exam
router.post('/copy-to-exam', (req, res) => {
  try {
    const { question_ids, target_exam_id } = req.body;

    // Get max order_num for the target exam
    const maxOrder = queryOne(`
      SELECT COALESCE(MAX(order_num), 0) as max_order FROM questions WHERE exam_id = ?
    `, [target_exam_id]);
    let nextOrder = maxOrder.max_order + 1;

    for (const questionId of question_ids) {
      // Get source question
      const sourceQuestion = queryOne(`
        SELECT category_id, content, question_type, points, explanation 
        FROM questions WHERE id = ?
      `, [questionId]);

      if (!sourceQuestion) continue;

      // Create new question for exam
      const result = run(`
        INSERT INTO questions (exam_id, category_id, content, question_type, points, order_num, explanation) 
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, [
        target_exam_id,
        sourceQuestion.category_id,
        sourceQuestion.content,
        sourceQuestion.question_type,
        sourceQuestion.points,
        nextOrder++,
        sourceQuestion.explanation
      ]);

      const newQuestionId = result.lastInsertRowId;

      // Copy options
      const options = queryAll(`
        SELECT option_label, content, is_correct FROM question_options WHERE question_id = ?
      `, [questionId]);

      if (options.length > 0) {
        for (const opt of options) {
          run(`
            INSERT INTO question_options (question_id, option_label, content, is_correct) 
            VALUES (?, ?, ?, ?)
          `, [newQuestionId, opt.option_label, opt.content, opt.is_correct]);
        }
      }

      // Copy answer
      const answer = queryOne(`
        SELECT answer_text, correct_answer FROM question_answers WHERE question_id = ?
      `, [questionId]);

      if (answer) {
        run(`
          INSERT INTO question_answers (question_id, answer_text, correct_answer) 
          VALUES (?, ?, ?)
        `, [newQuestionId, answer.answer_text, answer.correct_answer]);
      }
    }

    res.json({ success: true, message: 'Questions copied successfully' });
  } catch (error) {
    console.error('Error copying to exam:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/question-bank/:id - Delete from bank
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    run(`DELETE FROM questions WHERE id = ? AND exam_id IS NULL`, [id]);

    res.json({ success: true, message: 'Question deleted from bank' });
  } catch (error) {
    console.error('Error deleting from bank:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
