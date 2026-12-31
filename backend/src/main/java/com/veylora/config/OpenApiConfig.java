package com.veylora.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI veyloraOpenAPI() {
        final String schemeName = "bearerAuth";
        return new OpenAPI()
                .info(new Info()
                        .title("VEYLORA Digital Credit Card Platform API")
                        .description("RESTful backend API for VEYLORA (Team NOVAS) — featuring JWT authentication, "
                                + "configurable eligibility & approval tiers (Platinum $40k/500, Gold $20k/300, Visa $10k/150), "
                                + "demo virtual card management, simulated transactions, rewards, notifications, and admin oversight.")
                        .version("v1.0.0")
                        .contact(new Contact().name("Team NOVAS — VEYLORA")))
                .addSecurityItem(new SecurityRequirement().addList(schemeName))
                .components(new Components()
                        .addSecuritySchemes(schemeName, new SecurityScheme()
                                .name(schemeName)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Provide a valid JWT access token from /api/v1/auth/login")));
    }
}
