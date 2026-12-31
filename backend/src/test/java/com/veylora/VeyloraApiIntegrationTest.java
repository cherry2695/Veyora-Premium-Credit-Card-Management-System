package com.veylora;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.veylora.dto.admin.AdminDtos.AdminReviewRequest;
import com.veylora.dto.application.ApplicationDtos.CreateApplicationRequest;
import com.veylora.dto.auth.LoginRequest;
import com.veylora.dto.auth.RegisterRequest;
import com.veylora.dto.eligibility.EligibilityDtos.EligibilityCheckRequest;
import com.veylora.dto.reward.RewardDtos.RedeemPointsRequest;
import com.veylora.dto.transaction.TransactionDtos.CreateTransactionRequest;
import com.veylora.enums.CardCategory;
import com.veylora.enums.TransactionType;
import com.veylora.repository.VirtualCardRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class VeyloraApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private VirtualCardRepository virtualCardRepository;

    private String registerAndGetToken(String email, String fullName) throws Exception {
        RegisterRequest register = RegisterRequest.builder()
                .fullName(fullName)
                .email(email)
                .phoneNumber("+15551234567")
                .password("StrongPass#2026!")
                .dateOfBirth(LocalDate.of(1994, 6, 15))
                .address("100 Market Street, San Francisco, CA 94105")
                .build();

        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value(email))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("accessToken").asText();
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        LoginRequest login = LoginRequest.builder()
                .email(email)
                .password(password)
                .build();

        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken").isNotEmpty())
                .andReturn();

        return objectMapper.readTree(result.getResponse().getContentAsString()).get("accessToken").asText();
    }

    @Test
    void publicCreditCardCatalogReturnsAllFiveCategories() throws Exception {
        mockMvc.perform(get("/api/v1/cards"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(5)));

        mockMvc.perform(get("/api/v1/cards/category/TRAVEL"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].cardCategory").value("TRAVEL"));

        mockMvc.perform(get("/api/v1/cards/featured"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)));
    }

    @Test
    void officialApprovalTiersEndpointReturnsPlatinumGoldVisa() throws Exception {
        mockMvc.perform(get("/api/v1/eligibility/tiers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(3)))
                .andExpect(jsonPath("$[0].tierName").value("PLATINUM"))
                .andExpect(jsonPath("$[0].minEligibilityScore").value(500))
                .andExpect(jsonPath("$[0].creditLimit").value(40000.00))
                .andExpect(jsonPath("$[1].tierName").value("GOLD"))
                .andExpect(jsonPath("$[1].minEligibilityScore").value(300))
                .andExpect(jsonPath("$[1].creditLimit").value(20000.00))
                .andExpect(jsonPath("$[2].tierName").value("VISA"))
                .andExpect(jsonPath("$[2].minEligibilityScore").value(150))
                .andExpect(jsonPath("$[2].creditLimit").value(10000.00));
    }

    @Test
    void unauthorizedAccessIsBlockedAndInvalidRegistrationIsRejected() throws Exception {
        mockMvc.perform(get("/api/v1/users/me"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/v1/admin/statistics"))
                .andExpect(status().isUnauthorized());

        // Weak password and invalid email
        RegisterRequest invalid = RegisterRequest.builder()
                .fullName("A")
                .email("not-an-email")
                .phoneNumber("123")
                .password("weak")
                .dateOfBirth(LocalDate.now().plusDays(1))
                .address("short")
                .build();

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors").isMap());
    }

    @Test
    void roleBasedAuthorizationBlocksRegularUserFromAdminEndpoints() throws Exception {
        String userToken = registerAndGetToken("regular.user@veylora.test", "Regular User");

        mockMvc.perform(get("/api/v1/admin/statistics")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isForbidden());

        String adminToken = loginAndGetToken("admin@veylora.test", "TestAdminPassword#2026!");

        mockMvc.perform(get("/api/v1/admin/statistics")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").isNumber());
    }

    @Test
    void fullEndToEndPlatinumWorkflowApplicationCardTransactionRewardsDashboard() throws Exception {
        String token = registerAndGetToken("platinum.customer@veylora.test", "Aarav Mehta");

        // 1. Check eligibility directly (Platinum: > 200k => score 500 => $40,000)
        EligibilityCheckRequest check = EligibilityCheckRequest.builder()
                .annualIncome(new BigDecimal("250000.00"))
                .existingCreditCardCount(1)
                .build();

        mockMvc.perform(post("/api/v1/eligibility/check")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(check)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(500))
                .andExpect(jsonPath("$.qualified").value(true))
                .andExpect(jsonPath("$.recommendedTier").value("PLATINUM"))
                .andExpect(jsonPath("$.recommendedCreditLimit").value(40000.00));

        // 2. Submit application -> auto-evaluated & approved -> virtual card issued
        CreateApplicationRequest appReq = CreateApplicationRequest.builder()
                .applicantName("Aarav Mehta")
                .email("platinum.customer@veylora.test")
                .phoneNumber("+15559876543")
                .dateOfBirth(LocalDate.of(1992, 4, 10))
                .employmentType("SALARIED")
                .companyName("Northstar Tech")
                .monthlyIncome(new BigDecimal("21000.00"))
                .annualIncome(new BigDecimal("252000.00"))
                .existingCreditCardCount(1)
                .requestedCardCategory(CardCategory.TRAVEL)
                .requestedCreditLimit(new BigDecimal("40000.00"))
                .residentialAddress("420 Market Street, Suite 1200, San Francisco, CA")
                .employmentDetails("Senior Software Architect")
                .documentType("PASSPORT")
                .documentNumber("P9024821")
                .build();

        MvcResult appResult = mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(appReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.assignedTier").value("PLATINUM"))
                .andExpect(jsonPath("$.approvedCreditLimit").value(40000.00))
                .andExpect(jsonPath("$.eligibilityScore").value(500))
                .andExpect(jsonPath("$.referenceNumber", startsWith("VEYLORA-APP-")))
                .andReturn();

        Long appId = objectMapper.readTree(appResult.getResponse().getContentAsString()).get("id").asLong();

        // 3. Retrieve issued virtual card and confirm sensitive fields are NOT exposed
        MvcResult cardsResult = mockMvc.perform(get("/api/v1/virtual-cards")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].cardTier").value("PLATINUM"))
                .andExpect(jsonPath("$[0].creditLimit").value(40000.00))
                .andExpect(jsonPath("$[0].availableLimit").value(40000.00))
                .andExpect(jsonPath("$[0].status").value("INACTIVE"))
                .andExpect(jsonPath("$[0].maskedCardNumber", startsWith("•••• •••• •••• ")))
                .andExpect(jsonPath("$[0].cvvHash").doesNotExist())
                .andExpect(jsonPath("$[0].pinHash").doesNotExist())
                .andReturn();

        Long cardId = objectMapper.readTree(cardsResult.getResponse().getContentAsString()).get(0).get("id").asLong();

        // 4. Attempting transaction before card activation fails cleanly
        CreateTransactionRequest preActivateTx = CreateTransactionRequest.builder()
                .virtualCardId(cardId)
                .merchantName("Airline Booking")
                .amount(new BigDecimal("100.00"))
                .transactionType(TransactionType.PURCHASE)
                .build();

        mockMvc.perform(post("/api/v1/transactions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(preActivateTx)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("CARD_NOT_ACTIVE"));

        // 5. Activate card
        mockMvc.perform(patch("/api/v1/virtual-cards/" + cardId + "/activate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ACTIVE"));

        // 6. Create simulated purchase of $1,000 => available limit becomes $39,000, rewards = 3,000 pts + $30 cashback
        CreateTransactionRequest purchase = CreateTransactionRequest.builder()
                .virtualCardId(cardId)
                .merchantName("VEYORA Demo Airlines")
                .merchantCategory("TRAVEL")
                .amount(new BigDecimal("1000.00"))
                .transactionType(TransactionType.PURCHASE)
                .description("Simulated flight booking")
                .build();

        mockMvc.perform(post("/api/v1/transactions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(purchase)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.simulated").value(true))
                .andExpect(jsonPath("$.transactionStatus").value("COMPLETED"));

        // Verify overspending prevention
        CreateTransactionRequest overspend = CreateTransactionRequest.builder()
                .virtualCardId(cardId)
                .merchantName("Luxury Yacht")
                .amount(new BigDecimal("50000.00"))
                .transactionType(TransactionType.PURCHASE)
                .build();

        mockMvc.perform(post("/api/v1/transactions")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(overspend)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_CREDIT"));

        // 7. Verify reward balance & redeem 500 points ($5.00 cashback)
        mockMvc.perform(get("/api/v1/rewards")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.pointsBalance").value(3000))
                .andExpect(jsonPath("$.cashbackBalance").value(30.00));

        RedeemPointsRequest redeem = new RedeemPointsRequest();
        redeem.setPoints(500L);
        redeem.setVirtualCardId(cardId);

        mockMvc.perform(post("/api/v1/rewards/redeem")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(redeem)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.remainingPointsBalance").value(2500))
                .andExpect(jsonPath("$.cashbackCredited").value(5.00))
                .andExpect(jsonPath("$.newCashbackBalance").value(35.00));

        // 8. Verify aggregated Dashboard endpoint
        mockMvc.perform(get("/api/v1/dashboard")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.approvalTier").value("PLATINUM"))
                .andExpect(jsonPath("$.assignedCreditLimit").value(40000.00))
                .andExpect(jsonPath("$.availableCredit").value(39000.00))
                .andExpect(jsonPath("$.totalSpending").value(1000.00))
                .andExpect(jsonPath("$.recentTransactions", hasSize(1)))
                .andExpect(jsonPath("$.rewards.pointsBalance").value(2500))
                .andExpect(jsonPath("$.notifications").isArray());

        // 9. Verify notifications and logout token revocation
        mockMvc.perform(get("/api/v1/notifications/unread")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", not(empty())));

        mockMvc.perform(patch("/api/v1/notifications/read-all")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // 10. Verify Admin can view application and audit logs
        String adminToken = loginAndGetToken("admin@veylora.test", "TestAdminPassword#2026!");
        mockMvc.perform(get("/api/v1/admin/applications/" + appId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"));

        mockMvc.perform(get("/api/v1/admin/audit-logs")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", not(empty())));

        // 11. Logout revokes JWT so subsequent requests fail with 401
        mockMvc.perform(post("/api/v1/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/users/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void goldVisaAndDocumentsRequiredTiersWorkAndAdminCanApprove() throws Exception {
        String token = registerAndGetToken("docs.user@veylora.test", "Neha Sharma");

        // Gold tier: 2+ existing credit cards -> score 300 -> $20,000
        mockMvc.perform(post("/api/v1/eligibility/check")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(EligibilityCheckRequest.builder()
                                .annualIncome(new BigDecimal("80000.00"))
                                .existingCreditCardCount(2)
                                .build())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(300))
                .andExpect(jsonPath("$.recommendedTier").value("GOLD"))
                .andExpect(jsonPath("$.recommendedCreditLimit").value(20000.00));

        // Visa tier: $50k-$200k and <2 cards -> score 150 -> $10,000
        mockMvc.perform(post("/api/v1/eligibility/check")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(EligibilityCheckRequest.builder()
                                .annualIncome(new BigDecimal("95000.00"))
                                .existingCreditCardCount(0)
                                .build())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.score").value(150))
                .andExpect(jsonPath("$.recommendedTier").value("VISA"))
                .andExpect(jsonPath("$.recommendedCreditLimit").value(10000.00));

        // Submit low-income application -> DOCUMENTS_REQUIRED, no card assigned
        CreateApplicationRequest lowIncomeApp = CreateApplicationRequest.builder()
                .applicantName("Neha Sharma")
                .email("docs.user@veylora.test")
                .phoneNumber("+15551112222")
                .dateOfBirth(LocalDate.of(1998, 1, 20))
                .employmentType("STUDENT")
                .companyName("State University")
                .annualIncome(new BigDecimal("24000.00"))
                .existingCreditCardCount(0)
                .requestedCardCategory(CardCategory.CASHBACK)
                .residentialAddress("200 College Ave, Berkeley, CA 94704")
                .documentType("NATIONAL_ID")
                .documentNumber("NID774411")
                .build();

        MvcResult res = mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(lowIncomeApp)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("DOCUMENTS_REQUIRED"))
                .andExpect(jsonPath("$.assignedTier").doesNotExist())
                .andExpect(jsonPath("$.eligibilityScore").value(50))
                .andReturn();

        Long appId = objectMapper.readTree(res.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate active application is prevented
        mockMvc.perform(post("/api/v1/applications")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(lowIncomeApp)))
                .andExpect(status().isConflict());

        // Admin approves after manual verification -> virtual card created
        String adminToken = loginAndGetToken("admin@veylora.test", "TestAdminPassword#2026!");
        AdminReviewRequest review = new AdminReviewRequest();
        review.setNotes("Verified supplementary scholarship documents.");

        mockMvc.perform(patch("/api/v1/admin/applications/" + appId + "/approve")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(review)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.assignedTier").value("VISA"))
                .andExpect(jsonPath("$.approvedCreditLimit").value(10000.00));

        assertTrue(virtualCardRepository.findByApplicationId(appId).isPresent());
    }

    @Test
    void databaseHealthEndpointReportsConnectedStatusWithoutLeakingSecrets() throws Exception {
        mockMvc.perform(get("/api/v1/health/database"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.databaseConnection").value("CONNECTED"))
                .andExpect(jsonPath("$.databaseName").isNotEmpty())
                .andExpect(jsonPath("$.databaseServerStatus").value("RUNNING"))
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.username").doesNotExist())
                .andExpect(jsonPath("$.url").doesNotExist());
    }
}
