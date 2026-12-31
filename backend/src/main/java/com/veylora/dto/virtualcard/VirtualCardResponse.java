package com.veylora.dto.virtualcard;

import com.veylora.enums.ApprovalTierName;
import com.veylora.enums.VirtualCardStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VirtualCardResponse {
    private Long id;
    private String cardUid;
    private Long userId;
    private Long applicationId;
    private String applicationReference;
    private String cardHolderName;
    private ApprovalTierName cardTier;
    private String maskedCardNumber;
    private String last4;
    private String expiryDate;
    private BigDecimal creditLimit;
    private BigDecimal availableLimit;
    private BigDecimal usedLimit;
    private VirtualCardStatus status;
    private boolean pinSetupComplete;
    private boolean demoCard;
    private Instant activatedAt;
    private Instant createdAt;
    private String source;
}
