package com.primacycare;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.transaction.annotation.EnableTransactionManagement;
import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.info.License;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.servers.Server;

@SpringBootApplication
@EnableCaching
@EnableAsync
@EnableScheduling
@EnableTransactionManagement
@OpenAPIDefinition(
    info = @Info(
        title = "Primacy In-Home Care API",
        version = "1.0.0",
        description = "Comprehensive Healthcare Management Platform - Kerala, India",
        contact = @Contact(
            name = "Primacy Care Technical Team",
            email = "tech@primacykeralahealthcare.in",
            url = "https://primacykeralahealthcare.in"
        ),
        license = @License(
            name = "Proprietary",
            url = "https://primacykeralahealthcare.in/license"
        )
    ),
    servers = {
        @Server(url = "http://localhost:8080", description = "Development"),
        @Server(url = "https://api.primacykeralahealthcare.in", description = "Production")
    }
)
@SecurityScheme(
    name = "bearerAuth",
    type = SecuritySchemeType.HTTP,
    scheme = "bearer",
    bearerFormat = "JWT"
)
public class PrimacyCareApplication {

    public static void main(String[] args) {
        SpringApplication.run(PrimacyCareApplication.class, args);
        
        System.out.println("""
            ╔══════════════════════════════════════════════════════════════╗
            ║                                                              ║
            ║     PRIMACY IN-HOME CARE - ENTERPRISE PLATFORM              ║
            ║     Kerala Healthcare Management System                      ║
            ║                                                              ║
            ║     Version: 1.0.0                                          ║
            ║     Java: 21 | Spring Boot: 3.2.2                          ║
            ║                                                              ║
            ║     API Docs: http://localhost:8080/swagger-ui.html        ║
            ║     Health: http://localhost:8080/actuator/health          ║
            ║     Metrics: http://localhost:8080/actuator/metrics        ║
            ║                                                              ║
            ║     © 2025 Primacy Group Australia & MyCareTeam.online     ║
            ╚══════════════════════════════════════════════════════════════╝
            """);
    }
}