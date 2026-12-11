-- ==========================================================
-- Student Management System - Sample Data & SQL Demonstrations
-- ==========================================================
-- Run this AFTER schema.sql
-- Database: student_management_db
-- ==========================================================

USE student_management_db;

-- ----------------------------------------------------------
-- 1. INSERT: Add sample users
-- ----------------------------------------------------------
-- Default admin password is: admin123
-- The password below is a BCrypt hash (generated for demo use).
INSERT INTO users (name, email, password, role, created_at) VALUES
('System Administrator', 'admin@sms.com', '$2b$10$NU0HWw0vfLNihEaFEccOq.pDv0wTpO6kjyqB/uyZrQPmFBh47GoXq', 'ADMIN', NOW()),
('Staff Member', 'staff@sms.com', '$2b$10$NU0HWw0vfLNihEaFEccOq.pDv0wTpO6kjyqB/uyZrQPmFBh47GoXq', 'STAFF', NOW());

-- ----------------------------------------------------------
-- 2. INSERT: Add sample students
-- ----------------------------------------------------------
INSERT INTO students
    (registration_number, first_name, last_name, email, phone, date_of_birth, gender, department, course, year_of_study, address, enrollment_date, status, created_at, updated_at)
VALUES
('REG-2024-001', 'Aarav',   'Sharma',   'aarav.sharma@example.com',   '+91 9876543210', '2004-05-14', 'Male',   'Computer Science', 'B.Sc Computer Science',      3, '12 Anna Nagar, Chennai, Tamil Nadu',      '2024-07-01', 'ACTIVE',   '2026-12-01 09:00:00', '2026-12-01 09:00:00'),
('REG-2024-002', 'Diya',    'Patel',    'diya.patel@example.com',     '+91 9876543211', '2005-02-20', 'Female', 'Computer Science', 'B.Sc Computer Science',      2, '45 T Nagar, Chennai, Tamil Nadu',         '2024-07-01', 'ACTIVE',   '2026-12-01 09:10:00', '2026-12-01 09:10:00'),
('REG-2024-003', 'Rahul',   'Verma',    'rahul.verma@example.com',    '+91 9876543212', '2003-11-08', 'Male',   'Electronics',      'B.E Electronics',            4, '78 Velachery, Chennai, Tamil Nadu',      '2023-07-01', 'ACTIVE',   '2026-12-01 09:20:00', '2026-12-01 09:20:00'),
('REG-2024-004', 'Sneha',   'Iyer',     'sneha.iyer@example.com',     '+91 9876543213', '2004-08-30', 'Female', 'Information Tech', 'B.Tech Information Technology', 3, '9 Adyar, Chennai, Tamil Nadu',          '2024-07-01', 'ACTIVE',   '2026-12-01 09:30:00', '2026-12-01 09:30:00'),
('REG-2024-005', 'Karthik', 'Nair',     'karthik.nair@example.com',   '+91 9876543214', '2004-01-17', 'Male',   'Mechanical',       'B.E Mechanical Engineering', 3, '33 Porur, Chennai, Tamil Nadu',           '2024-07-01', 'INACTIVE', '2026-12-01 09:40:00', '2026-12-01 09:40:00'),
('REG-2025-006', 'Meera',   'Krishnan', 'meera.krishnan@example.com', '+91 9876543215', '2005-06-25', 'Female', 'Computer Science', 'B.Sc Computer Science',      1, '21 Mylapore, Chennai, Tamil Nadu',        '2025-07-01', 'ACTIVE',   '2026-12-01 09:50:00', '2026-12-01 09:50:00'),
('REG-2025-007', 'Vikram',  'Singh',    'vikram.singh@example.com',   '+91 9876543216', '2004-03-12', 'Male',   'Mathematics',      'B.Sc Mathematics',           2, '56 Tambaram, Chennai, Tamil Nadu',        '2025-07-01', 'ACTIVE',   '2026-12-01 10:00:00', '2026-12-01 10:00:00');

-- ----------------------------------------------------------
-- 3. INSERT: Add sample marks (demonstrates FK relationship)
-- ----------------------------------------------------------
INSERT INTO marks
    (student_id, subject, exam_type, marks_obtained, max_marks, grade, academic_year, semester, remarks, created_at, updated_at)
