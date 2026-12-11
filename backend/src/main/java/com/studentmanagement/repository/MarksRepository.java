package com.studentmanagement.repository;

import com.studentmanagement.entity.Marks;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MarksRepository extends JpaRepository<Marks, Long> {

    List<Marks> findByStudentIdOrderByCreatedAtDesc(Long studentId);

    List<Marks> findAllByOrderByCreatedAtDesc();

    /**
     * Calculates the overall average percentage across all marks records.
     * Demonstrates aggregate function (AVG) in JPQL.
     */
    @Query("SELECT AVG((m.marksObtained / m.maxMarks) * 100.0) FROM Marks m")
    Double findOverallAveragePercentage();

    /**
     * Returns average percentage grouped by subject.
     * Demonstrates GROUP BY with aggregate function.
     */
    @Query("SELECT m.subject, AVG((m.marksObtained / m.maxMarks) * 100.0), COUNT(m) " +
            "FROM Marks m GROUP BY m.subject ORDER BY m.subject ASC")
    List<Object[]> findAveragePercentageBySubject();

    /**
     * Returns average percentage per student (JOIN + GROUP BY).
     * Demonstrates JOIN operation in JPQL.
     */
    @Query("SELECT s.id, s.registrationNumber, s.firstName, s.lastName, " +
            "AVG((m.marksObtained / m.maxMarks) * 100.0), COUNT(m) " +
            "FROM Marks m JOIN m.student s " +
            "GROUP BY s.id, s.registrationNumber, s.firstName, s.lastName " +
            "ORDER BY AVG((m.marksObtained / m.maxMarks) * 100.0) DESC")
    List<Object[]> findStudentPerformanceSummary();

    /**
     * Finds marks for a student filtered by exam type.
     */
    @Query("SELECT m FROM Marks m JOIN m.student s WHERE s.id = :studentId AND LOWER(m.examType) = LOWER(:examType) ORDER BY m.createdAt DESC")
    List<Marks> findByStudentIdAndExamType(@Param("studentId") Long studentId, @Param("examType") String examType);

    long countByStudentId(Long studentId);
}
