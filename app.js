const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const path = require('path');
require('dotenv').config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env' });
const db = require('./config/db');
const Notification = require('./models/Notification');
const authRoutes = require('./routes/authRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const consultationRoutes = require('./routes/consultationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const sessionStore = process.env.NODE_ENV === 'test'
  ? undefined
  : new MySQLStore({}, db);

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

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/', authRoutes);
app.use('/', facultyRoutes);
app.use('/', consultationRoutes);
app.use('/', adminRoutes);

app.get('/', (req, res) => res.redirect('/login'));

module.exports = app;