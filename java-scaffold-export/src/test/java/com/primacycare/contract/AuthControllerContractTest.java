package com.primacycare.contract;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import org.junit.jupiter.api.*;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import static io.restassured.RestAssured.*;
import static org.hamcrest.Matchers.*;

/**
 * REST Assured Contract Tests for Authentication Controller
 * Verifies API contract compliance with OpenAPI specification
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Testcontainers
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
public class AuthControllerContractTest {

    @Container
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine")
            .withDatabaseName("testdb")
            .withUsername("test")
            .withPassword("test");

    @LocalServerPort
    private int port;

    private static String accessToken;
    private static String refreshToken;

    @BeforeAll
    static void setupDatabase() {
        System.setProperty("spring.datasource.url", postgres.getJdbcUrl());
        System.setProperty("spring.datasource.username", postgres.getUsername());
        System.setProperty("spring.datasource.password", postgres.getPassword());
    }

    @BeforeEach
    void setup() {
        RestAssured.baseURI = "http://localhost";
        RestAssured.port = port;
    }

    @Test
    @Order(1)
    @DisplayName("POST /api/auth/login - Successful login with valid credentials")
    void testLoginSuccess() {
        Response response = given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "username": "admin",
                    "password": "admin123",
                    "role": "general_manager"
                }
                """)
        .when()
            .post("/api/auth/login")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            // Verify response schema
            .body("success", equalTo(true))
            .body("user", notNullValue())
            .body("user.id", matchesPattern("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$"))
            .body("user.username", equalTo("admin"))
            .body("user.role", equalTo("general_manager"))
            .body("user.status", equalTo("active"))
            .body("token", notNullValue())
            .body("refreshToken", notNullValue())
            .body("expiresIn", greaterThan(0))
            .body("message", equalTo("Login successful"))
            // Verify headers
            .header("X-RateLimit-Limit", notNullValue())
            .header("X-RateLimit-Remaining", notNullValue())
            .extract().response();

        // Store tokens for subsequent tests
        accessToken = response.jsonPath().getString("token");
        refreshToken = response.jsonPath().getString("refreshToken");
    }

    @Test
    @Order(2)
    @DisplayName("POST /api/auth/login - Failed login with invalid credentials")
    void testLoginFailure() {
        given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "username": "admin",
                    "password": "wrongpassword",
                    "role": "general_manager"
                }
                """)
        .when()
            .post("/api/auth/login")
        .then()
            .statusCode(401)
            .contentType(ContentType.JSON)
            .body("error", equalTo("Unauthorized"))
            .body("message", containsString("Invalid credentials"))
            .body("timestamp", notNullValue())
            .body("path", equalTo("/api/auth/login"));
    }

    @Test
    @Order(3)
    @DisplayName("POST /api/auth/login - Validation error with missing required fields")
    void testLoginValidationError() {
        given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "username": "ad",
                    "password": "123"
                }
                """)
        .when()
            .post("/api/auth/login")
        .then()
            .statusCode(400)
            .contentType(ContentType.JSON)
            .body("error", equalTo("Bad Request"))
            .body("message", containsString("Validation failed"))
            .body("errors", hasSize(greaterThan(0)))
            .body("errors[0].field", notNullValue())
            .body("errors[0].message", notNullValue());
    }

    @Test
    @Order(4)
    @DisplayName("GET /api/auth/user - Get current user with valid token")
    void testGetCurrentUser() {
        given()
            .header("Authorization", "Bearer " + accessToken)
        .when()
            .get("/api/auth/user")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("id", notNullValue())
            .body("username", equalTo("admin"))
            .body("role", equalTo("general_manager"))
            .body("email", notNullValue())
            .body("district", notNullValue())
            .body("language", equalTo("en"))
            .body("status", equalTo("active"));
    }

    @Test
    @Order(5)
    @DisplayName("GET /api/auth/user - Unauthorized without token")
    void testGetCurrentUserUnauthorized() {
        given()
        .when()
            .get("/api/auth/user")
        .then()
            .statusCode(401)
            .contentType(ContentType.JSON)
            .body("error", equalTo("Unauthorized"))
            .body("message", containsString("Authentication required"));
    }

    @Test
    @Order(6)
    @DisplayName("POST /api/auth/refresh - Refresh token successfully")
    void testRefreshToken() {
        Response response = given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "refreshToken": "%s"
                }
                """.formatted(refreshToken))
        .when()
            .post("/api/auth/refresh")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("accessToken", notNullValue())
            .body("refreshToken", notNullValue())
            .body("expiresIn", greaterThan(0))
            .extract().response();

        // Update access token
        accessToken = response.jsonPath().getString("accessToken");
    }

    @Test
    @Order(7)
    @DisplayName("POST /api/auth/change-password - Change password successfully")
    void testChangePassword() {
        given()
            .header("Authorization", "Bearer " + accessToken)
            .contentType(ContentType.JSON)
            .body("""
                {
                    "currentPassword": "admin123",
                    "newPassword": "NewPassword123!"
                }
                """)
        .when()
            .post("/api/auth/change-password")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("message", equalTo("Password changed successfully"));
    }

    @Test
    @Order(8)
    @DisplayName("POST /api/auth/password-reset - Request password reset")
    void testPasswordResetRequest() {
        given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "email": "admin@primacykeralahealthcare.in"
                }
                """)
        .when()
            .post("/api/auth/password-reset")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("message", containsString("Password reset instructions sent"));
    }

    @Test
    @Order(9)
    @DisplayName("GET /api/auth/audit-logs - Get audit logs (admin only)")
    void testGetAuditLogs() {
        given()
            .header("Authorization", "Bearer " + accessToken)
            .queryParam("page", 0)
            .queryParam("size", 20)
        .when()
            .get("/api/auth/audit-logs")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("content", notNullValue())
            .body("totalElements", greaterThanOrEqualTo(0))
            .body("totalPages", greaterThanOrEqualTo(0))
            .body("page", equalTo(0))
            .body("size", equalTo(20));
    }

    @Test
    @Order(10)
    @DisplayName("POST /api/auth/logout - Logout successfully")
    void testLogout() {
        given()
            .header("Authorization", "Bearer " + accessToken)
        .when()
            .post("/api/auth/logout")
        .then()
            .statusCode(200)
            .contentType(ContentType.JSON)
            .body("message", equalTo("Logged out successfully"));
    }

    @Test
    @Order(11)
    @DisplayName("GET /api/auth/check - Check auth status after logout")
    void testCheckAuthAfterLogout() {
        given()
            .header("Authorization", "Bearer " + accessToken)
        .when()
            .get("/api/auth/check")
        .then()
            .statusCode(401)
            .contentType(ContentType.JSON)
            .body("error", equalTo("Unauthorized"));
    }

    @Test
    @DisplayName("POST /api/auth/login - Test all user roles")
    @ParameterizedTest
    @ValueSource(strings = {
        "general_manager", "administrator", "implementor", 
        "care_team_member", "client", "family_member", "hr", "finance"
    })
    void testLoginWithDifferentRoles(String role) {
        given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "username": "%s",
                    "password": "%s123",
                    "role": "%s"
                }
                """.formatted(
                    role.equals("general_manager") ? "admin" : role.split("_")[0],
                    role.split("_")[0],
                    role
                ))
        .when()
            .post("/api/auth/login")
        .then()
            .statusCode(anyOf(equalTo(200), equalTo(401)))
            .contentType(ContentType.JSON);
    }

    @Test
    @DisplayName("Verify rate limiting on login endpoint")
    void testRateLimiting() {
        // Make multiple rapid requests
        for (int i = 0; i < 10; i++) {
            given()
                .contentType(ContentType.JSON)
                .body("""
                    {
                        "username": "test",
                        "password": "test",
                        "role": "administrator"
                    }
                    """)
            .when()
                .post("/api/auth/login");
        }

        // The 11th request should be rate limited
        given()
            .contentType(ContentType.JSON)
            .body("""
                {
                    "username": "test",
                    "password": "test",
                    "role": "administrator"
                }
                """)
        .when()
            .post("/api/auth/login")
        .then()
            .statusCode(429)
            .body("error", equalTo("Too Many Requests"))
            .header("X-RateLimit-Retry-After", notNullValue());
    }
}