package com.veylora;

import com.veylora.entity.ApprovalTier;
import com.veylora.entity.CreditCard;
import com.veylora.entity.Role;
import com.veylora.entity.User;
import com.veylora.enums.ApprovalTierName;
import com.veylora.enums.RoleName;
import com.veylora.repository.ApprovalTierRepository;
import com.veylora.repository.CreditCardRepository;
import com.veylora.repository.RoleRepository;
import com.veylora.repository.UserRepository;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationInfo;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Validates Flyway migrations (V1__init_schema.sql & V2__seed_data.sql), Hibernate ddl-auto=validate,
 * CRUD operations, unique constraints, foreign keys, and transaction rollback behavior.
 * Runs against an isolated H2 in-memory database in MySQL compatibility mode so existing
 * project data is never modified.
 */
@SpringBootTest
@ActiveProfiles("test")
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:veylora_flyway_test;MODE=MySQL;DATABASE_TO_LOWER=TRUE;CASE_INSENSITIVE_IDENTIFIERS=TRUE;DB_CLOSE_DELAY=-1",
        "spring.jpa.hibernate.ddl-auto=validate",
        "spring.flyway.enabled=true",
        "spring.flyway.locations=classpath:db/migration"
})
class DatabaseSchemaAndTransactionTest {

    private static final List<String> EXPECTED_TABLES = List.of(
            "roles", "users", "user_roles", "password_reset_tokens", "revoked_tokens",
            "credit_cards", "approval_tiers", "eligibility_rules", "credit_applications",
            "eligibility_assessments", "virtual_cards", "transactions", "rewards",
            "reward_rules", "reward_transactions", "notifications", "audit_logs"
    );

    @Autowired
    private Flyway flyway;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private CreditCardRepository creditCardRepository;

    @Autowired
    private ApprovalTierRepository approvalTierRepository;

    @Autowired
    private PlatformTransactionManager transactionManager;

    @Test
    void flywayMigrationsExecuteCleanlyAndCreateAllRequiredTables() {
        MigrationInfo[] applied = flyway.info().applied();
        assertEquals(2, applied.length, "Expected V1 and V2 Flyway migrations to be applied");
        assertEquals("1", applied[0].getVersion().getVersion());
        assertEquals("2", applied[1].getVersion().getVersion());
        for (MigrationInfo info : applied) {
            assertEquals("SUCCESS", info.getState().name());
        }

        List<String> existingTables = jdbcTemplate.queryForList(
                "SELECT LOWER(TABLE_NAME) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = 'PUBLIC'",
                String.class
        );
        for (String expected : EXPECTED_TABLES) {
            assertTrue(existingTables.contains(expected), "Missing required table: " + expected);
        }
    }

    @Test
    void seedDataContainsExpectedCardsApprovalTiersRolesAndRules() {
        List<CreditCard> cards = creditCardRepository.findAll();
        assertEquals(5, cards.size(), "Expected 5 seeded lifestyle credit cards");

        List<ApprovalTier> tiers = approvalTierRepository.findAll();
        assertEquals(3, tiers.size(), "Expected 3 seeded approval tiers (PLATINUM, GOLD, VISA)");
        assertTrue(approvalTierRepository.findByTierName(ApprovalTierName.PLATINUM).isPresent());
        assertTrue(approvalTierRepository.findByTierName(ApprovalTierName.GOLD).isPresent());
        assertTrue(approvalTierRepository.findByTierName(ApprovalTierName.VISA).isPresent());

        assertEquals(2, roleRepository.count(), "Expected USER and ADMIN roles");
        Integer ruleCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM eligibility_rules", Integer.class);
        assertEquals(4, ruleCount, "Expected 4 seeded eligibility rules");
        Integer rewardRuleCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM reward_rules", Integer.class);
        assertEquals(3, rewardRuleCount, "Expected 3 seeded reward rules");
    }

    @Test
    void crudOperationsAndDuplicatePreventionWorkCorrectly() {
        Role userRole = roleRepository.findByName(RoleName.USER).orElseThrow();
        String testEmail = "crud.test@veylora.local";

        // INSERT
        User created = userRepository.saveAndFlush(User.builder()
                .fullName("CRUD Test User")
                .email(testEmail)
                .phoneNumber("+15550001111")
                .passwordHash("$2a$12$testHashPlaceholderValueNotARealPassword12345678901234")
                .dateOfBirth(LocalDate.of(1995, 5, 20))
                .address("1 Test Way, San Francisco, CA")
                .roles(Set.of(userRole))
                .active(true)
                .build());
        assertNotNull(created.getId());

        // SELECT
        User fetched = userRepository.findByEmailIgnoreCase(testEmail).orElseThrow();
        assertEquals("CRUD Test User", fetched.getFullName());

        // UPDATE
        fetched.setFullName("CRUD Test User Updated");
        userRepository.saveAndFlush(fetched);
        assertEquals("CRUD Test User Updated", userRepository.findById(created.getId()).orElseThrow().getFullName());

        // Duplicate prevention via unique constraint uk_users_email
        User duplicate = User.builder()
                .fullName("Duplicate Email User")
                .email(testEmail)
                .phoneNumber("+15550002222")
                .passwordHash("$2a$12$testHashPlaceholderValueNotARealPassword12345678901234")
                .dateOfBirth(LocalDate.of(1996, 6, 20))
                .address("2 Test Way, San Francisco, CA")
                .roles(Set.of(userRole))
                .active(true)
                .build();
        assertThrows(DataIntegrityViolationException.class, () -> userRepository.saveAndFlush(duplicate));

        // DELETE
        userRepository.deleteById(created.getId());
        userRepository.flush();
        assertTrue(userRepository.findByEmailIgnoreCase(testEmail).isEmpty());
    }

    @Test
    void foreignKeyConstraintRejectsOrphanUserRoleRecord() {
        assertThrows(DataIntegrityViolationException.class, () ->
                jdbcTemplate.update("INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)", 999999L, 999999L)
        );
    }

    @Test
    void transactionRollbackRevertsPersistedChangesOnRuntimeException() {
        Role userRole = roleRepository.findByName(RoleName.USER).orElseThrow();
        String rollbackEmail = "rollback.test@veylora.local";
        TransactionTemplate txTemplate = new TransactionTemplate(transactionManager);

        assertThrows(IllegalStateException.class, () -> txTemplate.execute(status -> {
            userRepository.saveAndFlush(User.builder()
                    .fullName("Rollback Test User")
                    .email(rollbackEmail)
                    .phoneNumber("+15550003333")
                    .passwordHash("$2a$12$testHashPlaceholderValueNotARealPassword12345678901234")
                    .dateOfBirth(LocalDate.of(1993, 3, 15))
                    .address("3 Rollback Lane, San Francisco, CA")
                    .roles(Set.of(userRole))
                    .active(true)
                    .build());
            assertTrue(userRepository.findByEmailIgnoreCase(rollbackEmail).isPresent());
            throw new IllegalStateException("Simulated failure to verify transaction rollback");
        }));

        assertTrue(userRepository.findByEmailIgnoreCase(rollbackEmail).isEmpty(),
                "Transaction rollback must revert the inserted user row");
    }
}
