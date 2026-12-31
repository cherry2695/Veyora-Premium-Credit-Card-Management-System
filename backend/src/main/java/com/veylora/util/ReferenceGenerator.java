package com.veylora.util;

import com.veylora.enums.ApprovalTierName;

import java.security.SecureRandom;
import java.time.Year;

public final class ReferenceGenerator {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private ReferenceGenerator() {
    }

    public static String applicationReference(long sequenceNumber) {
        int year = Year.now().getValue();
        return String.format("VEYLORA-APP-%d-%04d", year, sequenceNumber);
    }

    public static String transactionReference() {
        int year = Year.now().getValue();
        int randomPart = 100000 + SECURE_RANDOM.nextInt(900000);
        return String.format("VEY-TXN-%d-%d", year, randomPart);
    }

    public static String cardUid(ApprovalTierName tier, String last4) {
        return String.format("CARD-%s-%s-%04d", tier.name(), last4, SECURE_RANDOM.nextInt(10000));
    }

    public static String generateDemoCardDigits(ApprovalTierName tier) {
        String prefix = switch (tier) {
            case PLATINUM -> "4532";
            case GOLD -> "4916";
            case VISA -> "4024";
        };
        StringBuilder sb = new StringBuilder(prefix);
        for (int i = 0; i < 12; i++) {
            sb.append(SECURE_RANDOM.nextInt(10));
        }
        return sb.toString();
    }

    public static String generateDemoCvv() {
        return String.format("%03d", SECURE_RANDOM.nextInt(1000));
    }

    public static String generateDemoTempPin() {
        return String.format("%06d", 100000 + SECURE_RANDOM.nextInt(900000));
    }
}