VALUES
-- Aarav (student_id = 1)
(1, 'Data Structures',     'Midterm',    88, 100, 'A',  '2025-2026', 'Semester 5', 'Excellent understanding of core concepts.', '2026-12-02 10:00:00', '2026-12-02 10:00:00'),
(1, 'Database Systems',    'Final',      92, 100, 'A+', '2025-2026', 'Semester 5', 'Top performer in class.',                   '2026-12-02 10:05:00', '2026-12-02 10:05:00'),
(1, 'Operating Systems',   'Midterm',    74, 100, 'B+', '2025-2026', 'Semester 5', 'Good, but needs more practice.',            '2026-12-02 10:10:00', '2026-12-02 10:10:00'),

-- Diya (student_id = 2)
(2, 'Data Structures',     'Midterm',    95, 100, 'A+', '2025-2026', 'Semester 3', 'Outstanding performance.',                  '2026-12-02 10:15:00', '2026-12-02 10:15:00'),
(2, 'Web Development',     'Assignment', 45,  50, 'A+', '2025-2026', 'Semester 3', 'Clean and well-documented submission.',     '2026-12-02 10:20:00', '2026-12-02 10:20:00'),

-- Rahul (student_id = 3)
(3, 'Digital Electronics', 'Final',      67, 100, 'B',  '2025-2026', 'Semester 7', 'Satisfactory performance.',                 '2026-12-02 10:25:00', '2026-12-02 10:25:00'),
(3, 'Microprocessors',     'Midterm',    58, 100, 'C',  '2025-2026', 'Semester 7', 'Needs improvement in lab work.',            '2026-12-02 10:30:00', '2026-12-02 10:30:00'),

-- Sneha (student_id = 4)
(4, 'Computer Networks',   'Final',      81, 100, 'A',  '2025-2026', 'Semester 5', 'Strong grasp of networking concepts.',      '2026-12-02 10:35:00', '2026-12-02 10:35:00'),
(4, 'Cloud Computing',     'Quiz',       18,  20, 'A+', '2025-2026', 'Semester 5', 'Very good.',                                 '2026-12-02 10:40:00', '2026-12-02 10:40:00'),

-- Karthik (student_id = 5)
(5, 'Thermodynamics',      'Midterm',    42, 100, 'D',  '2025-2026', 'Semester 5', 'Needs significant improvement.',             '2026-12-02 10:45:00', '2026-12-02 10:45:00'),

-- Meera (student_id = 6)
(6, 'Programming in C',    'Final',      91, 100, 'A+', '2025-2026', 'Semester 1', 'Excellent coding skills.',                  '2026-12-02 10:50:00', '2026-12-02 10:50:00'),

-- Vikram (student_id = 7)
(7, 'Linear Algebra',      'Midterm',    73, 100, 'B+', '2025-2026', 'Semester 3', 'Good analytical ability.',                  '2026-12-02 10:55:00', '2026-12-02 10:55:00');

-- ==========================================================
-- 4. SELECT QUERIES (Demonstration)
-- ==========================================================

-- 4a. SELECT all students
SELECT * FROM students;

-- 4b. SELECT specific columns
SELECT registration_number, first_name, last_name, department, status
FROM students;

-- 4c. WHERE: filter active students in Computer Science
SELECT registration_number, first_name, last_name, course, year_of_study
FROM students
WHERE status = 'ACTIVE' AND department = 'Computer Science';

-- 4d. WHERE + LIKE: search students by name or registration number
SELECT id, registration_number, first_name, last_name, email
FROM students
WHERE first_name LIKE '%ar%'
   OR last_name LIKE '%ar%'
   OR registration_number LIKE '%2024%';

-- 4e. ORDER BY: list students sorted by last name, then first name
SELECT registration_number, first_name, last_name, department
FROM students
ORDER BY last_name ASC, first_name ASC;

-- 4f. ORDER BY + WHERE: active students ordered by newest first
SELECT registration_number, first_name, last_name, created_at
FROM students
WHERE status = 'ACTIVE'
ORDER BY created_at DESC;

-- ==========================================================
-- 5. JOIN QUERIES (Demonstration)
-- ==========================================================

-- 5a. INNER JOIN: list marks with student details
SELECT
    s.registration_number,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    m.subject,
    m.exam_type,
    m.marks_obtained,
    m.max_marks,
    m.grade
FROM marks m
INNER JOIN students s ON m.student_id = s.id
ORDER BY s.last_name ASC, m.subject ASC;

-- 5b. LEFT JOIN: list all students and their marks (including students with no marks)
SELECT
    s.registration_number,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    m.subject,
    m.marks_obtained,
    m.max_marks,
    m.grade
