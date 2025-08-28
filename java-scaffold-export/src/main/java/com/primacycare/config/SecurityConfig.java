package com.primacycare.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtDecoders;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.oauth2.server.resource.authentication.JwtGrantedAuthoritiesConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.beans.factory.annotation.Value;
import lombok.RequiredArgsConstructor;

import java.util.Arrays;
import java.util.List;

/**
 * Spring Security Configuration - Keycloak OIDC Integration
 * Implements exact RBAC rules from Node.js application
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

    @Value("${application.security.cors.allowed-origins}")
    private String[] allowedOrigins;
    
    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUri;

    private final AuditLoggingFilter auditLoggingFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // CORS Configuration
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            
            // CSRF disabled for API
            .csrf(csrf -> csrf.disable())
            
            // Session management
            .sessionManagement(session -> 
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
            )
            
            // Authorization rules matching Express routes
            .authorizeHttpRequests(authz -> authz
                // Public endpoints
                .requestMatchers(
                    "/api/auth/login",
                    "/api/auth/refresh",
                    "/api/auth/password-reset",
                    "/api/auth/password-reset/confirm",
                    "/api/health",
                    "/actuator/health/**",
                    "/v3/api-docs/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html"
                ).permitAll()
                
                // Super Admin only
                .requestMatchers(
                    "/api/auth/initialize",
                    "/api/auth/impersonate",
                    "/api/admin/system/**"
                ).hasRole("SUPER_ADMIN")
                
                // General Manager & above
                .requestMatchers(
                    "/api/analytics/**",
                    "/api/reports/executive/**",
                    "/api/staff/performance/**"
                ).hasAnyRole("SUPER_ADMIN", "GENERAL_MANAGER")
                
                // Administrator & above
                .requestMatchers(
                    "/api/users/**",
                    "/api/staff/**",
                    "/api/clients/*/care-plans/approve",
                    "/api/invoices/*/approve"
                ).hasAnyRole("SUPER_ADMIN", "GENERAL_MANAGER", "ADMINISTRATOR")
                
                // Implementor & above
                .requestMatchers(
                    "/api/clients/**",
                    "/api/referrals/**",
                    "/api/care-plans/**",
                    "/api/visits/**",
                    "/api/shifts/**"
                ).hasAnyRole("SUPER_ADMIN", "GENERAL_MANAGER", "ADMINISTRATOR", "IMPLEMENTOR")
                
                // Care Team Members
                .requestMatchers(
                    "/api/visits/my/**",
                    "/api/shifts/my/**",
                    "/api/clients/*/notes",
                    "/api/visits/*/documentation"
                ).hasAnyRole("SUPER_ADMIN", "GENERAL_MANAGER", "ADMINISTRATOR", 
                            "IMPLEMENTOR", "CARE_TEAM_MEMBER")
                
                // HR specific
                .requestMatchers(
                    "/api/hr/**",
                    "/api/staff/recruitment/**",
                    "/api/leave/**",
                    "/api/training/**"
                ).hasRole("HR")
                
                // Finance specific
                .requestMatchers(
                    "/api/finance/**",
                    "/api/invoices/**",
                    "/api/payments/**",
                    "/api/payroll/**"
                ).hasRole("FINANCE")
                
                // Client specific
                .requestMatchers(
                    "/api/my/profile",
                    "/api/my/care-plan",
                    "/api/my/visits",
                    "/api/my/invoices"
                ).hasRole("CLIENT")
                
                // Family Member specific
                .requestMatchers(
                    "/api/family/client/**",
                    "/api/family/visits/**",
                    "/api/family/notifications/**"
                ).hasRole("FAMILY_MEMBER")
                
                // All authenticated users
                .requestMatchers("/api/**").authenticated()
                
                // Everything else denied
                .anyRequest().denyAll()
            )
            
            // OAuth2 Resource Server with JWT
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt
                    .decoder(jwtDecoder())
                    .jwtAuthenticationConverter(jwtAuthenticationConverter())
                )
            )
            
            // Add audit logging filter
            .addFilterAfter(auditLoggingFilter, UsernamePasswordAuthenticationFilter.class)
            
            // Exception handling
            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint(new CustomAuthenticationEntryPoint())
                .accessDeniedHandler(new CustomAccessDeniedHandler())
            );

        return http.build();
    }

    @Bean
    public JwtDecoder jwtDecoder() {
        return JwtDecoders.fromIssuerLocation(issuerUri);
    }

    @Bean
    public JwtAuthenticationConverter jwtAuthenticationConverter() {
        JwtGrantedAuthoritiesConverter authoritiesConverter = new JwtGrantedAuthoritiesConverter();
        authoritiesConverter.setAuthorityPrefix("ROLE_");
        authoritiesConverter.setAuthoritiesClaimName("roles");

        JwtAuthenticationConverter converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(authoritiesConverter);
        return converter;
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList(allowedOrigins));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setExposedHeaders(Arrays.asList("X-Total-Count"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}