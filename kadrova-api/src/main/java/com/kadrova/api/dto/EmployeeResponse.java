package com.kadrova.api.dto;

import com.kadrova.api.entity.Employee;

public record EmployeeResponse(
        Long id,
        String fullName,
        String email,
        String department,
        String location,
        String designation,
        String role
) {
    public static EmployeeResponse from(Employee emp) {
        return new EmployeeResponse(
                emp.getId(),
                emp.getFullName(),
                emp.getEmail(),
                emp.getDepartment(),
                emp.getLocation(),
                emp.getDesignation(),
                emp.getRole().name()
        );
    }
}