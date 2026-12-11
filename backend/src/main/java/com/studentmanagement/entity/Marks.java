package com.studentmanagement.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Represents a marks/grade record for a student in a subject.
 */
@Entity
@Table(name = "marks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Marks {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "student_id", nullable = false,
            foreignKey = @ForeignKey(name = "fk_marks_student"))
    @JsonIgnore
    private Student student;

    @JsonIgnore
    public Student getStudent() {
        return student;
    }

    @Column(nullable = false, length = 100)
    private String subject;

    @Column(name = "exam_type", nullable = false, length = 50)
    private String examType;

    @Column(name = "marks_obtained", nullable = false)
    private Double marksObtained;

    @Column(name = "max_marks", nullable = false)
    private Double maxMarks;

    @Column(length = 5)
    private String grade;

    @Column(name = "academic_year", length = 20)
    private String academicYear;

    @Column(length = 20)
    private String semester;

    @Column(length = 255)
    private String remarks;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.maxMarks == null) {
            this.maxMarks = 100.0;
        }
        this.grade = calculateGrade(this.marksObtained, this.maxMarks);
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
        this.grade = calculateGrade(this.marksObtained, this.maxMarks);
    }

    /**
     * Calculates a letter grade based on percentage.
     */
    public static String calculateGrade(Double marksObtained, Double maxMarks) {
        if (marksObtained == null || maxMarks == null || maxMarks <= 0) {
            return "N/A";
        }
        double percentage = (marksObtained / maxMarks) * 100.0;
        if (percentage >= 90) return "A+";
        if (percentage >= 80) return "A";
        if (percentage >= 70) return "B+";
        if (percentage >= 60) return "B";
        if (percentage >= 50) return "C";
        if (percentage >= 40) return "D";
        return "F";
    }

    /**
     * Exposes the student ID in JSON responses without serializing the full student object.
     */
    public Long getStudentId() {
        return student != null ? student.getId() : null;
    }

    public String getStudentName() {
        return student != null ? student.getFullName() : null;
    }

    public String getStudentRegistrationNumber() {
        return student != null ? student.getRegistrationNumber() : null;
    }
}
