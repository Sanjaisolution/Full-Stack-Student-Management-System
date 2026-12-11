-- ==========================================================
-- Student Management System - MySQL Database Schema
-- ==========================================================
-- Database: student_management_db
-- Tables: users, students, marks
-- Demonstrates: CREATE DATABASE/TABLE, PRIMARY KEY, FOREIGN KEY,
--               UNIQUE constraints, NOT NULL, DEFAULT values,
--               relationships, and indexes.
-- ==========================================================

-- 1) Create database
CREATE DATABASE IF NOT EXISTS student_management_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE student_management_db;

-- 2) Drop tables in dependency order (for clean re-runs)
DROP TABLE IF EXISTS marks;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS users;

-- ==========================================================
-- USERS TABLE
-- Stores application login users (admin/staff).
-- ==========================================================
CREATE TABLE users (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)  NOT NULL,
    email       VARCHAR(150)  NOT NULL,
    password    VARCHAR(255)  NOT NULL,
    role        VARCHAR(30)   NOT NULL DEFAULT 'ADMIN',
    created_at  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_users_email UNIQUE (email)
);

-- ==========================================================
-- STUDENTS TABLE
-- Stores student profile and enrollment information.
-- ==========================================================
CREATE TABLE students (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    registration_number VARCHAR(30)   NOT NULL,
    first_name          VARCHAR(60)   NOT NULL,
    last_name           VARCHAR(60)   NOT NULL,
    email               VARCHAR(150)  NOT NULL,
    phone               VARCHAR(20)   NULL,
    date_of_birth       DATE          NULL,
    gender              VARCHAR(15)   NULL,
    department          VARCHAR(100)  NOT NULL,
    course              VARCHAR(100)  NOT NULL,
    year_of_study       INT           NULL,
    address             VARCHAR(255)  NULL,
    enrollment_date     DATE          NULL,
    status              VARCHAR(20)   NOT NULL DEFAULT 'ACTIVE',
    created_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT uq_students_registration_number UNIQUE (registration_number),
    CONSTRAINT uq_students_email UNIQUE (email),
    CONSTRAINT chk_students_status CHECK (status IN ('ACTIVE', 'INACTIVE')),
    CONSTRAINT chk_students_year CHECK (year_of_study IS NULL OR (year_of_study >= 1 AND year_of_study <= 8))
);

-- Helpful indexes for common searches
CREATE INDEX idx_students_name ON students (last_name, first_name);
CREATE INDEX idx_students_department ON students (department);
CREATE INDEX idx_students_reg_no ON students (registration_number);

-- ==========================================================
-- MARKS TABLE
-- Stores subject-wise marks/grades for students.
-- Relationship: Many marks records belong to one student (Many-to-One).
-- ==========================================================
CREATE TABLE marks (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id      BIGINT        NOT NULL,
    subject         VARCHAR(100)  NOT NULL,
    exam_type       VARCHAR(50)   NOT NULL,
    marks_obtained  DOUBLE        NOT NULL,
    max_marks       DOUBLE        NOT NULL,
    grade           VARCHAR(5)    NULL,
    academic_year   VARCHAR(20)   NULL,
    semester        VARCHAR(20)   NULL,
    remarks         VARCHAR(255)  NULL,
    created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_marks_student
        FOREIGN KEY (student_id) REFERENCES students(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT chk_marks_obtained CHECK (marks_obtained >= 0),
    CONSTRAINT chk_marks_max CHECK (max_marks > 0),
    CONSTRAINT chk_marks_range CHECK (marks_obtained <= max_marks)
);

CREATE INDEX idx_marks_student_id ON marks (student_id);
CREATE INDEX idx_marks_subject ON marks (subject);

-- ==========================================================
-- Relationship summary:
--   students (1)  ----<  marks (many)
--   One student can have many marks records.
--   Deleting a student cascades to their marks records.
-- ==========================================================
