package com.kadrova.api.config;

import com.kadrova.api.entity.Employee;
import com.kadrova.api.entity.Role;
import com.kadrova.api.repository.EmployeeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    @Bean
    public CommandLineRunner seedDefaultUsers(
            EmployeeRepository employeeRepository,
            PasswordEncoder passwordEncoder
    ) {
        return args -> {
            if (employeeRepository.findByEmail("pranjali@kadrova.ai").isEmpty()) {
                Employee hrManager = new Employee();
                hrManager.setFullName("Pranjali Srivastava");
                hrManager.setEmail("pranjali@kadrova.ai");
                hrManager.setPassword(passwordEncoder.encode("Password@123"));
                hrManager.setRole(Role.ROLE_HR_MANAGER);
                hrManager.setDepartment("Human Resources");
                hrManager.setDesignation("HR People Operations Lead");
                hrManager.setLocation("Bengaluru");
                employeeRepository.save(hrManager);
                log.info("Seeded default HR Manager: pranjali@kadrova.ai");
            }

            if (employeeRepository.findByEmail("aarav@kadrova.ai").isEmpty()) {
                Employee employee = new Employee();
                employee.setFullName("Aarav Sharma");
                employee.setEmail("aarav@kadrova.ai");
                employee.setPassword(passwordEncoder.encode("Password@123"));
                employee.setRole(Role.ROLE_EMPLOYEE);
                employee.setDepartment("Engineering");
                employee.setDesignation("Backend Engineer");
                employee.setLocation("Bengaluru");
                employeeRepository.save(employee);
                log.info("Seeded default Employee: aarav@kadrova.ai");
            }
        };
    }
}