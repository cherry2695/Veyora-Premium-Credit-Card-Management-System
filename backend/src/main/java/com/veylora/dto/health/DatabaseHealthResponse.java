package com.veylora.dto.health;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DatabaseHealthResponse {

    private String status;
    private String databaseConnection;
    private String databaseName;
    private String databaseServerStatus;
    private String databaseProduct;
    private String databaseVersion;
    private Long responseTimeMs;
    private Instant timestamp;
}
