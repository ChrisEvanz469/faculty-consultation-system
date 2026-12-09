const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const db = require('./db');

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || '/auth/google/callback',
    proxy: true
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails[0].value.toLowerCase();
      const googleId = profile.id;
      const fullName = profile.displayName;

      // 1. Check if user already exists in DB
      const [rows] = await db.query(
        'SELECT * FROM users WHERE google_id = ? OR email = ? LIMIT 1',
        [googleId, email]
      );

      if (rows.length > 0) {
        const user = rows[0];
        if (user.is_archived) {
          return done(null, false, { message: 'This account has been archived. Contact the administrator.' });
        }
        if (!user.google_id) {
          await db.query('UPDATE users SET google_id = ? WHERE id = ?', [googleId, user.id]);
        }
        return done(null, user);
      }

      // 2. New user: enforce @my.cspc.edu.ph for everyone
      if (!email.endsWith('@my.cspc.edu.ph')) {
        return done(null, false, {
          message: 'Access denied. Please sign in with your official @my.cspc.edu.ph email.'
        });
      }

      const role = 'student';

      // 3. Auto-register the new CSPC user
      const username = email.split('@')[0];
      const idNumber = 'CSPC-' + googleId.slice(-6);

      const [result] = await db.query(
        `INSERT INTO users (google_id, id_number, username, email, password_hash, role, full_name, department)
         VALUES (?, ?, ?, ?, NULL, ?, ?, 'College of Computer Studies')`,
        [googleId, idNumber, username, email, role, fullName]
      );

      const [newUserRows] = await db.query('SELECT * FROM users WHERE id = ?', [result.insertId]);
      return done(null, newUserRows[0]);
    } catch (err) {
      return done(err, null);
    }
  }));
}

module.exports = passport;