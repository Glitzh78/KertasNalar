// Exam Routes
import express from 'express';
import { queryAll, queryOne, run } from '../database.js';

const router = express.Router();

// GET /api/exams - Get all exams with pagination and filters
router.get('/', (req, res) => {
  try {
    const { search, exam_type, status, grade, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let sql = `SELECT DISTINCT e.id, e.title, e.exam_type, e.description, e.time_limit, e.status, e.created_at, e.updated_at FROM exams e`;
    const conditions = [];
    const params = [];

    if (search || exam_type || status || grade) {
      sql += ` LEFT JOIN exam_classes ec ON e.id = ec.exam_id WHERE 1=1`;

      if (search) {
        conditions.push(`e.title LIKE ?`);
        params.push(`%${search}%`);
      }

      if (exam_type) {
        conditions.push(`e.exam_type = ?`);
        params.push(exam_type);
      }

      if (status) {
        conditions.push(`e.status = ?`);
        params.push(status);
      }

      if (grade) {
        conditions.push(`ec.grade = ?`);
        params.push(parseInt(grade));
      }

      sql += ` AND ` + conditions.join(' AND ');
    }

    // Get total count
    const countSql = sql.replace(
      `SELECT DISTINCT e.id, e.title, e.exam_type, e.description, e.time_limit, e.status, e.created_at, e.updated_at`,
      `SELECT COUNT(DISTINCT e.id) as count`
    );
    const totalResult = queryOne(countSql, params);
    const total = totalResult ? totalResult.count : 0;

    // Add pagination
    sql += ` ORDER BY e.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), parseInt(offset));

    const exams = queryAll(sql, params);

    // Get grades for each exam
    const examsWithGrades = exams.map(exam => {
      const grades = queryAll(`SELECT grade FROM exam_classes WHERE exam_id = ?`, [exam.id]);
      return {
        ...exam,
        grades: grades.map(g => g.grade)
      };
    });

    res.json({
      exams: examsWithGrades,
      total,
      page: parseInt(page),
      limit: parseInt(limit)
    });
  } catch (error) {
    console.error('Error fetching exams:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/exams/:id - Get exam by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const exam = queryOne(`
      SELECT id, title, exam_type, description, time_limit, status, created_at, updated_at 
      FROM exams WHERE id = ?
    `, [id]);

    if (!exam) {
      return res.status(404).json({ success: false, message: 'Exam not found' });
    }

    // Get grades
    const grades = queryAll(`SELECT grade FROM exam_classes WHERE exam_id = ?`, [id]);
    exam.grades = grades.map(g => g.grade);

    res.json(exam);
  } catch (error) {
    console.error('Error fetching exam:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/exams - Create new exam
router.post('/', (req, res) => {
  try {
    const { title, exam_type, description, time_limit, grades } = req.body;

    const result = run(`
      INSERT INTO exams (title, exam_type, description, time_limit, status) 
      VALUES (?, ?, ?, ?, 'draft')
    `, [title, exam_type, description || null, time_limit || 0]);

    const examId = result.lastInsertRowId;

    // Insert grades
    if (grades && grades.length > 0) {
      for (const grade of grades) {
        run(`INSERT INTO exam_classes (exam_id, grade) VALUES (?, ?)`, [examId, grade]);
      }
    }

    // Return created exam
    const exam = queryOne(`
      SELECT id, title, exam_type, description, time_limit, status, created_at, updated_at 
      FROM exams WHERE id = ?
    `, [examId]);

    const examGrades = queryAll(`SELECT grade FROM exam_classes WHERE exam_id = ?`, [examId]);
    exam.grades = examGrades.map(g => g.grade);

    res.status(201).json(exam);
  } catch (error) {
    console.error('Error creating exam:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/exams/:id - Update exam
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, exam_type, description, time_limit, status, grades } = req.body;

    const updates = [];
    const params = [];

    if (title !== undefined) {
      updates.push('title = ?');
      params.push(title);
    }

    if (exam_type !== undefined) {
      updates.push('exam_type = ?');
      params.push(exam_type);
    }

    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }

    if (time_limit !== undefined) {
      updates.push('time_limit = ?');
      params.push(time_limit);
    }

    if (status !== undefined) {
      updates.push('status = ?');
      params.push(status);
    }

    if (updates.length > 0) {
      updates.push('updated_at = CURRENT_TIMESTAMP');
      const sql = `UPDATE exams SET ${updates.join(', ')} WHERE id = ?`;
      params.push(id);
      run(sql, params);
    }

    // Update grades if provided
    if (grades !== undefined) {
      run(`DELETE FROM exam_classes WHERE exam_id = ?`, [id]);
      if (grades.length > 0) {
        for (const grade of grades) {
          run(`INSERT INTO exam_classes (exam_id, grade) VALUES (?, ?)`, [id, grade]);
        }
      }
    }

    // Return updated exam
    const exam = queryOne(`
      SELECT id, title, exam_type, description, time_limit, status, created_at, updated_at 
      FROM exams WHERE id = ?
    `, [id]);

    const examGrades = queryAll(`SELECT grade FROM exam_classes WHERE exam_id = ?`, [id]);
    exam.grades = examGrades.map(g => g.grade);

    res.json(exam);
  } catch (error) {
    console.error('Error updating exam:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/exams/:id - Delete exam
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    run(`DELETE FROM exams WHERE id = ?`, [id]);

    res.json({ success: true, message: 'Exam deleted successfully' });
  } catch (error) {
    console.error('Error deleting exam:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
