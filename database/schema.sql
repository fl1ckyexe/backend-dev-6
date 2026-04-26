CREATE DATABASE IF NOT EXISTS mediqueue_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE mediqueue_db;

DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS services;
DROP TABLE IF EXISTS doctors;
DROP TABLE IF EXISTS patients;

CREATE TABLE patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(100) UNIQUE,
  birth_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  specialization VARCHAR(80) NOT NULL,
  room_number VARCHAR(10) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE services (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(100) NOT NULL,
  duration_minutes INT NOT NULL,
  price DECIMAL(10,2) NOT NULL
);

CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  service_id INT NOT NULL,
  appointment_time DATETIME NOT NULL,
  status ENUM('new', 'confirmed', 'cancelled', 'completed') DEFAULT 'new',
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_appointments_patient FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  CONSTRAINT fk_appointments_doctor FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE RESTRICT,
  CONSTRAINT fk_appointments_service FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE RESTRICT,
  CONSTRAINT uq_doctor_time UNIQUE (doctor_id, appointment_time)
);

INSERT INTO patients (full_name, phone, email, birth_date) VALUES
('Олена Мельник', '+380671112233', 'olena.melnyk@example.com', '1998-04-12'),
('Дмитро Коваль', '+380501234567', 'd.koval@example.com', '1995-11-03'),
('Ірина Савчук', '+380931010101', 'savchuk.iryna@example.com', '2001-07-22');

INSERT INTO doctors (full_name, specialization, room_number) VALUES
('Андрій Литвин', 'Терапевт', '204'),
('Марина Гнатюк', 'Кардіолог', '307'),
('Роман Бондар', 'Невролог', '215');

INSERT INTO services (title, duration_minutes, price) VALUES
('Первинна консультація', 30, 650.00),
('Повторний огляд', 20, 450.00),
('Кардіологічне обстеження', 45, 1100.00);

INSERT INTO appointments (patient_id, doctor_id, service_id, appointment_time, status, note) VALUES
(1, 1, 1, '2026-05-04 10:00:00', 'confirmed', 'Первинний прийом'),
(2, 2, 3, '2026-05-04 11:30:00', 'new', 'Скарги на тиск'),
(3, 3, 1, '2026-05-05 09:00:00', 'confirmed', 'Консультація перед обстеженням');

-- SELECT: отримати список записів із повною інформацією
SELECT
  a.id,
  p.full_name AS patient,
  d.full_name AS doctor,
  s.title AS service,
  a.appointment_time,
  a.status
FROM appointments a
JOIN patients p ON p.id = a.patient_id
JOIN doctors d ON d.id = a.doctor_id
JOIN services s ON s.id = a.service_id
ORDER BY a.appointment_time;

-- INSERT: додати новий запис
INSERT INTO appointments (patient_id, doctor_id, service_id, appointment_time, status, note)
VALUES (1, 2, 2, '2026-05-06 14:00:00', 'new', 'Повторний огляд після лікування');

-- UPDATE: змінити статус запису
UPDATE appointments
SET status = 'completed'
WHERE id = 1;

-- DELETE: видалити скасований запис
DELETE FROM appointments
WHERE id = 2;
