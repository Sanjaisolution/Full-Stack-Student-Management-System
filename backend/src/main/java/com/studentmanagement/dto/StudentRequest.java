package com.studentmanagement.dto;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

/**
 * Request payload for creating or updating a student.
 */
@Data
public class StudentRequest {

    @NotBlank(message = "Registration number is required")
    @Size(max = 30, message = "Registration number must be at most 30 characters")
    private String registrationNumber;

    @NotBlank(message = "First name is required")
    @Size(max = 60, message = "First name must be at most 60 characters")
    private String firstName;

    @NotBlank(message = "Last name is required")
    @Size(max = 60, message = "Last name must be at most 60 characters")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    @Size(max = 150, message = "Email must be at most 150 characters")
    private String email;

    @Pattern(regexp = "^[0-9+()\\-\\s]{7,20}$", message = "Please provide a valid phone number")
    private String phone;

    @Past(message = "Date of birth must be in the past")
    private LocalDate dateOfBirth;

    @Size(max = 15, message = "Gender must be at most 15 characters")
    private String gender;

    @NotBlank(message = "Department is required")
    @Size(max = 100, message = "Department must be at most 100 characters")
    private String department;

    @NotBlank(message = "Course is required")
    @Size(max = 100, message = "Course must be at most 100 characters")
    private String course;

    @Min(value = 1, message = "Year of study must be at least 1")
    @Max(value = 8, message = "Year of study must be at most 8")
    private Integer yearOfStudy;

    @Size(max = 255, message = "Address must be at most 255 characters")
    private String address;

    private LocalDate enrollmentDate;

    @Pattern(regexp = "^(ACTIVE|INACTIVE)$", message = "Status must be ACTIVE or INACTIVE")
    private String status;
}
