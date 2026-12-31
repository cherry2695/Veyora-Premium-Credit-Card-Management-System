package com.veylora.service;

import com.veylora.dto.virtualcard.VirtualCardResponse;
import com.veylora.entity.CreditApplication;
import com.veylora.entity.VirtualCard;
import com.veylora.enums.ApprovalTierName;
import com.veylora.enums.NotificationType;
import com.veylora.enums.VirtualCardStatus;
import com.veylora.exception.BadRequestException;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.VirtualCardRepository;
import com.veylora.util.HashUtil;
import com.veylora.util.MaskingUtil;
import com.veylora.util.ReferenceGenerator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.Year;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class VirtualCardService {

    private final VirtualCardRepository virtualCardRepository;
    private final NotificationService notificationService;
    private final PasswordEncoder passwordEncoder;
    private final EntityMapper mapper;

    /**
     * Provisions a demonstration virtual credit card for an approved application.
     * Security guarantees:
     * - Full card number is NEVER persisted in plaintext (only SHA-256 token + masked display + last4).
     * - CVV and temporary PIN are BCrypt hashed (never stored in plaintext).
     */
    @Transactional
    public VirtualCard createForApprovedApplication(CreditApplication application, ApprovalTierName tier, BigDecimal creditLimit) {
        Optional<VirtualCard> existing = virtualCardRepository.findByApplicationId(application.getId());
        if (existing.isPresent()) {
            return existing.get();
        }

        String rawDigits = ReferenceGenerator.generateDemoCardDigits(tier);
        String last4 = rawDigits.substring(rawDigits.length() - 4);
        String masked = MaskingUtil.maskCardLast4(last4);
        String cardToken = HashUtil.sha256(rawDigits);
        String cvvHash = passwordEncoder.encode(ReferenceGenerator.generateDemoCvv());
        String tempPinHash = passwordEncoder.encode(ReferenceGenerator.generateDemoTempPin());
        String expiry = String.format("12/%02d", (Year.now().getValue() + 4) % 100);

        VirtualCard card = VirtualCard.builder()
                .cardUid(ReferenceGenerator.cardUid(tier, last4))
                .user(application.getUser())
                .application(application)
                .cardNumberMasked(masked)
                .cardLast4(last4)
                .cardToken(cardToken)
                .cvvHash(cvvHash)
                .tempPinHash(tempPinHash)
                .pinSetupComplete(false)
                .cardHolderName(application.getApplicantName())
                .cardTier(tier)
                .creditLimit(creditLimit)
                .availableLimit(creditLimit)
                .expiryDate(expiry)
                .cardStatus(VirtualCardStatus.INACTIVE)
                .demoCard(true)
                .build();

        VirtualCard saved = virtualCardRepository.save(card);
        log.info("Issued demonstration virtual card uid={} tier={} for application={}",
                saved.getCardUid(), tier, application.getReferenceNumber());
        return saved;
    }

    @Transactional(readOnly = true)
    public List<VirtualCardResponse> getUserCards(Long userId) {
        return virtualCardRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(mapper::toVirtualCardResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public VirtualCardResponse getUserCardById(Long userId, Long cardId) {
        VirtualCard card = findOwnedCard(userId, cardId);
        return mapper.toVirtualCardResponse(card);
    }

    @Transactional(readOnly = true)
    public Optional<VirtualCardResponse> getUserCardByReference(Long userId, String reference) {
        return virtualCardRepository.findByApplicationReferenceNumberAndUserId(reference, userId)
                .map(mapper::toVirtualCardResponse);
    }

    @Transactional(readOnly = true)
    public Optional<VirtualCardResponse> getLatestCardForUser(Long userId) {
        return virtualCardRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                .map(mapper::toVirtualCardResponse);
    }

    @Transactional
    public VirtualCardResponse activateCard(Long userId, Long cardId) {
        VirtualCard card = findOwnedCard(userId, cardId);
        if (card.getCardStatus() == VirtualCardStatus.EXPIRED) {
            throw new BadRequestException("Expired cards cannot be activated.");
        }
        if (card.getCardStatus() == VirtualCardStatus.BLOCKED) {
            throw new BadRequestException("Blocked cards must be unblocked first.");
        }
        card.setCardStatus(VirtualCardStatus.ACTIVE);
        if (card.getActivatedAt() == null) {
            card.setActivatedAt(Instant.now());
        }
        VirtualCard saved = virtualCardRepository.save(card);
        notificationService.create(
                card.getUser(),
                "Virtual Card Activated",
                "Your demonstration VEYLORA " + card.getCardTier() + " card (" + card.getCardNumberMasked() + ") is now ACTIVE.",
                NotificationType.CARD_ACTIVATED
        );
        return mapper.toVirtualCardResponse(saved);
    }

    @Transactional
    public VirtualCardResponse blockCard(Long userId, Long cardId) {
        VirtualCard card = findOwnedCard(userId, cardId);
        if (card.getCardStatus() == VirtualCardStatus.EXPIRED) {
            throw new BadRequestException("Expired cards cannot be blocked.");
        }
        card.setCardStatus(VirtualCardStatus.BLOCKED);
        VirtualCard saved = virtualCardRepository.save(card);
        notificationService.create(
                card.getUser(),
                "Virtual Card Blocked",
                "Your demonstration VEYLORA " + card.getCardTier() + " card (" + card.getCardNumberMasked() + ") has been blocked.",
                NotificationType.CARD_STATUS_CHANGED
        );
        return mapper.toVirtualCardResponse(saved);
    }

    @Transactional
    public VirtualCardResponse unblockCard(Long userId, Long cardId) {
        VirtualCard card = findOwnedCard(userId, cardId);
        if (card.getCardStatus() != VirtualCardStatus.BLOCKED) {
            throw new BadRequestException("Only blocked cards can be unblocked.");
        }
        card.setCardStatus(VirtualCardStatus.ACTIVE);
        VirtualCard saved = virtualCardRepository.save(card);
        notificationService.create(
                card.getUser(),
                "Virtual Card Unblocked",
                "Your demonstration VEYLORA " + card.getCardTier() + " card (" + card.getCardNumberMasked() + ") is active again.",
                NotificationType.CARD_STATUS_CHANGED
        );
        return mapper.toVirtualCardResponse(saved);
    }

    @Transactional
    public VirtualCard verifyAndSetPin(String cardNumberDigits, String tempPin, String docId, String newPin) {
        String token = HashUtil.sha256(cardNumberDigits);
        VirtualCard card = virtualCardRepository.findByCardToken(token)
                .orElseThrow(() -> new BadRequestException("INVALID_CARD", "Card number could not be verified."));

        String docHash = HashUtil.sha256(docId);
        if (!docHash.equals(card.getApplication().getDocumentNumberHash())) {
            throw new BadRequestException("INVALID_DOCUMENT", "Identity document ID does not match the application record.");
        }
        if (card.getTempPinHash() == null || !passwordEncoder.matches(tempPin, card.getTempPinHash())) {
            throw new BadRequestException("INVALID_TEMP_PIN", "Temporary first-time PIN is incorrect.");
        }
        if (newPin.equals(tempPin)) {
            throw new BadRequestException("WEAK_PIN", "New PIN must be different from your temporary PIN.");
        }
        if (newPin.matches("^(\\d)\\1{3}$")) {
            throw new BadRequestException("WEAK_PIN", "Avoid repeating the same digit four times.");
        }

        card.setPinHash(passwordEncoder.encode(newPin));
        card.setTempPinHash(null);
        card.setPinSetupComplete(true);
        card.setCardStatus(VirtualCardStatus.ACTIVE);
        if (card.getActivatedAt() == null) {
            card.setActivatedAt(Instant.now());
        }
        VirtualCard saved = virtualCardRepository.save(card);
        notificationService.create(
                card.getUser(),
                "PIN Configured & Card Activated",
                "Your personal PIN is set and your demonstration " + card.getCardTier() + " card is now active.",
                NotificationType.CARD_ACTIVATED
        );
        return saved;
    }

    private VirtualCard findOwnedCard(Long userId, Long cardId) {
        return virtualCardRepository.findByIdAndUserId(cardId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Virtual card not found."));
    }
}
