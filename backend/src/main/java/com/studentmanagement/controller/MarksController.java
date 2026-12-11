package com.studentmanagement.controller;

import com.studentmanagement.dto.ApiResponse;
import com.studentmanagement.dto.MarksRequest;
import com.studentmanagement.entity.Marks;
import com.studentmanagement.service.MarksService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST endpoints for student marks and grade management.
 */
@RestController
@RequestMapping("/api/marks")
@RequiredArgsConstructor
public class MarksController {

    private final MarksService marksService;

    /**
     * Returns a per-student performance summary (average percentage).
     * NOTE: Declared before /{id} to avoid path conflict.
     */
    @GetMapping("/summary/performance")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getPerformanceSummary() {
        List<Map<String, Object>> summary = marksService.getStudentPerformanceSummary();
        return ResponseEntity.ok(ApiResponse.success("Performance summary fetched successfully.", summary));
    }

    /**
     * Returns all marks records. Optionally filter by studentId.
     */
    @GetMapping
    public ResponseEntity<ApiResponse<List<Marks>>> getAllMarks(
            @RequestParam(value = "studentId", required = false) Long studentId) {
        List<Marks> marks;
        if (studentId != null) {
            marks = marksService.getMarksByStudentId(studentId);
        } else {
            marks = marksService.getAllMarks();
        }
        return ResponseEntity.ok(ApiResponse.success("Marks fetched successfully.", marks));
    }

    /**
     * Returns marks for a specific student.
     */
    @GetMapping("/student/{studentId}")
    public ResponseEntity<ApiResponse<List<Marks>>> getMarksByStudentId(@PathVariable Long studentId) {
        List<Marks> marks = marksService.getMarksByStudentId(studentId);
        return ResponseEntity.ok(ApiResponse.success("Student marks fetched successfully.", marks));
    }

    /**
     * Returns a single marks record by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Marks>> getMarksById(@PathVariable Long id) {
        Marks marks = marksService.getMarksById(id);
        return ResponseEntity.ok(ApiResponse.success("Marks record fetched successfully.", marks));
    }

    /**
     * Creates a new marks record.
     */
    @PostMapping
    public ResponseEntity<ApiResponse<Marks>> createMarks(@Valid @RequestBody MarksRequest request) {
        Marks created = marksService.createMarks(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Marks record created successfully.", created));
    }

    /**
     * Updates an existing marks record.
     */
    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<Marks>> updateMarks(@PathVariable Long id,
                                                          @Valid @RequestBody MarksRequest request) {
        Marks updated = marksService.updateMarks(id, request);
        return ResponseEntity.ok(ApiResponse.success("Marks record updated successfully.", updated));
    }

    /**
     * Deletes a marks record by ID.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMarks(@PathVariable Long id) {
        marksService.deleteMarks(id);
        return ResponseEntity.ok(ApiResponse.success("Marks record deleted successfully.", null));
    }
}
