package com.veylora.enums;

public enum IdentityDocumentType {
    PASSPORT,
    NATIONAL_ID,
    DRIVERS_LICENSE,
    TAX_ID;

    public static IdentityDocumentType fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Identity document type is required");
        }
        return IdentityDocumentType.valueOf(value.trim().toUpperCase().replace('-', '_').replace(' ', '_'));
    }
}
