package com.studentmanagement.service;

import com.studentmanagement.dto.MarksRequest;
import com.studentmanagement.entity.Marks;
import com.studentmanagement.entity.Student;
import com.studentmanagement.exception.BadRequestException;
import com.studentmanagement.exception.ResourceNotFoundException;
import com.studentmanagement.repository.MarksRepository;
import com.studentmanagement.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

/**
 * Business logic for student marks and grade management.
 */
@Service
@RequiredArgsConstructor
public class MarksService {

    private final MarksRepository marksRepository;
    private final StudentRepository studentRepository;

    /**
     * Returns all marks records, newest first.
     */
    @Transactional(readOnly = true)
    public List<Marks> getAllMarks() {
        return marksRepository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Returns a single marks record by ID.
     */
    @Transactional(readOnly = true)
    public Marks getMarksById(Long id) {
        return marksRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marks record not found with ID: " + id));
    }

    /**
     * Returns all marks records for a given student.
     */
    @Transactional(readOnly = true)
    public List<Marks> getMarksByStudentId(Long studentId) {
        // Ensure the student exists (gives a clear 404 instead of an empty list for bad IDs).
        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException("Student not found with ID: " + studentId);
        }
        return marksRepository.findByStudentIdOrderByCreatedAtDesc(studentId);
    }

    /**
     * Creates a new marks record.
     */
    @Transactional
    public Marks createMarks(MarksRequest request) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + request.getStudentId()));

        validateMarks(request);

        Marks marks = Marks.builder()
                .student(student)
                .subject(request.getSubject().trim())
                .examType(request.getExamType().trim())
                .marksObtained(request.getMarksObtained())
                .maxMarks(request.getMaxMarks())
                .academicYear(request.getAcademicYear() != null ? request.getAcademicYear().trim() : null)
                .semester(request.getSemester() != null ? request.getSemester().trim() : null)
                .remarks(request.getRemarks() != null ? request.getRemarks().trim() : null)
                .build();

        return marksRepository.save(marks);
    }

    /**
     * Updates an existing marks record.
     */
    @Transactional
    public Marks updateMarks(Long id, MarksRequest request) {
        Marks existing = getMarksById(id);
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with ID: " + request.getStudentId()));

        validateMarks(request);

        existing.setStudent(student);
        existing.setSubject(request.getSubject().trim());
        existing.setExamType(request.getExamType().trim());
        existing.setMarksObtained(request.getMarksObtained());
        existing.setMaxMarks(request.getMaxMarks());
        existing.setAcademicYear(request.getAcademicYear() != null ? request.getAcademicYear().trim() : null);
        existing.setSemester(request.getSemester() != null ? request.getSemester().trim() : null);
        existing.setRemarks(request.getRemarks() != null ? request.getRemarks().trim() : null);
        // Grade is recalculated in @PreUpdate.

        return marksRepository.save(existing);
    }

    /**
     * Deletes a marks record by ID.
     */
    @Transactional
    public void deleteMarks(Long id) {
        Marks marks = getMarksById(id);
        marksRepository.delete(marks);
    }

    /**
     * Returns a per-student performance summary (average percentage, number of records).
     * Uses the JOIN + GROUP BY query from the repository.
     */
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getStudentPerformanceSummary() {
        List<Object[]> rows = marksRepository.findStudentPerformanceSummary();
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : rows) {
            Map<String, Object> item = new HashMap<>();
            item.put("studentId", row[0]);
            item.put("registrationNumber", row[1]);
            item.put("firstName", row[2]);
            item.put("lastName", row[3]);
            Double avg = row[4] != null ? ((Number) row[4]).doubleValue() : 0.0;
            item.put("averagePercentage", Math.round(avg * 100.0) / 100.0);
            item.put("totalRecords", row[5]);
            result.add(item);
        }
        return result;
    }

    private void validateMarks(MarksRequest request) {
        if (request.getMarksObtained() > request.getMaxMarks()) {
            throw new BadRequestException("Marks obtained cannot be greater than maximum marks.");
        }
    }
}
