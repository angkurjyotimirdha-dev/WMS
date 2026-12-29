const pool = require('../config/database');

class Complaint {
  static async create(complaintData) {
    const { user_id, name, location, waste_type, description, image_path } = complaintData;
    const [result] = await pool.execute(
      'INSERT INTO complaints (user_id, name, location, waste_type, description, image_path, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [user_id, name, location, waste_type, description, image_path, 'pending']
    );
    return result.insertId;
  }

  static async findByUserId(user_id) {
    const [rows] = await pool.execute('SELECT * FROM complaints WHERE user_id = ? ORDER BY created_at DESC', [user_id]);
    return rows;
  }

  static async findAll(filters = {}) {
    let query = 'SELECT c.*, u.name as user_name FROM complaints c JOIN users u ON c.user_id = u.id';
    const params = [];
    if (filters.waste_type) {
      query += ' WHERE c.waste_type = ?';
      params.push(filters.waste_type);
    }
    if (filters.status) {
      query += filters.waste_type ? ' AND' : ' WHERE';
      query += ' c.status = ?';
      params.push(filters.status);
    }
    query += ' ORDER BY c.created_at DESC';
    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute('SELECT * FROM complaints WHERE id = ?', [id]);
    return rows[0];
  }

  static async update(id, updateData) {
    const fields = [];
    const values = [];
    Object.keys(updateData).forEach(key => {
      fields.push(`${key} = ?`);
      values.push(updateData[key]);
    });
    values.push(id);
    const [result] = await pool.execute(
      `UPDATE complaints SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
    return result.affectedRows > 0;
  }

  static async delete(id) {
    const [result] = await pool.execute('DELETE FROM complaints WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }
}

module.exports = Complaint;