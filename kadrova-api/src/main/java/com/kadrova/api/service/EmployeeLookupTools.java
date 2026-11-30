package com.kadrova.api.service;

import com.kadrova.api.entity.Employee;
import com.kadrova.api.repository.EmployeeRepository;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;
import org.springframework.stereotype.Component;

@Component
public class EmployeeLookupTools {

    private final EmployeeRepository employeeRepository;

    public EmployeeLookupTools(EmployeeRepository employeeRepository) {
        this.employeeRepository = employeeRepository;
    }

    @Tool(description = "Fetch an employee's official HR profile (full name, department, designation, office location, and role) from Kadrova MySQL database using their email address.")
    public String getEmployeeProfileByEmail(
            @ToolParam(description = "The corporate email address of the employee") String email
    ) {
        return employeeRepository.findByEmail(email)
                .map(this::formatEmployee)
                .orElse("No employee found with email: " + email);
    }

    private String formatEmployee(Employee e) {
        return String.format(
                "Name: %s | Email: %s | Department: %s | Designation: %s | Location: %s | Role: %s",
                e.getFullName(),
                e.getEmail(),
                e.getDepartment(),
                e.getDesignation(),
                e.getLocation(),
                e.getRole()
        );
    }
}