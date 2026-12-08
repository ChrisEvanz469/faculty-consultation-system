const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs'); // palitan ng 'bcrypt' kung bcrypt ang nasa package.json niyo

module.exports = async function setup() {
  if (process.env.DB_NAME !== 'faculty_consultation_db_test') {
    throw new Error('Refusing to reset ' + process.env.DB_NAME + ' — tests must use faculty_consultation_db_test');
  }

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  await conn.query(`
    SET FOREIGN_KEY_CHECKS = 0;
    DROP TABLE IF EXISTS notifications;
    DROP TABLE IF EXISTS consultation_reviews;
    DROP TABLE IF EXISTS consultations;
    DROP TABLE IF EXISTS availability_slots;
    DROP TABLE IF EXISTS faculty_profiles;
    DROP TABLE IF EXISTS users;
    SET FOREIGN_KEY_CHECKS = 1;

    CREATE TABLE users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      id_number VARCHAR(50) NOT NULL UNIQUE,
      username VARCHAR(50) NOT NULL UNIQUE,
      email VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('student', 'faculty', 'admin') NOT NULL DEFAULT 'student',
      full_name VARCHAR(100) NOT NULL,
      department VARCHAR(100) NULL,
      is_archived TINYINT(1) NOT NULL DEFAULT 0,
      archived_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB;

    CREATE TABLE faculty_profiles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL UNIQUE,
      office_location VARCHAR(100) NOT NULL DEFAULT 'Faculty Consultation Office',
      consultation_mode ENUM('In-Person', 'Online', 'Hybrid') DEFAULT 'In-Person',
      meeting_link VARCHAR(255) NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;

    CREATE TABLE availability_slots (
      id INT AUTO_INCREMENT PRIMARY KEY,
      faculty_id INT NOT NULL,
      day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday') NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      max_students INT DEFAULT 3,
      is_active BOOLEAN DEFAULT TRUE,
      FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;

    CREATE TABLE consultations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      reference_no VARCHAR(50) NOT NULL UNIQUE,
      student_id INT NOT NULL,
      faculty_id INT NOT NULL,
      consultation_date DATE NOT NULL,
      time_slot VARCHAR(50) NOT NULL,
      subject_code VARCHAR(50) NULL,
      topic_agenda TEXT NOT NULL,
      status ENUM('pending', 'confirmed', 'completed', 'cancelled', 'rejected') DEFAULT 'pending',
      faculty_notes TEXT NULL,
      is_archived TINYINT(1) NOT NULL DEFAULT 0,
      archived_at TIMESTAMP NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;

    CREATE TABLE consultation_reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      consultation_id INT NOT NULL UNIQUE,
      faculty_id INT NOT NULL,
      student_id INT NOT NULL,
      rating TINYINT NOT NULL,
      comment TEXT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE CASCADE,
      FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;

    CREATE TABLE notifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT NOT NULL,
      title VARCHAR(150) NOT NULL,
      message TEXT NOT NULL,
      link VARCHAR(255) NOT NULL DEFAULT '/consultations',
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    ) ENGINE=InnoDB;
  `);

  const hash = await bcrypt.hash('test-password', 10);
  await conn.query(
    `INSERT INTO users (id, id_number, username, email, password_hash, role, full_name, department) VALUES
      (1, '2023-0001', 'student1', 's1@my.cspc.edu.ph', ?, 'student', 'Ana Reyes', 'CCS'),
      (2, '2023-0002', 'student2', 's2@my.cspc.edu.ph', ?, 'student', 'Marco Villanueva', 'CCS'),
      (3, 'FAC-0001',  'faculty1', 'f1@my.cspc.edu.ph', ?, 'faculty', 'Prof. Liza Bautista', 'CCS'),
      (4, 'ADM-0001',  'admin1',   'admin1@my.cspc.edu.ph', ?, 'admin', 'Dr. Jun Ocampo', 'CCS')`,
    [hash, hash, hash, hash]
  );

  await conn.query(
    `INSERT INTO faculty_profiles (user_id, office_location, consultation_mode) VALUES (3, 'CCS Faculty Room', 'In-Person')`
  );

  await conn.query(
    `INSERT INTO consultations (id, reference_no, student_id, faculty_id, consultation_date, time_slot, subject_code, topic_agenda, status) VALUES
      (7, 'CONS-TEST-0007', 1, 3, '2026-12-15', '09:00 AM - 09:30 AM', 'CCIT 106', 'Capstone project consultation', 'pending')`
  );

  await conn.end();
};