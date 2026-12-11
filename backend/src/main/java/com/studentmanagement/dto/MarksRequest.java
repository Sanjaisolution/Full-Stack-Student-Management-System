package com.studentmanagement.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

/**
 * Request payload for creating or updating a marks record.
 */
@Data
public class MarksRequest {

    @NotNull(message = "Student ID is required")
    private Long studentId;

    @NotBlank(message = "Subject is required")
    @Size(max = 100, message = "Subject must be at most 100 characters")
    private String subject;

    @NotBlank(message = "Exam type is required")
    @Size(max = 50, message = "Exam type must be at most 50 characters")
    private String examType;

    @NotNull(message = "Marks obtained is required")
    @DecimalMin(value = "0.0", inclusive = true, message = "Marks obtained cannot be negative")
    private Double marksObtained;

    @NotNull(message = "Maximum marks is required")
    @DecimalMin(value = "1.0", inclusive = true, message = "Maximum marks must be at least 1")
    private Double maxMarks;

    @Size(max = 20, message = "Academic year must be at most 20 characters")
    private String academicYear;

    @Size(max = 20, message = "Semester must be at most 20 characters")
    private String semester;

    @Size(max = 255, message = "Remarks must be at most 255 characters")
    private String remarks;
}
