package com.veylora.enums;

public enum EmploymentType {
    SALARIED,
    SELF_EMPLOYED,
    BUSINESS_OWNER,
    CONTRACTOR,
    STUDENT,
    OTHER;

    public static EmploymentType fromString(String value) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException("Employment type is required");
        }
        return EmploymentType.valueOf(value.trim().toUpperCase().replace('-', '_').replace(' ', '_'));
    }
}
