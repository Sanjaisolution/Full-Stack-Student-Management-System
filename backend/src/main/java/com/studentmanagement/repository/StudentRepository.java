package com.studentmanagement.repository;

import com.studentmanagement.entity.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByRegistrationNumber(String registrationNumber);

    boolean existsByRegistrationNumber(String registrationNumber);

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    boolean existsByRegistrationNumberAndIdNot(String registrationNumber, Long id);

    long countByStatus(String status);

    @Query("SELECT COUNT(DISTINCT s.department) FROM Student s")
    long countDistinctDepartments();

    @Query("SELECT COUNT(DISTINCT s.course) FROM Student s")
    long countDistinctCourses();

    /**
     * Searches students by first name, last name, full name, or registration number.
     */
    @Query("SELECT s FROM Student s WHERE " +
            "LOWER(s.firstName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(s.lastName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(CONCAT(s.firstName, ' ', s.lastName)) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(s.registrationNumber) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            "ORDER BY s.createdAt DESC")
    List<Student> searchStudents(@Param("keyword") String keyword);

    /**
     * Returns all students ordered by newest first.
     */
    List<Student> findAllByOrderByCreatedAtDesc();

    /**
     * Returns students filtered by department (demonstrates WHERE + ORDER BY).
     */
    List<Student> findByDepartmentIgnoreCaseOrderByLastNameAscFirstNameAsc(String department);
}
