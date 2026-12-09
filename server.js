const app = require('./app');
const db = require('./config/db');

const PORT = process.env.PORT || 3000;

db.query('SELECT 1')
  .then(() => {
    console.log('Connected to MySQL: ' + (process.env.DB_NAME || 'faculty_consultation_db'));
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  })
  .catch(err => {
    console.error('Fatal Database Connection Error:', err.message);
    process.exit(1);
  });