package com.studentmanagement.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Aggregated statistics for the dashboard.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStats {
    private long totalStudents;
    private long activeStudents;
    private long inactiveStudents;
    private long totalDepartments;
    private long totalMarksRecords;
    private double averagePercentage;
    private long totalCourses;
}
