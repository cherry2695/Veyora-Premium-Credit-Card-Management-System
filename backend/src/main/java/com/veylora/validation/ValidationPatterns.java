package com.veylora.validation;

import java.util.regex.Pattern;

public final class ValidationPatterns {

    public static final String PHONE_REGEX = "^\\+?[\\d\\s\\-().]{7,20}$";
    public static final String PASSWORD_REGEX = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#^()_+\\-={}\\[\\]:;\"'<>,.?/~`]).{8,100}$";
    public static final String PIN_4_REGEX = "^\\d{4}$";
    public static final String TEMP_PIN_REGEX = "^\\d{4,6}$";
    public static final String DOC_ID_REGEX = "^[A-Za-z0-9\\-/\\s]{5,32}$";

    private static final Pattern PASSWORD_PATTERN = Pattern.compile(PASSWORD_REGEX);

    private ValidationPatterns() {
    }

    public static boolean isStrongPassword(String password) {
        return password != null && PASSWORD_PATTERN.matcher(password).matches();
    }
}
