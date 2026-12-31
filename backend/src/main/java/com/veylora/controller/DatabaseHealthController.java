package com.veylora.controller;

import com.veylora.dto.health.DatabaseHealthResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.time.Instant;

@Slf4j
@RestController
@RequestMapping("/api/v1/health")
@RequiredArgsConstructor
@Tag(name = "Health", description = "Database and service connectivity health checks")
public class DatabaseHealthController {

    private static final int VALIDATION_TIMEOUT_SECONDS = 2;

    private final DataSource dataSource;

    @GetMapping("/database")
    @Operation(summary = "Check database connection status, database name, and database server status")
    public ResponseEntity<DatabaseHealthResponse> checkDatabaseHealth() {
        long startNanos = System.nanoTime();
        String databaseName = "unknown";
        String databaseProduct = "unknown";
        String databaseVersion = "unknown";

        try (Connection connection = dataSource.getConnection()) {
            boolean valid = connection.isValid(VALIDATION_TIMEOUT_SECONDS);
            DatabaseMetaData metaData = connection.getMetaData();
            databaseProduct = safeValue(metaData.getDatabaseProductName(), "unknown");
            databaseVersion = safeValue(metaData.getDatabaseProductVersion(), "unknown");
            databaseName = safeValue(connection.getCatalog(), "unknown");

            boolean queryOk = false;
            try (PreparedStatement stmt = connection.prepareStatement("SELECT 1");
                 ResultSet rs = stmt.executeQuery()) {
                queryOk = rs.next() && rs.getInt(1) == 1;
            }

            long elapsedMs = (System.nanoTime() - startNanos) / 1_000_000L;

            if (valid && queryOk) {
                return ResponseEntity.ok(DatabaseHealthResponse.builder()
                        .status("UP")
                        .databaseConnection("CONNECTED")
                        .databaseName(databaseName)
                        .databaseServerStatus("RUNNING")
                        .databaseProduct(databaseProduct)
                        .databaseVersion(databaseVersion)
                        .responseTimeMs(elapsedMs)
                        .timestamp(Instant.now())
                        .build());
            }

            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(DatabaseHealthResponse.builder()
                            .status("DOWN")
                            .databaseConnection("DISCONNECTED")
                            .databaseName(databaseName)
                            .databaseServerStatus("UNAVAILABLE")
                            .databaseProduct(databaseProduct)
                            .databaseVersion(databaseVersion)
                            .responseTimeMs(elapsedMs)
                            .timestamp(Instant.now())
                            .build());
        } catch (Exception ex) {
            long elapsedMs = (System.nanoTime() - startNanos) / 1_000_000L;
            // Log server-side only; never expose credentials, JDBC URLs, or stack traces in HTTP responses.
            log.error("Database health check failed: {}", ex.getMessage());
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body(DatabaseHealthResponse.builder()
                            .status("DOWN")
                            .databaseConnection("DISCONNECTED")
                            .databaseName(databaseName)
                            .databaseServerStatus("UNAVAILABLE")
                            .databaseProduct(databaseProduct)
                            .databaseVersion(databaseVersion)
                            .responseTimeMs(elapsedMs)
                            .timestamp(Instant.now())
                            .build());
        }
    }

    private String safeValue(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value;
    }
}
