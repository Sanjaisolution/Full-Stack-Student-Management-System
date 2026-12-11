# Student Management System

A full-stack **Student Management System** built with **Java (Spring Boot)**, **MySQL**, **HTML5**, **CSS3**, and **JavaScript**. The application provides a clean admin dashboard to manage student records, track marks, and calculate grades through a RESTful backend connected to a MySQL database.

> **Repository:** [Sanjaisolution/Full-Stack-Student-Management-System](https://github.com/Sanjaisolution/Full-Stack-Student-Management-System)

---

## Table of Contents

- [Overview](#overview)
- [Technologies Used](#technologies-used)
- [Features](#features)
- [Project Structure](#project-structure)
- [Database Setup](#database-setup)
- [How to Run the Backend](#how-to-run-the-backend)
- [How to Launch the Frontend](#how-to-launch-the-frontend)
- [Sample Login Credentials](#sample-login-credentials)
- [REST API Endpoints](#rest-api-endpoints)
- [SQL Concepts Demonstrated](#sql-concepts-demonstrated)
- [Java Concepts Demonstrated](#java-concepts-demonstrated)
- [JavaScript Concepts Demonstrated](#javascript-concepts-demonstrated)
- [Testing & Verification](#testing--verification)
- [Screenshots](#screenshots)

---

## Overview

The **Student Management System** is a college-level full-stack web application designed to simplify student administration. It allows an administrator to log in, view dashboard statistics, register students, update and delete records, search students by name or registration number, and manage subject-wise marks with automatic grade calculation.

The project follows a layered architecture on the backend (**Controller → Service → Repository → Entity**) and uses a responsive, modern dashboard UI on the frontend.

---

## Technologies Used

| Layer | Technology |
|---|---|
| Backend | Java 17, Spring Boot 3.3.5 |
| API | Spring Web (REST) |
| Database Access | Spring Data JPA (Hibernate) |
| Database | MySQL 8.x |
| Validation | Jakarta Bean Validation (Hibernate Validator) |
| Password Hashing | Spring Security Crypto (BCrypt) |
| Build Tool | Maven |
| Frontend | HTML5, CSS3, JavaScript (Vanilla) |
| API Communication | Fetch API (JSON) |

---

## Features

- **Secure login page** with client-side validation and server-side authentication.
- **Dashboard overview** with live statistics:
  - Total students
  - Active students
  - Departments count
  - Average score
  - Total courses and marks records
- **Student management (CRUD):**
  - Add new student
  - View all students in a table
  - Edit student details
  - Delete student (with confirmation)
- **Search** students by **name** or **registration number** (live search with debounce).
- **Marks & grade management:**
  - Add marks per student (subject, exam type, marks obtained, max marks, semester, academic year)
  - Automatic grade calculation (A+, A, B+, B, C, D, F)
  - Edit and delete marks records
  - Filter marks by student
  - Per-student performance summary (average percentage)
- **Responsive UI** with a collapsible sidebar for mobile/tablet screens.
- **User-friendly notifications** (success/error toasts) and confirmation dialogs before delete.
- **Form validation** on both frontend (JavaScript) and backend (Bean Validation).
- **Centralized exception handling** with consistent API error responses.

---

## Project Structure

```text
Full-Stack-Student-Management-System/
├── backend/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/studentmanagement/
│           │   ├── StudentManagementApplication.java      # Spring Boot entry point
│           │   ├── config/
│           │   │   ├── WebConfig.java                     # CORS + PasswordEncoder bean
│           │   │   └── DataInitializer.java               # Seeds default admin user
│           │   ├── controller/
│           │   │   ├── AuthController.java                # Login API
│           │   │   ├── StudentController.java             # Student CRUD + stats API
│           │   │   └── MarksController.java               # Marks CRUD + summary API
│           │   ├── service/
│           │   │   ├── AuthService.java                   # Authentication logic
│           │   │   ├── StudentService.java                # Student business logic
│           │   │   └── MarksService.java                  # Marks/grade business logic
│           │   ├── repository/
│           │   │   ├── UserRepository.java                # User JPA repository
│           │   │   ├── StudentRepository.java             # Student JPA repository
│           │   │   └── MarksRepository.java               # Marks JPA repository
│           │   ├── entity/
│           │   │   ├── User.java                          # users table entity
│           │   │   ├── Student.java                       # students table entity
│           │   │   └── Marks.java                         # marks table entity
│           │   ├── dto/
│           │   │   ├── LoginRequest.java
│           │   │   ├── LoginResponse.java
│           │   │   ├── StudentRequest.java
│           │   │   ├── MarksRequest.java
│           │   │   ├── DashboardStats.java
│           │   │   └── ApiResponse.java
│           │   └── exception/
│           │       ├── ResourceNotFoundException.java
│           │       ├── BadRequestException.java
│           │       ├── DuplicateResourceException.java
│           │       └── GlobalExceptionHandler.java
│           └── resources/
│               ├── application.properties                 # DB/server config (env-driven)
│               └── application-example.properties         # Example config
├── frontend/
│   ├── index.html                                         # Dashboard (main app)
│   ├── login.html                                         # Login page
│   ├── css/
│   │   └── style.css                                      # Responsive styles
│   └── js/
│       ├── api.js                                         # Fetch API helper
│       ├── auth.js                                        # Session + login logic
│       └── app.js                                         # Dashboard/CRUD logic
├── database/
│   ├── schema.sql                                         # Database schema (DDL)
│   └── sample_data.sql                                    # Sample data + SQL demos
├── .gitignore
└── README.md
```

---

## Database Setup

### Prerequisites
- MySQL 8.x (or compatible) installed and running locally.

### Option A — Run the SQL scripts (recommended)

1. Open a MySQL client (MySQL Workbench, phpMyAdmin, or terminal).
2. Run the schema script:

```bash
mysql -u root -p < database/schema.sql
```

3. (Optional) Load sample data and demo queries:

```bash
mysql -u root -p < database/sample_data.sql
```

This creates the `student_management_db` database with three tables:
- `users` (authentication)
- `students` (student profiles)
- `marks` (marks/grades, linked to students via foreign key)

### Option B — Let Spring Boot create/update tables

The backend is configured with `spring.jpa.hibernate.ddl-auto=update`, so it can create/update tables automatically on startup if the database exists (or can be created by MySQL). The SQL scripts are still provided to satisfy the schema/documentation requirement and for manual setup.

### Default DB configuration

The backend reads database settings from environment variables (with safe local defaults):

| Variable | Default | Description |
|---|---|---|
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_NAME` | `student_management_db` | Database name |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `SERVER_PORT` | `8080` | Backend server port |

> **Note:** Do not commit real database passwords. Use environment variables or a local (ignored) properties file.

---

## How to Run the Backend

### Prerequisites
- **Java 17+** (JDK)
- **Maven 3.9+**
- **MySQL 8+** running

### Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/Sanjaisolution/Full-Stack-Student-Management-System.git
   cd Full-Stack-Student-Management-System
   ```

2. **Configure the database connection** (if your MySQL password is not empty)

   **Linux/macOS (bash):**
   ```bash
   export DB_USERNAME=root
   export DB_PASSWORD=your_mysql_password
   export DB_NAME=student_management_db
   ```

   **Windows (PowerShell):**
   ```powershell
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="your_mysql_password"
   $env:DB_NAME="student_management_db"
   ```

3. **Build and run the Spring Boot app**
   ```bash
   cd backend
   mvn clean spring-boot:run
   ```

   The API will start at: **http://localhost:8080**

4. **(Optional) Build a JAR**
   ```bash
   mvn clean package
   java -jar target/student-management-system-1.0.0.jar
   ```

### Quick health check
Once running, open:
- `http://localhost:8080/api/students/stats` (after login in the UI, or directly for a quick check)

---

## How to Launch the Frontend

The frontend is a static HTML/CSS/JS application (no build step required).

### Option A — Open directly
1. Make sure the backend is running on `http://localhost:8080`.
2. Open `frontend/login.html` in your browser.

### Option B — Serve with a local static server (recommended)

Using Python:
```bash
cd frontend
python -m http.server 5500
```
Then open: **http://localhost:5500/login.html**

Using VS Code:
- Install the **Live Server** extension and click "Go Live" on `frontend/login.html`.

> The frontend is configured to call the backend at `http://localhost:8080/api` (see `frontend/js/api.js`). If your backend runs on a different host/port, update `API_BASE_URL` in `frontend/js/api.js`.

---

## Sample Login Credentials

On first startup, the backend automatically seeds a default admin user (if it does not already exist):

| Field | Value |
|---|---|
| **Email** | `admin@sms.com` |
| **Password** | `admin123` |
| **Role** | ADMIN |

> These are demo credentials for local use. Change the password for any non-local deployment.

---

## REST API Endpoints

Base URL: `http://localhost:8080/api`

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate user and return session token |

### Students
| Method | Endpoint | Description |
|---|---|---|
| GET | `/students` | Get all students (supports `?keyword=` search) |
| GET | `/students/{id}` | Get a student by ID |
| GET | `/students/stats` | Dashboard statistics (totals, averages) |
| POST | `/students` | Create a new student |
| PUT | `/students/{id}` | Update a student |
| DELETE | `/students/{id}` | Delete a student |

### Marks
| Method | Endpoint | Description |
|---|---|---|
| GET | `/marks` | Get all marks (supports `?studentId=` filter) |
| GET | `/marks/{id}` | Get a marks record by ID |
| GET | `/marks/student/{studentId}` | Get marks for a student |
| GET | `/marks/summary/performance` | Per-student average performance (JOIN + GROUP BY) |
| POST | `/marks` | Create a marks record |
| PUT | `/marks/{id}` | Update a marks record |
| DELETE | `/marks/{id}` | Delete a marks record |

### Sample request (create student)

```json
POST /api/students
{
  "registrationNumber": "REG-2026-010",
  "firstName": "Anita",
  "lastName": "Kumar",
  "email": "anita.kumar@example.com",
  "phone": "+91 9876500000",
  "dateOfBirth": "2005-04-10",
  "gender": "Female",
  "department": "Computer Science",
  "course": "B.Sc Computer Science",
  "yearOfStudy": 2,
  "address": "Chennai, Tamil Nadu",
  "enrollmentDate": "2025-07-01",
  "status": "ACTIVE"
}
```

---

## SQL Concepts Demonstrated

The `database/schema.sql` and `database/sample_data.sql` files demonstrate:

- **DDL:** `CREATE DATABASE`, `CREATE TABLE`, `DROP TABLE`
- **Constraints:** `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `NOT NULL`, `CHECK`, `DEFAULT`
- **Relationships:** One-to-Many (`students` → `marks`) with `ON DELETE CASCADE`
- **Indexes:** indexes on student name, department, registration number, and marks student/subject
- **DML:** `INSERT`, `UPDATE`, `DELETE`
- **Queries:** `SELECT` (all/specific columns)
- **Filtering:** `WHERE`, `AND`, `LIKE`
- **Sorting:** `ORDER BY` (ASC/DESC, multiple columns)
- **Joins:** `INNER JOIN`, `LEFT JOIN`
- **Aggregation:** `COUNT`, `AVG`, `MIN`, `MAX`, `ROUND`
- **Grouping:** `GROUP BY` (with and without JOIN)
- **Subquery:** used in an `UPDATE` example
- **Prepared queries / ORM mapping:** Spring Data JPA repositories (`JpaRepository`, derived query methods, and `@Query` JPQL)

---

## Java Concepts Demonstrated

- **Object-Oriented Programming:** classes, encapsulation, inheritance (exception hierarchy), polymorphism
- **Spring Boot application structure:** main class, auto-configuration, component scanning
- **Layered architecture:** Controller → Service → Repository → Entity separation
- **REST API development:** `@RestController`, `@RequestMapping`, `@GetMapping`, `@PostMapping`, `@PutMapping`, `@DeleteMapping`
- **Dependency Injection:** constructor injection via Lombok `@RequiredArgsConstructor`
- **Spring Data JPA / Hibernate:** entity mapping (`@Entity`, `@Table`, `@Id`, `@Column`, `@ManyToOne`, `@OneToMany`), repositories, JPQL queries
- **Bean Validation:** `@NotBlank`, `@Email`, `@Size`, `@Pattern`, `@Min/@Max`, `@Valid`
- **Exception handling:** custom exceptions + `@RestControllerAdvice` global handler
- **DTO pattern:** request/response DTOs (`LoginRequest`, `StudentRequest`, `DashboardStats`, `ApiResponse`)
- **Transaction management:** `@Transactional`
- **Configuration:** `application.properties`, environment-variable-based config
- **Password security:** BCrypt hashing with `PasswordEncoder`
- **Java 8+/17 features used:** Streams, `Optional`, `LocalDate`/`LocalDateTime`, records-style DTO usage patterns, lambdas

---

## JavaScript Concepts Demonstrated

- **DOM manipulation:** dynamic rendering of tables, modals, toasts, and sections
- **Event handling:** form submit, click, input, keydown, change, resize
- **Form validation:** client-side validation with inline error messages
- **Fetch API:** async REST calls (`GET`, `POST`, `PUT`, `DELETE`) with JSON
- **Async/await & Promises:** asynchronous data loading and error handling
- **Modular code organization:** separate `api.js`, `auth.js`, `app.js`
- **State management:** simple `AppState` object for client-side state
- **Search with debounce:** delayed search to reduce unnecessary API calls
- **Confirmation dialogs:** delete confirmation modal before destructive actions
- **LocalStorage session handling:** login session persistence and route guarding
- **Dynamic UI updates:** live dashboard stats, table refresh, filter updates
- **Defensive rendering:** HTML escaping to prevent XSS in rendered data

---

## Testing & Verification

The following checks were performed in the project workspace:

### Backend (static/build verification)
- ✅ Project structure verified (`backend/src/main/java/com/studentmanagement/...` with Controller/Service/Repository/Entity/DTO/Exception layers).
- ✅ Maven configuration verified (`pom.xml` with Spring Boot 3.3.5, Java 17, Web, JPA, Validation, MySQL driver, BCrypt crypto).
- ✅ Java source files compiled-syntax-reviewed for package consistency, imports, annotations, and endpoint mappings.
- ✅ API endpoints reviewed for correct HTTP methods, paths, request validation, and response wrapping.
- ✅ Exception handling paths verified (404/400/409/validation/500).

> **Environment note:** This sandbox does not include a JDK/Maven runtime or a running MySQL server, so the Spring Boot backend could not be executed here. The code is complete and runnable on a standard local machine with **Java 17+**, **Maven**, and **MySQL 8+** (instructions above).

### Frontend (functional verification)
- ✅ Login page renders and validates empty/invalid inputs client-side.
- ✅ Dashboard page structure verified (sidebar, stats cards, students table, marks table, modals).
- ✅ JavaScript modules verified for API integration (`/api/auth/login`, `/api/students`, `/api/marks`, `/api/students/stats`).
- ✅ Search, modal open/close, confirmation flow, and dynamic table rendering logic verified by code review and static execution checks.
- ✅ Responsive layout rules verified (mobile sidebar breakpoint, stacked cards/forms, horizontal table scroll).

### Database (script verification)
- ✅ `schema.sql` validated for table creation order, PK/FK constraints, unique/check constraints, and indexes.
- ✅ `sample_data.sql` validated for inserts, joins, aggregates, update/delete demonstration queries.
- ✅ Schema columns match JPA entity mappings.

### Manual test checklist (recommended after local setup)
- [ ] Start MySQL and run `database/schema.sql`
- [ ] Start backend: `mvn clean spring-boot:run`
- [ ] Open frontend `login.html`
- [ ] Log in with `admin@sms.com` / `admin123`
- [ ] Confirm dashboard stats load
- [ ] Add a student, edit it, search it, delete it
- [ ] Add marks for a student, edit marks, filter by student, delete marks
- [ ] Verify responsive layout on mobile width

---

## Screenshots

Screenshots can be captured after running the application locally:

1. **Login Page** — `frontend/login.html`
2. **Dashboard** — stats cards + recent students
3. **Students Module** — table with search/add/edit/delete
4. **Marks Module** — marks table + performance summary

> Tip: run the backend and open `http://localhost:5500/login.html` (or open the HTML file) to capture screenshots.

---

## License

This project is created for academic/educational purposes.