FROM students s
LEFT JOIN marks m ON s.id = m.student_id
ORDER BY s.registration_number ASC;

-- 5c. JOIN + WHERE: marks for a specific student (by registration number)
SELECT
    s.registration_number,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    m.subject,
    m.exam_type,
    m.marks_obtained,
    m.max_marks,
    ROUND((m.marks_obtained / m.max_marks) * 100, 2) AS percentage,
    m.grade
FROM marks m
INNER JOIN students s ON m.student_id = s.id
WHERE s.registration_number = 'REG-2024-001'
ORDER BY m.created_at DESC;

-- ==========================================================
-- 6. GROUP BY & AGGREGATE FUNCTIONS (Demonstration)
-- ==========================================================

-- 6a. COUNT: total number of students
SELECT COUNT(*) AS total_students FROM students;

-- 6b. COUNT + WHERE: number of active vs inactive students
SELECT status, COUNT(*) AS student_count
FROM students
GROUP BY status
ORDER BY status ASC;

-- 6c. COUNT by department
SELECT department, COUNT(*) AS student_count
FROM students
GROUP BY department
ORDER BY student_count DESC, department ASC;

-- 6d. AVG: overall average percentage across all marks
SELECT ROUND(AVG((marks_obtained / max_marks) * 100), 2) AS overall_average_percentage
FROM marks;

-- 6e. AVG + GROUP BY: average percentage per subject
SELECT
    subject,
    ROUND(AVG((marks_obtained / max_marks) * 100), 2) AS average_percentage,
    COUNT(*) AS records_count
FROM marks
GROUP BY subject
ORDER BY average_percentage DESC;

-- 6f. JOIN + GROUP BY + AVG: average percentage per student
SELECT
    s.registration_number,
    CONCAT(s.first_name, ' ', s.last_name) AS student_name,
    ROUND(AVG((m.marks_obtained / m.max_marks) * 100), 2) AS average_percentage,
    COUNT(m.id) AS total_subjects
FROM students s
INNER JOIN marks m ON s.id = m.student_id
GROUP BY s.id, s.registration_number, s.first_name, s.last_name
ORDER BY average_percentage DESC;

-- 6g. MIN/MAX: highest and lowest marks obtained
SELECT
    MIN(marks_obtained) AS lowest_marks,
    MAX(marks_obtained) AS highest_marks,
    ROUND(AVG(marks_obtained), 2) AS average_marks
FROM marks;

-- ==========================================================
-- 7. UPDATE (Demonstration)
-- ==========================================================

-- 7a. Update a student's phone number and status
UPDATE students
SET phone = '+91 9000000001',
    status = 'ACTIVE',
    updated_at = NOW()
WHERE registration_number = 'REG-2024-005';

-- 7b. Update a marks record (e.g., re-evaluation)
UPDATE marks
SET marks_obtained = 70,
    grade = 'B+',
    remarks = 'Marks updated after re-evaluation.',
    updated_at = NOW()
WHERE student_id = (SELECT id FROM students WHERE registration_number = 'REG-2024-003')
  AND subject = 'Digital Electronics'
  AND exam_type = 'Final';

-- ==========================================================
-- 8. DELETE (Demonstration)
-- ==========================================================

-- 8a. Delete a specific marks record (safe example)
-- First insert a temporary row, then delete it.
INSERT INTO marks (student_id, subject, exam_type, marks_obtained, max_marks, grade, academic_year, semester, remarks)
VALUES (1, 'Temp Subject', 'Quiz', 10, 20, 'C', '2025-2026', 'Semester 5', 'Temporary record for DELETE demo');

DELETE FROM marks
WHERE subject = 'Temp Subject' AND remarks = 'Temporary record for DELETE demo';

-- 8b. Example: delete a student by registration number
-- (Commented out to preserve sample data; uncomment to test.)
-- DELETE FROM students WHERE registration_number = 'REG-2025-007';

-- ==========================================================
-- 9. Verification queries (run after updates)
-- ==========================================================

-- Confirm Karthik is now ACTIVE after update
SELECT registration_number, first_name, last_name, phone, status
FROM students
WHERE registration_number = 'REG-2024-005';

-- Confirm Rahul's Digital Electronics marks updated
SELECT s.registration_number, s.first_name, m.subject, m.marks_obtained, m.grade, m.remarks
FROM marks m
JOIN students s ON m.student_id = s.id
WHERE s.registration_number = 'REG-2024-003' AND m.subject = 'Digital Electronics';

-- End of sample_data.sql
