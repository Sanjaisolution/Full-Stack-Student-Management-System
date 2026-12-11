package com.studentmanagement.service;

import com.studentmanagement.dto.DashboardStats;
import com.studentmanagement.dto.StudentRequest;
import com.studentmanagement.entity.Student;
import com.studentmanagement.exception.DuplicateResourceException;
import com.studentmanagement.exception.ResourceNotFoundException;
import com.studentmanagement.repository.MarksRepository;
import com.studentmanagement.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Business logic for student management (CRUD, search, dashboard stats).
 */
@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final MarksRepository marksRepository;

    /**
     * Returns all students ordered by newest first.
     */
    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Returns a single student by ID.
     */
    @Transactional(readOnly = true)
    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + id));
    }

    /**
     * Creates a new student record.
     */
    @Transactional
    public Student createStudent(StudentRequest request) {
        String regNo = request.getRegistrationNumber().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (studentRepository.existsByRegistrationNumber(regNo)) {
            throw new DuplicateResourceException("Registration number already exists: " + regNo);
        }
        if (studentRepository.existsByEmail(email)) {
            throw new DuplicateResourceException("Email already exists: " + email);
        }

        Student student = Student.builder()
                .registrationNumber(regNo)
                .firstName(request.getFirstName().trim())
                .lastName(request.getLastName().trim())
                .email(email)
                .phone(request.getPhone() != null ? request.getPhone().trim() : null)
                .dateOfBirth(request.getDateOfBirth())
                .gender(request.getGender())
                .department(request.getDepartment().trim())
                .course(request.getCourse().trim())
                .yearOfStudy(request.getYearOfStudy())
                .address(request.getAddress() != null ? request.getAddress().trim() : null)
                .enrollmentDate(request.getEnrollmentDate())
                .status(normalizeStatus(request.getStatus()))
                .build();

        return studentRepository.save(student);
    }

    /**
     * Updates an existing student record.
     */
    @Transactional
    public Student updateStudent(Long id, StudentRequest request) {
        Student existing = getStudentById(id);

        String regNo = request.getRegistrationNumber().trim();
        String email = request.getEmail().trim().toLowerCase();

        if (studentRepository.existsByRegistrationNumberAndIdNot(regNo, id)) {
            throw new DuplicateResourceException("Registration number already exists: " + regNo);
        }
        if (studentRepository.existsByEmailAndIdNot(email, id)) {
            throw new DuplicateResourceException("Email already exists: " + email);
        }

        existing.setRegistrationNumber(regNo);
        existing.setFirstName(request.getFirstName().trim());
        existing.setLastName(request.getLastName().trim());
        existing.setEmail(email);
        existing.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        existing.setDateOfBirth(request.getDateOfBirth());
        existing.setGender(request.getGender());
        existing.setDepartment(request.getDepartment().trim());
        existing.setCourse(request.getCourse().trim());
        existing.setYearOfStudy(request.getYearOfStudy());
        existing.setAddress(request.getAddress() != null ? request.getAddress().trim() : null);
        existing.setEnrollmentDate(request.getEnrollmentDate());
        existing.setStatus(normalizeStatus(request.getStatus()));

        return studentRepository.save(existing);
    }

    /**
     * Deletes a student by ID.
     */
    @Transactional
    public void deleteStudent(Long id) {
        Student student = getStudentById(id);
        studentRepository.delete(student);
    }

    /**
     * Searches students by name or registration number.
     */
    @Transactional(readOnly = true)
    public List<Student> searchStudents(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllStudents();
        }
        return studentRepository.searchStudents(keyword.trim());
    }

    /**
     * Builds dashboard statistics.
     */
    @Transactional(readOnly = true)
    public DashboardStats getDashboardStats() {
        long total = studentRepository.count();
        long active = studentRepository.countByStatus("ACTIVE");
        long inactive = studentRepository.countByStatus("INACTIVE");
        long departments = studentRepository.countDistinctDepartments();
        long courses = studentRepository.countDistinctCourses();
        long marksCount = marksRepository.count();
        Double avg = marksRepository.findOverallAveragePercentage();

        return DashboardStats.builder()
                .totalStudents(total)
                .activeStudents(active)
                .inactiveStudents(inactive)
                .totalDepartments(departments)
                .totalCourses(courses)
                .totalMarksRecords(marksCount)
                .averagePercentage(avg != null ? Math.round(avg * 100.0) / 100.0 : 0.0)
                .build();
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "ACTIVE";
        }
        return status.trim().toUpperCase();
    }
}
