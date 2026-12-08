const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const path = require('path');
require('dotenv').config();

const db = require('./config/db');
const Notification = require('./models/Notification');
const authRoutes = require('./routes/authRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const consultationRoutes = require('./routes/consultationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const sessionStore = process.env.NODE_ENV === 'test'
  ? undefined
  : new MySQLStore({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'faculty_consultation_db',
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined
    });

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

app.use(session({
  store: sessionStore,
  name: 'sid',
  secret: process.env.SESSION_SECRET || 'faculty_consultation_secret_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24
  }
}));

// Global Template Middleware (Greeting, Date & Notifications across all pages)
app.use(async (req, res, next) => {
  res.locals.greeting = 'Good Day';
  res.locals.todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  if (req.session && req.session.user) {
    try {
      const notifs = await Notification.getByUser(req.session.user.id);
      res.locals.notificationsList = notifs;
      res.locals.unreadNotifCount = notifs.filter(n => !n.is_read).length;
    } catch (err) {
      res.locals.notificationsList = [];
      res.locals.unreadNotifCount = 0;
    }
  } else {
    res.locals.notificationsList = [];
    res.locals.unreadNotifCount = 0;
  }
  next();
});

// Health Check Endpoint for Deployment & Smoke Testing
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/', authRoutes);
app.use('/', facultyRoutes);
app.use('/', consultationRoutes);
app.use('/', adminRoutes);

app.get('/', (req, res) => res.redirect('/login'));

if (require.main === module) {
  db.query('SELECT 1')
    .then(() => {
      console.log('Connected to MySQL database');
      app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
    })
    .catch(err => {
      console.error('Fatal Database Connection Error:', err.message);
      process.exit(1);
    });
}

module.exports = app;