const db = require('../config/db');

exports.showDashboard = async (req, res) => {
  try {
    const [activeUsers] = await db.query(
      'SELECT id, id_number, username, email, role, full_name, department, created_at FROM users WHERE is_archived = 0 ORDER BY role, full_name'
    );
    const [archivedUsers] = await db.query(
      'SELECT id, id_number, username, email, role, full_name, department, archived_at FROM users WHERE is_archived = 1 ORDER BY archived_at DESC'
    );

    const [activeConsultations] = await db.query(`
      SELECT c.*, s.full_name AS student_name, f.full_name AS faculty_name
      FROM consultations c
      JOIN users s ON c.student_id = s.id
      JOIN users f ON c.faculty_id = f.id
      WHERE c.is_archived = 0
      ORDER BY c.created_at DESC
    `);

    const [archivedConsultations] = await db.query(`
      SELECT c.*, s.full_name AS student_name, f.full_name AS faculty_name
      FROM consultations c
      JOIN users s ON c.student_id = s.id
      JOIN users f ON c.faculty_id = f.id
      WHERE c.is_archived = 1
      ORDER BY c.archived_at DESC
    `);

    const stats = {
      totalStudents: activeUsers.filter(u => u.role === 'student').length,
      totalFaculty: activeUsers.filter(u => u.role === 'faculty').length,
      totalConsultations: activeConsultations.length,
      totalArchived: archivedUsers.length + archivedConsultations.length
    };

    res.render('admin/dashboard', {
      user: req.session.user,
      stats,
      activeUsers,
      archivedUsers,
      activeConsultations,
      archivedConsultations
    });
  } catch (err) {
    console.error('Admin Dashboard Error:', err.message);
    res.status(500).send('Error loading Admin Dashboard.');
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    if (!['student', 'faculty', 'admin'].includes(role)) {
      return res.redirect('/admin/dashboard');
    }
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error('Update Role Error:', err.message);
    res.redirect('/admin/dashboard');
  }
};

exports.archiveUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (Number(id) === req.session.user.id) {
      return res.redirect('/admin/dashboard'); // Prevent archiving yourself
    }
    await db.query('UPDATE users SET is_archived = 1, archived_at = NOW() WHERE id = ?', [id]);
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error('Archive User Error:', err.message);
    res.redirect('/admin/dashboard');
  }
};

exports.restoreUser = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE users SET is_archived = 0, archived_at = NULL WHERE id = ?', [id]);
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error('Restore User Error:', err.message);
    res.redirect('/admin/dashboard');
  }
};

exports.archiveConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE consultations SET is_archived = 1, archived_at = NOW() WHERE id = ?', [id]);
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error('Archive Consultation Error:', err.message);
    res.redirect('/admin/dashboard');
  }
};

exports.restoreConsultation = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('UPDATE consultations SET is_archived = 0, archived_at = NULL WHERE id = ?', [id]);
    res.redirect('/admin/dashboard');
  } catch (err) {
    console.error('Restore Consultation Error:', err.message);
    res.redirect('/admin/dashboard');
  }
};