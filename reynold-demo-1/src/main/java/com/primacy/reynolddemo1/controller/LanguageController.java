package com.primacy.reynolddemo1.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.MessageSource;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.LocaleResolver;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * REST controller for language and internationalization operations.
 * Handles language switching and provides localized messages.
 *
 * @author Primacy In-Home Care
 * @since 1.0.0
 */
@RestController
@RequestMapping("/api/language")
@Slf4j
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:8080"})
public class LanguageController {

    private final MessageSource messageSource;
    private final LocaleResolver localeResolver;

    public LanguageController(final MessageSource messageSource, final LocaleResolver localeResolver) {
        this.messageSource = messageSource;
        this.localeResolver = localeResolver;
    }

    /**
     * Get available languages.
     *
     * @return map of available languages
     */
    @GetMapping("/available")
    public ResponseEntity<Map<String, Object>> getAvailableLanguages() {
        Map<String, Object> languages = new HashMap<>();

        Map<String, String> languageList = new HashMap<>();
        languageList.put("en", "English");
        languageList.put("hi", "हिन्दी (Hindi)");
        languageList.put("ml", "മലയാളം (Malayalam)");

        languages.put("languages", languageList);
        languages.put("default", "en");

        return ResponseEntity.ok(languages);
    }

    /**
     * Get current language setting.
     *
     * @param request HTTP request
     * @return current locale information
     */
    @GetMapping("/current")
    public ResponseEntity<Map<String, Object>> getCurrentLanguage(final HttpServletRequest request) {
        Locale currentLocale = localeResolver.resolveLocale(request);

        Map<String, Object> response = new HashMap<>();
        response.put("language", currentLocale.getLanguage());
        response.put("country", currentLocale.getCountry());
        response.put("displayName", currentLocale.getDisplayName());
        response.put("locale", currentLocale.toString());

        return ResponseEntity.ok(response);
    }

    /**
     * Change language setting.
     *
     * @param language language code (en, hi, ml)
     * @param request HTTP request
     * @param response HTTP response
     * @return success response
     */
    @PostMapping("/change")
    public ResponseEntity<Map<String, Object>> changeLanguage(
            @RequestParam final String language,
            final HttpServletRequest request,
            final HttpServletResponse response) {
        
        try {
            Locale newLocale;
            switch (language.toLowerCase()) {
                case "hi":
                    newLocale = new Locale("hi", "IN");
                    break;
                case "ml":
                    newLocale = new Locale("ml", "IN");
                    break;
                case "en":
                default:
                    newLocale = Locale.ENGLISH;
                    break;
            }
            
            localeResolver.setLocale(request, response, newLocale);

            log.info("Language changed to: {} for session: {}",
                    newLocale.getLanguage(), request.getSession().getId());

            Map<String, Object> responseMap = new HashMap<>();
            responseMap.put("success", true);
            responseMap.put("language", newLocale.getLanguage());
            responseMap.put("message", messageSource.getMessage("message.success", null, newLocale));

            return ResponseEntity.ok(responseMap);
            
        } catch (final Exception e) {
            log.error("Error changing language to: {}", language, e);

            Map<String, Object> errorResponse = new HashMap<>();
            errorResponse.put("success", false);
            errorResponse.put("message", "Failed to change language");

            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    /**
     * Get localized messages for a specific key or set of keys.
     * 
     * @param keys comma-separated message keys
     * @param request HTTP request
     * @return localized messages
     */
    @GetMapping("/messages")
    public ResponseEntity<Map<String, String>> getLocalizedMessages(
            @RequestParam String keys,
            HttpServletRequest request) {
        
        Locale currentLocale = localeResolver.resolveLocale(request);
        Map<String, String> messages = new HashMap<>();
        
        String[] keyArray = keys.split(",");
        for (String key : keyArray) {
            try {
                String message = messageSource.getMessage(key.trim(), null, currentLocale);
                messages.put(key.trim(), message);
            } catch (Exception e) {
                log.warn("Message key not found: {} for locale: {}", key.trim(), currentLocale);
                messages.put(key.trim(), key.trim()); // Return key as fallback
            }
        }
        
        return ResponseEntity.ok(messages);
    }

    /**
     * Get all dashboard messages for current locale.
     * 
     * @param request HTTP request
     * @return all dashboard-related messages
     */
    @GetMapping("/dashboard-messages")
    public ResponseEntity<Map<String, String>> getDashboardMessages(HttpServletRequest request) {
        Locale currentLocale = localeResolver.resolveLocale(request);
        Map<String, String> messages = new HashMap<>();
        
        // Define common dashboard message keys
        String[] dashboardKeys = {
            "app.name", "app.subtitle", "dashboard.title", "dashboard.welcome",
            "nav.dashboard", "nav.users", "nav.performance", "nav.resources", "nav.alerts", "nav.health",
            "metrics.total.users", "metrics.total.clients", "metrics.active.referrals", "metrics.critical.alerts",
            "features.title", "features.user.management", "features.analytics", "features.monitoring",
            "users.title", "users.name", "users.email", "users.role", "users.status",
            "performance.title", "resources.title", "alerts.title", "health.title",
            "btn.view", "btn.refresh", "message.loading", "message.no.data"
        };
        
        for (String key : dashboardKeys) {
            try {
                String message = messageSource.getMessage(key, null, currentLocale);
                messages.put(key, message);
            } catch (Exception e) {
                // Skip missing keys
                log.debug("Dashboard message key not found: {} for locale: {}", key, currentLocale);
            }
        }
        
        return ResponseEntity.ok(messages);
    }

    /**
     * Health check for language service.
     * 
     * @return service health status
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "Language Service");
        health.put("supportedLanguages", "en,hi,ml");
        health.put("timestamp", java.time.LocalDateTime.now().toString());
        
        return ResponseEntity.ok(health);
    }
}