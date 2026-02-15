// Category Routes
import express from 'express';
import { queryAll, queryOne, run } from '../database.js';

const router = express.Router();

// GET /api/categories - Get all categories
router.get('/', (req, res) => {
  try {
    const { parent_id } = req.query;

    let sql = `
      SELECT c.id, c.name, c.description, c.parent_id, p.name as parent_name 
      FROM categories c 
      LEFT JOIN categories p ON c.parent_id = p.id
    `;
    const params = [];

    if (parent_id !== undefined) {
      sql += ` WHERE c.parent_id = ?`;
      params.push(parent_id === 'null' ? null : parseInt(parent_id));
    }

    sql += ` ORDER BY c.name`;

    const categories = queryAll(sql, params);

    res.json({ categories });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/categories/:id - Get category by ID
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const category = queryOne(`
      SELECT c.id, c.name, c.description, c.parent_id, p.name as parent_name 
      FROM categories c 
      LEFT JOIN categories p ON c.parent_id = p.id 
      WHERE c.id = ?
    `, [id]);

    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    res.json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST /api/categories - Create new category
router.post('/', (req, res) => {
  try {
    const { name, description, parent_id } = req.body;

    const result = run(`
      INSERT INTO categories (name, description, parent_id) 
      VALUES (?, ?, ?)
    `, [name, description || null, parent_id || null]);

    const categoryId = result.lastInsertRowId;

    // Return created category
    const category = queryOne(`
      SELECT c.id, c.name, c.description, c.parent_id, p.name as parent_name 
      FROM categories c 
      LEFT JOIN categories p ON c.parent_id = p.id 
      WHERE c.id = ?
    `, [categoryId]);

    res.status(201).json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/categories/:id - Update category
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, parent_id } = req.body;

    const updates = [];
    const params = [];

    if (name !== undefined) {
      updates.push('name = ?');
      params.push(name);
    }

    if (description !== undefined) {
      updates.push('description = ?');
      params.push(description);
    }

    if (parent_id !== undefined) {
      updates.push('parent_id = ?');
      params.push(parent_id);
    }

    if (updates.length > 0) {
      const sql = `UPDATE categories SET ${updates.join(', ')} WHERE id = ?`;
      params.push(id);
      run(sql, params);
    }

    // Return updated category
    const category = queryOne(`
      SELECT c.id, c.name, c.description, c.parent_id, p.name as parent_name 
      FROM categories c 
      LEFT JOIN categories p ON c.parent_id = p.id 
      WHERE c.id = ?
    `, [id]);

    res.json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/categories/:id - Delete category
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    run(`DELETE FROM categories WHERE id = ?`, [id]);

    res.json({ success: true, message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
