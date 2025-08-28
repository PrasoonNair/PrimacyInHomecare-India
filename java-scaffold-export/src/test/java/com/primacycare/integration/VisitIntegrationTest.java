package com.primacycare.integration;

import com.primacycare.visits.dto.VisitFormDto;
import com.primacycare.visits.entity.Visit;
import com.primacycare.visits.repository.VisitRepository;
import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Integration tests for Visit Management
 * Tests complete visit workflow from scheduling to documentation
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
@Transactional
public class VisitIntegrationTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("testdb")
            .withUsername("test")
            .withPassword("test");

    @LocalServerPort
    private int port;

    @Autowired
    private VisitRepository visitRepository;

    private static String authToken;
    private static UUID clientId;
    private static UUID staffId;
    private static UUID visitId;

    @BeforeAll
    static void setup() {
        System.setProperty("spring.datasource.url", postgres.getJdbcUrl());
        System.setProperty("spring.datasource.username", postgres.getUsername());
        System.setProperty("spring.datasource.password", postgres.getPassword());
    }

    @BeforeEach
    void setupRestAssured() {
        RestAssured.baseURI = "http://localhost";
        RestAssured.port = port;
        
        // Login and get token
        if (authToken == null) {
            authToken = authenticateUser();
        }
    }

    private String authenticateUser() {
        return given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "username": "implementor",
                    "password": "impl123",
                    "role": "implementor"
                }
                """)
            .when()
                .post("/api/auth/login")
            .then()
                .statusCode(200)
                .extract()
                .jsonPath()
                .getString("token");
    }

    @Test
    @Order(1)
    @DisplayName("Schedule a new visit")
    void testScheduleVisit() {
        // Prepare test data
        clientId = createTestClient();
        staffId = createTestStaff();
        
        LocalDate visitDate = LocalDate.now().plusDays(3);
        
        VisitFormDto visitForm = VisitFormDto.builder()
            .clientId(clientId)
            .staffId(staffId)
            .scheduledDate(visitDate)
            .startTime(LocalTime.of(9, 0))
            .endTime(LocalTime.of(13, 0))
            .visitType(VisitFormDto.VisitType.ROUTINE_CARE)
            .services(List.of(
                VisitFormDto.ServiceType.BATHING,
                VisitFormDto.ServiceType.MEDICATION_REMINDER,
                VisitFormDto.ServiceType.VITAL_MONITORING
            ))
            .specialInstructions("Client prefers morning visits. Diabetic - check blood sugar.")
            .build();
        
        visitId = given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(visitForm)
        .when()
            .post("/api/visits/schedule")
        .then()
            .statusCode(201)
            .body("visitCode", matchesPattern("^V\\d{6}$"))
            .body("clientId", equalTo(clientId.toString()))
            .body("staffId", equalTo(staffId.toString()))
            .body("status", equalTo("scheduled"))
            .body("scheduledDate", equalTo(visitDate.toString()))
            .body("services", hasSize(3))
            .extract()
            .jsonPath()
            .getUUID("id");
        
        // Verify in database
        assertTrue(visitRepository.existsById(visitId));
    }

    @Test
    @Order(2)
    @DisplayName("Check for scheduling conflicts")
    void testSchedulingConflict() {
        LocalDate visitDate = LocalDate.now().plusDays(3);
        
        VisitFormDto conflictingVisit = VisitFormDto.builder()
            .clientId(clientId)
            .staffId(staffId)
            .scheduledDate(visitDate)
            .startTime(LocalTime.of(10, 0)) // Overlaps with existing visit
            .endTime(LocalTime.of(14, 0))
            .visitType(VisitFormDto.VisitType.ROUTINE_CARE)
            .services(List.of(VisitFormDto.ServiceType.COMPANIONSHIP))
            .build();
        
        given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(conflictingVisit)
        .when()
            .post("/api/visits/schedule")
        .then()
            .statusCode(409)
            .body("error", equalTo("Conflict"))
            .body("message", containsString("Time slot conflicts"));
    }

    @Test
    @Order(3)
    @DisplayName("Care worker checks in for visit")
    void testCheckIn() {
        // Simulate check-in
        var checkInData = """
            {
                "actualCheckInTime": "09:05",
                "checkInLocation": {
                    "latitude": 8.5241,
                    "longitude": 76.9366,
                    "accuracy": 15.5,
                    "address": "Client residence, Thiruvananthapuram"
                }
            }
            """;
        
        given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(checkInData)
        .when()
            .post("/api/visits/{id}/checkin", visitId)
        .then()
            .statusCode(200)
            .body("status", equalTo("in_progress"))
            .body("actualCheckInTime", notNullValue())
            .body("checkInLocation.latitude", equalTo(8.5241F));
        
        // Verify status change
        Visit visit = visitRepository.findById(visitId).orElseThrow();
        assertEquals("in_progress", visit.getStatus());
    }

    @Test
    @Order(4)
    @DisplayName("Document visit activities")
    void testDocumentVisit() {
        var documentation = """
            {
                "servicesProvided": [
                    {
                        "serviceType": "BATHING",
                        "startTime": "09:10",
                        "endTime": "09:40",
                        "notes": "Client needed assistance with shower",
                        "completed": true
                    },
                    {
                        "serviceType": "MEDICATION_REMINDER",
                        "startTime": "09:45",
                        "endTime": "09:50",
                        "notes": "Morning medications taken",
                        "completed": true
                    },
                    {
                        "serviceType": "VITAL_MONITORING",
                        "startTime": "10:00",
                        "endTime": "10:15",
                        "completed": true
                    }
                ],
                "vitalsRecorded": {
                    "heartRate": 72,
                    "bloodPressure": "120/80",
                    "temperature": 36.5,
                    "respiratoryRate": 16,
                    "oxygenSaturation": 98,
                    "bloodSugar": 7.2,
                    "recordedAt": "10:10"
                },
                "medicationsAdministered": [
                    {
                        "name": "Metformin",
                        "dosage": "500mg",
                        "route": "Oral",
                        "administeredAt": "09:45"
                    }
                ],
                "observations": "Client in good spirits today. Appetite improved.",
                "clientMood": "CONTENT",
                "clientCooperation": "EXCELLENT"
            }
            """;
        
        given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(documentation)
        .when()
            .put("/api/visits/{id}/documentation", visitId)
        .then()
            .statusCode(200)
            .body("servicesProvided", hasSize(3))
            .body("vitalsRecorded.heartRate", equalTo(72))
            .body("clientMood", equalTo("CONTENT"));
    }

    @Test
    @Order(5)
    @DisplayName("Complete visit with checkout")
    void testCheckOut() {
        var checkOutData = """
            {
                "actualCheckOutTime": "13:10",
                "checkOutLocation": {
                    "latitude": 8.5241,
                    "longitude": 76.9366,
                    "accuracy": 12.0
                },
                "signatures": {
                    "clientSignature": "data:image/png;base64,iVBORw0KGgoAAAANSU...",
                    "clientSignedAt": "13:05",
                    "caregiverSignature": "data:image/png;base64,iVBORw0KGgoAAAANSU...",
                    "caregiverSignedAt": "13:08"
                }
            }
            """;
        
        given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(checkOutData)
        .when()
            .post("/api/visits/{id}/checkout", visitId)
        .then()
            .statusCode(200)
            .body("status", equalTo("completed"))
            .body("actualCheckOutTime", notNullValue())
            .body("billingStatus", equalTo("pending"));
        
        // Verify completion
        Visit visit = visitRepository.findById(visitId).orElseThrow();
        assertEquals("completed", visit.getStatus());
        assertNotNull(visit.getActualEndTime());
    }

    @Test
    @Order(6)
    @DisplayName("Generate visit report")
    void testGenerateVisitReport() {
        given()
            .header("Authorization", "Bearer " + authToken)
            .accept(ContentType.JSON)
        .when()
            .get("/api/visits/{id}/report", visitId)
        .then()
            .statusCode(200)
            .body("visitCode", notNullValue())
            .body("client.name", notNullValue())
            .body("staff.name", notNullValue())
            .body("services", hasSize(greaterThan(0)))
            .body("duration", notNullValue())
            .body("vitals", notNullValue())
            .body("observations", notNullValue());
    }

    @Test
    @Order(7)
    @DisplayName("List visits with filters")
    void testListVisitsWithFilters() {
        given()
            .header("Authorization", "Bearer " + authToken)
            .queryParam("clientId", clientId)
            .queryParam("status", "completed")
            .queryParam("date", LocalDate.now().plusDays(3))
            .queryParam("page", 0)
            .queryParam("size", 10)
        .when()
            .get("/api/visits")
        .then()
            .statusCode(200)
            .body("content", hasSize(greaterThanOrEqualTo(1)))
            .body("content[0].clientId", equalTo(clientId.toString()))
            .body("content[0].status", equalTo("completed"))
            .body("totalElements", greaterThanOrEqualTo(1));
    }

    @Test
    @Order(8)
    @DisplayName("Cancel scheduled visit")
    void testCancelVisit() {
        // Create a new visit to cancel
        UUID newVisitId = scheduleTestVisit();
        
        var cancellationData = """
            {
                "reason": "Client hospitalized",
                "notes": "Will reschedule after discharge"
            }
            """;
        
        given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(cancellationData)
        .when()
            .post("/api/visits/{id}/cancel", newVisitId)
        .then()
            .statusCode(200)
            .body("status", equalTo("cancelled"))
            .body("cancellationReason", equalTo("Client hospitalized"));
    }

    @Test
    @Order(9)
    @DisplayName("Validate visit form with invalid data")
    void testInvalidVisitForm() {
        VisitFormDto invalidForm = VisitFormDto.builder()
            .clientId(clientId)
            .staffId(staffId)
            .scheduledDate(LocalDate.now().minusDays(1)) // Past date
            .startTime(LocalTime.of(14, 0))
            .endTime(LocalTime.of(13, 0)) // End before start
            .visitType(VisitFormDto.VisitType.ROUTINE_CARE)
            .services(List.of()) // Empty services
            .build();
        
        given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(invalidForm)
        .when()
            .post("/api/visits/schedule")
        .then()
            .statusCode(400)
            .body("errors", hasSize(greaterThan(0)))
            .body("errors[0].field", notNullValue())
            .body("errors[0].message", notNullValue());
    }

    @Test
    @Order(10)
    @DisplayName("Allocate staff using intelligent allocation")
    void testIntelligentAllocation() {
        var allocationRequest = """
            {
                "clientId": "%s",
                "date": "%s",
                "startTime": "10:00",
                "endTime": "14:00",
                "serviceTypes": ["PHYSIOTHERAPY", "WOUND_CARE"],
                "urgencyLevel": "normal",
                "preferredStaffIds": []
            }
            """.formatted(clientId, LocalDate.now().plusDays(5));
        
        given()
            .header("Authorization", "Bearer " + authToken)
            .contentType(ContentType.JSON)
            .body(allocationRequest)
        .when()
            .post("/api/allocation/suggest")
        .then()
            .statusCode(200)
            .body("suggestions", hasSize(greaterThan(0)))
            .body("suggestions[0].staffId", notNullValue())
            .body("suggestions[0].score", greaterThan(0.0F))
            .body("suggestions[0].factors.skillMatch", notNullValue())
            .body("suggestions[0].factors.proximity", notNullValue())
            .body("suggestions[0].factors.availability", notNullValue());
    }

    // Helper methods
    private UUID createTestClient() {
        // Create and return test client
        return UUID.randomUUID(); // Simplified for example
    }

    private UUID createTestStaff() {
        // Create and return test staff member
        return UUID.randomUUID(); // Simplified for example
    }

    private UUID scheduleTestVisit() {
        // Schedule a visit and return its ID
        return UUID.randomUUID(); // Simplified for example
    }
}