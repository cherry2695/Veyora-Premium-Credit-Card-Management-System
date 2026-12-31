package com.veylora.util;

public final class MaskingUtil {

    private MaskingUtil() {
    }

    public static String maskDocumentNumber(String documentNumber) {
        if (documentNumber == null || documentNumber.isBlank()) {
            return "••••";
        }
        String trimmed = documentNumber.trim();
        if (trimmed.length() <= 4) {
            return "••••";
        }
        int maskedLen = Math.max(4, trimmed.length() - 4);
        return "•".repeat(maskedLen) + trimmed.substring(trimmed.length() - 4);
    }

    public static String maskCardLast4(String last4) {
        if (last4 == null || last4.length() < 4) {
            return "•••• •••• •••• ••••";
        }
        return "•••• •••• •••• " + last4.substring(last4.length() - 4);
    }
}
