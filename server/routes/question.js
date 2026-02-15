// Question Routes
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

// GET /api/questions/exam/:examId - Get questions by exam ID
router.get('/exam/:examId', (req, res) => {
  try {
    const { examId } = req.params;

    const questions = queryAll(`
      SELECT id, exam_id, category_id, content, question_type, points, order_num, explanation 
      FROM questions WHERE exam_id = ? ORDER BY order_num
    `, [examId]);

    const questionsWithOptions = questions.map(buildQuestionResponse);

    res.json({ questions: questionsWithOptions });
  } catch (error) {
    console.error('Error fetching questions:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/questions/:id - Get single question
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const question = queryOne(`
      SELECT id, exam_id, category_id, content, question_type, points, order_num, explanation 
      FROM questions WHERE id = ?
    `, [id]);

    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    res.json(buildQuestionResponse(question));
  } catch (error) {
    console.error('Error fetching question:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/questions - Create new question
router.post('/', (req, res) => {
  try {
    const { exam_id, category_id, content, question_type, points, order_num, explanation, options, answer } = req.body;

    const result = run(`
      INSERT INTO questions (exam_id, category_id, content, question_type, points, order_num, explanation) 
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      exam_id || null,
      category_id || null,
      content,
      question_type || 'multiple_choice',
      points || 1,
      order_num || 0,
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
    console.error('Error creating question:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/questions/:id - Update question
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { content, question_type, points, order_num, explanation, options, answer } = req.body;

    const updates = [];
    const params = [];

    if (content !== undefined) {
      updates.push('content = ?');
      params.push(content);
    }

    if (question_type !== undefined) {
      updates.push('question_type = ?');
      params.push(question_type);
    }

    if (points !== undefined) {
      updates.push('points = ?');
      params.push(points);
    }

    if (order_num !== undefined) {
      updates.push('order_num = ?');
      params.push(order_num);
    }

    if (explanation !== undefined) {
      updates.push('explanation = ?');
      params.push(explanation);
    }

    if (updates.length > 0) {
      updates.push('updated_at = CURRENT_TIMESTAMP');
      const sql = `UPDATE questions SET ${updates.join(', ')} WHERE id = ?`;
      params.push(id);
      run(sql, params);
    }

    // Update options if provided
    if (options !== undefined) {
      run(`DELETE FROM question_options WHERE question_id = ?`, [id]);
      if (options.length > 0) {
        for (const opt of options) {
          run(`
            INSERT INTO question_options (question_id, option_label, content, is_correct) 
            VALUES (?, ?, ?, ?)
          `, [id, opt.option_label, opt.content, opt.is_correct ? 1 : 0]);
        }
      }
    }

    // Update answer if provided
    if (answer !== undefined) {
      run(`DELETE FROM question_answers WHERE question_id = ?`, [id]);
      if (answer) {
        run(`
          INSERT INTO question_answers (question_id, answer_text, correct_answer) 
          VALUES (?, ?, ?)
        `, [id, answer.answer_text || null, answer.correct_answer]);
      }
    }

    // Return updated question
    const question = queryOne(`
      SELECT id, exam_id, category_id, content, question_type, points, order_num, explanation 
      FROM questions WHERE id = ?
    `, [id]);

    res.json(buildQuestionResponse(question));
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/questions/:id - Delete question
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    run(`DELETE FROM questions WHERE id = ?`, [id]);

    res.json({ success: true, message: 'Question deleted successfully' });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/questions/reorder - Reorder questions
router.post('/reorder', (req, res) => {
  try {
    const { exam_id, question_ids } = req.body;
    
    for (let i = 0; i < question_ids.length; i++) {
      run(`UPDATE questions SET order_num = ? WHERE id = ? AND exam_id = ?`, [i, question_ids[i], exam_id]);
    }

    res.json({ success: true, message: 'Questions reordered successfully' });
  } catch (error) {
    console.error('Error reordering questions:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
