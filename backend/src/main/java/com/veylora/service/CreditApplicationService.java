package com.veylora.service;

import com.veylora.dto.application.ApplicationDtos.*;
import com.veylora.dto.common.PagedResponse;
import com.veylora.entity.CreditApplication;
import com.veylora.entity.EligibilityAssessment;
import com.veylora.entity.User;
import com.veylora.enums.*;
import com.veylora.exception.BadRequestException;
import com.veylora.exception.ConflictException;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.CreditApplicationRepository;
import com.veylora.util.HashUtil;
import com.veylora.util.MaskingUtil;
import com.veylora.util.ReferenceGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.Period;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CreditApplicationService {

    private static final Set<ApplicationStatus> ACTIVE_PENDING_STATUSES = Set.of(
            ApplicationStatus.SUBMITTED,
            ApplicationStatus.UNDER_REVIEW,
            ApplicationStatus.DOCUMENTS_REQUIRED
    );

    private final CreditApplicationRepository applicationRepository;
    private final EligibilityService eligibilityService;
    private final VirtualCardService virtualCardService;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;
    private final EntityMapper mapper;

    @Transactional
    public ApplicationResponse submitApplication(User user, CreateApplicationRequest request, String ipAddress) {
        validateApplicantAge(request.getDateOfBirth());

        if (applicationRepository.existsByUserIdAndStatusIn(user.getId(), ACTIVE_PENDING_STATUSES)) {
            throw new ConflictException("You already have an active credit card application pending review.");
        }

        BigDecimal annualIncome = resolveAnnualIncome(request.getAnnualIncome(), request.getMonthlyIncome());
        BigDecimal monthlyIncome = resolveMonthlyIncome(request.getMonthlyIncome(), annualIncome);
        EmploymentType employmentType = EmploymentType.fromString(request.getEmploymentType());
        IdentityDocumentType documentType = IdentityDocumentType.fromString(request.getDocumentType());
        CardCategory requestedCategory = request.getRequestedCardCategory() != null
                ? request.getRequestedCardCategory() : CardCategory.LIFESTYLE;

        // Save first to get DB auto-increment ID for collision-free reference number
        String placeholderRef = "TMP-" + System.nanoTime();
        CreditApplication app = CreditApplication.builder()
                .referenceNumber(placeholderRef)
                .user(user)
                .applicantName(request.getApplicantName().trim())
                .email(request.getEmail().trim().toLowerCase())
                .phoneNumber(request.getPhoneNumber().trim())
                .dateOfBirth(request.getDateOfBirth())
                .employmentType(employmentType)
                .companyName(request.getCompanyName().trim())
                .monthlyIncome(monthlyIncome)
                .annualIncome(annualIncome)
                .existingCreditCardCount(request.getExistingCreditCardCount() != null ? request.getExistingCreditCardCount() : 0)
                .requestedCardCategory(requestedCategory)
                .requestedCreditLimit(request.getRequestedCreditLimit())
                .residentialAddress(request.getResidentialAddress().trim())
                .employmentDetails(request.getEmploymentDetails())
                .documentType(documentType)
                .documentNumberMasked(MaskingUtil.maskDocumentNumber(request.getDocumentNumber()))
                .documentNumberHash(HashUtil.sha256(request.getDocumentNumber()))
                .status(ApplicationStatus.SUBMITTED)
                .build();
        app = applicationRepository.saveAndFlush(app);

        String reference = ReferenceGenerator.applicationReference(app.getId());
        app.setReferenceNumber(reference);
        app = applicationRepository.save(app);

        // Evaluate eligibility deterministically using configured DB rules
        EligibilityAssessment assessment = eligibilityService.evaluateAndPersist(
                user, app, annualIncome, app.getExistingCreditCardCount()
        );
        app.setEligibilityScore(assessment.getCalculatedScore());

        if (assessment.isQualified() && assessment.getRecommendedTier() != null) {
            app.setStatus(ApplicationStatus.APPROVED);
            app.setAssignedTier(assessment.getRecommendedTier());
            app.setApprovedCreditLimit(assessment.getRecommendedCreditLimit());
            app.setReviewedAt(Instant.now());
            app = applicationRepository.save(app);

            virtualCardService.createForApprovedApplication(
                    app, assessment.getRecommendedTier(), assessment.getRecommendedCreditLimit()
            );

            notificationService.create(
                    user,
                    "Application Approved!",
                    String.format("Your application %s was approved for the %s tier with a $%,.0f demonstration credit limit.",
                            app.getReferenceNumber(), app.getAssignedTier(), app.getApprovedCreditLimit()),
                    NotificationType.APPLICATION_APPROVED
            );
        } else {
            app.setStatus(ApplicationStatus.DOCUMENTS_REQUIRED);
            app = applicationRepository.save(app);

            notificationService.create(
                    user,
                    "Additional Documents Required",
                    String.format("Your application %s (score %d) requires additional documents before further review.",
                            app.getReferenceNumber(), assessment.getCalculatedScore()),
                    NotificationType.DOCUMENTS_REQUIRED
            );
        }

        auditLogService.record(
                user,
                "APPLICATION_SUBMITTED",
                "CREDIT_APPLICATION",
                app.getReferenceNumber(),
                "Status: " + app.getStatus() + ", Score: " + app.getEligibilityScore(),
                ipAddress
        );

        return mapper.toApplicationResponse(app);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ApplicationResponse> getUserApplications(Long userId, Pageable pageable) {
        return PagedResponse.from(
                applicationRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                        .map(mapper::toApplicationResponse)
        );
    }

    @Transactional(readOnly = true)
    public List<ApplicationResponse> getRecentApplications(Long userId) {
        return applicationRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(mapper::toApplicationResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Optional<CreditApplication> getLatestEntityForUser(Long userId) {
        return applicationRepository.findTopByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getUserApplicationById(Long userId, Long id) {
        return mapper.toApplicationResponse(findOwnedById(userId, id));
    }

    @Transactional(readOnly = true)
    public ApplicationResponse getUserApplicationByReference(Long userId, String reference) {
        CreditApplication app = applicationRepository.findByReferenceNumberAndUserId(reference, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found with reference: " + reference));
        return mapper.toApplicationResponse(app);
    }

    @Transactional(readOnly = true)
    public ApplicationStatusResponse getApplicationStatus(Long userId, Long id) {
        return mapper.toApplicationStatus(findOwnedById(userId, id));
    }

    @Transactional
    public ApplicationResponse updatePermittedFields(Long userId, Long id, UpdateApplicationRequest request) {
        CreditApplication app = findOwnedById(userId, id);
        if (!ACTIVE_PENDING_STATUSES.contains(app.getStatus())) {
            throw new BadRequestException("Only pending applications can be updated.");
        }
        if (request.getPhoneNumber() != null && !request.getPhoneNumber().isBlank()) {
            app.setPhoneNumber(request.getPhoneNumber().trim());
        }
        if (request.getResidentialAddress() != null && !request.getResidentialAddress().isBlank()) {
            app.setResidentialAddress(request.getResidentialAddress().trim());
        }
        if (request.getCompanyName() != null && !request.getCompanyName().isBlank()) {
            app.setCompanyName(request.getCompanyName().trim());
        }
        if (request.getEmploymentDetails() != null) {
            app.setEmploymentDetails(request.getEmploymentDetails().trim());
        }
        if (request.getRequestedCardCategory() != null) {
            app.setRequestedCardCategory(request.getRequestedCardCategory());
        }
        if (request.getRequestedCreditLimit() != null) {
            app.setRequestedCreditLimit(request.getRequestedCreditLimit());
        }
        return mapper.toApplicationResponse(applicationRepository.save(app));
    }

    @Transactional
    public ApplicationResponse cancelApplication(User user, Long id, String ipAddress) {
        CreditApplication app = findOwnedById(user.getId(), id);
        if (!ACTIVE_PENDING_STATUSES.contains(app.getStatus())) {
            throw new BadRequestException("Only pending applications can be cancelled. Current status: " + app.getStatus());
        }
        app.setStatus(ApplicationStatus.CANCELLED);
        CreditApplication saved = applicationRepository.save(app);

        notificationService.create(
                user,
                "Application Cancelled",
                "Your credit card application " + saved.getReferenceNumber() + " has been cancelled.",
                NotificationType.APPLICATION_STATUS_CHANGED
        );
        auditLogService.record(user, "APPLICATION_CANCELLED", "CREDIT_APPLICATION", saved.getReferenceNumber(),
                "Cancelled by applicant", ipAddress);
        return mapper.toApplicationResponse(saved);
    }

    private CreditApplication findOwnedById(Long userId, Long id) {
        return applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));
    }

    private void validateApplicantAge(LocalDate dob) {
        int age = Period.between(dob, LocalDate.now()).getYears();
        if (age < 18 || age > 110) {
            throw new BadRequestException("Applicants must be at least 18 years old.");
        }
    }

    private BigDecimal resolveAnnualIncome(BigDecimal annual, BigDecimal monthly) {
        if (annual != null) {
            return annual.setScale(2, RoundingMode.HALF_UP);
        }
        if (monthly != null) {
            return monthly.multiply(BigDecimal.valueOf(12)).setScale(2, RoundingMode.HALF_UP);
        }
        throw new BadRequestException("Either annual income or monthly income is required.");
    }

    private BigDecimal resolveMonthlyIncome(BigDecimal monthly, BigDecimal annual) {
        if (monthly != null) {
            return monthly.setScale(2, RoundingMode.HALF_UP);
        }
        return annual.divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);
    }
}
