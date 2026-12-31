-- ============================================================================
-- VEYLORA Digital Credit Card Platform - Initial Database Schema (MySQL 8.0)
-- Team NOVAS
-- ============================================================================

CREATE TABLE roles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(32) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    date_of_birth DATE,
    address VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE user_roles (
    user_id BIGINT NOT NULL,
    role_id BIGINT NOT NULL,
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    token_hash VARCHAR(128) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    used BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_reset_token_hash UNIQUE (token_hash),
    CONSTRAINT fk_reset_tokens_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE revoked_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    jti VARCHAR(100) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    revoked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_revoked_tokens_jti UNIQUE (jti)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE credit_cards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    card_name VARCHAR(120) NOT NULL,
    card_category VARCHAR(32) NOT NULL,
    tagline VARCHAR(180),
    description TEXT NOT NULL,
    benefits TEXT NOT NULL,
    card_color VARCHAR(60) NOT NULL,
    card_image VARCHAR(255),
    annual_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    reward_information VARCHAR(500) NOT NULL,
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    active_status BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_credit_cards_category_name UNIQUE (card_category, card_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE approval_tiers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tier_name VARCHAR(32) NOT NULL,
    min_eligibility_score INT NOT NULL,
    credit_limit DECIMAL(15, 2) NOT NULL,
    annual_fee DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    reward_points_per_usd DECIMAL(6, 2) NOT NULL DEFAULT 1.00,
    cashback_rate_percent DECIMAL(5, 2) NOT NULL DEFAULT 1.00,
    description VARCHAR(500),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_approval_tiers_name UNIQUE (tier_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE eligibility_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    rule_code VARCHAR(64) NOT NULL,
    rule_name VARCHAR(160) NOT NULL,
    condition_type VARCHAR(48) NOT NULL,
    min_value DECIMAL(15, 2),
    max_value DECIMAL(15, 2),
    score_awarded INT NOT NULL,
    priority INT NOT NULL,
    reason_code VARCHAR(64) NOT NULL,
    description VARCHAR(500) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_eligibility_rules_code UNIQUE (rule_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE credit_applications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reference_number VARCHAR(40) NOT NULL,
    user_id BIGINT NOT NULL,
    applicant_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL,
    phone_number VARCHAR(30) NOT NULL,
    date_of_birth DATE NOT NULL,
    employment_type VARCHAR(40) NOT NULL,
    company_name VARCHAR(160) NOT NULL,
    monthly_income DECIMAL(15, 2) NOT NULL,
    annual_income DECIMAL(15, 2) NOT NULL,
    existing_credit_card_count INT NOT NULL DEFAULT 0,
    requested_card_category VARCHAR(32) NOT NULL,
    requested_credit_limit DECIMAL(15, 2),
    residential_address VARCHAR(500) NOT NULL,
    employment_details VARCHAR(500),
    document_type VARCHAR(40) NOT NULL,
    document_number_masked VARCHAR(64) NOT NULL,
    document_number_hash VARCHAR(128) NOT NULL,
    status VARCHAR(32) NOT NULL,
    assigned_tier VARCHAR(32),
    approved_credit_limit DECIMAL(15, 2),
    eligibility_score INT,
    review_notes VARCHAR(500),
    reviewed_by BIGINT,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_applications_reference UNIQUE (reference_number),
    CONSTRAINT fk_applications_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_applications_reviewer FOREIGN KEY (reviewed_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE eligibility_assessments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    application_id BIGINT,
    application_reference VARCHAR(40),
    calculated_score INT NOT NULL,
    qualified BOOLEAN NOT NULL,
    recommended_tier VARCHAR(32),
    recommended_credit_limit DECIMAL(15, 2),
    outcome VARCHAR(40) NOT NULL,
    matched_rule_code VARCHAR(64) NOT NULL,
    matched_condition VARCHAR(255) NOT NULL,
    reason_codes VARCHAR(500) NOT NULL,
    explanation TEXT NOT NULL,
    precedence_note VARCHAR(500) NOT NULL,
    annual_income_evaluated DECIMAL(15, 2) NOT NULL,
    existing_cards_evaluated INT NOT NULL DEFAULT 0,
    assessed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_assessments_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_assessments_application FOREIGN KEY (application_id) REFERENCES credit_applications (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE virtual_cards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    card_uid VARCHAR(48) NOT NULL,
    user_id BIGINT NOT NULL,
    application_id BIGINT NOT NULL,
    card_number_masked VARCHAR(32) NOT NULL,
    card_last4 VARCHAR(4) NOT NULL,
    card_token VARCHAR(128) NOT NULL,
    cvv_hash VARCHAR(255) NOT NULL,
    temp_pin_hash VARCHAR(255),
    pin_hash VARCHAR(255),
    pin_setup_complete BOOLEAN NOT NULL DEFAULT FALSE,
    card_holder_name VARCHAR(120) NOT NULL,
    card_tier VARCHAR(32) NOT NULL,
    credit_limit DECIMAL(15, 2) NOT NULL,
    available_limit DECIMAL(15, 2) NOT NULL,
    expiry_date VARCHAR(7) NOT NULL,
    card_status VARCHAR(24) NOT NULL,
    is_demo_card BOOLEAN NOT NULL DEFAULT TRUE,
    activated_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_virtual_cards_uid UNIQUE (card_uid),
    CONSTRAINT uk_virtual_cards_token UNIQUE (card_token),
    CONSTRAINT uk_virtual_cards_application UNIQUE (application_id),
    CONSTRAINT fk_virtual_cards_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_virtual_cards_application FOREIGN KEY (application_id) REFERENCES credit_applications (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_reference VARCHAR(48) NOT NULL,
    user_id BIGINT NOT NULL,
    virtual_card_id BIGINT NOT NULL,
    merchant_name VARCHAR(160) NOT NULL,
    merchant_category VARCHAR(64),
    amount DECIMAL(15, 2) NOT NULL,
    transaction_type VARCHAR(24) NOT NULL,
    transaction_status VARCHAR(24) NOT NULL,
    description VARCHAR(500),
    is_simulated BOOLEAN NOT NULL DEFAULT TRUE,
    transaction_date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_transactions_reference UNIQUE (transaction_reference),
    CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_transactions_virtual_card FOREIGN KEY (virtual_card_id) REFERENCES virtual_cards (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rewards (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    points_balance BIGINT NOT NULL DEFAULT 0,
    total_points_earned BIGINT NOT NULL DEFAULT 0,
    total_points_redeemed BIGINT NOT NULL DEFAULT 0,
    cashback_balance DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    total_cashback_earned DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_rewards_user UNIQUE (user_id),
    CONSTRAINT fk_rewards_user FOREIGN KEY (user_id) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reward_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    card_tier VARCHAR(32) NOT NULL,
    points_per_dollar DECIMAL(6, 2) NOT NULL,
    cashback_percent DECIMAL(5, 2) NOT NULL,
    point_redemption_value_usd DECIMAL(8, 4) NOT NULL,
    min_redemption_points BIGINT NOT NULL DEFAULT 100,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT uk_reward_rules_tier UNIQUE (card_tier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reward_transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    reward_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    source_transaction_id BIGINT,
    reward_type VARCHAR(32) NOT NULL,
    points_delta BIGINT NOT NULL DEFAULT 0,
    cashback_delta DECIMAL(15, 2) NOT NULL DEFAULT 0.00,
    description VARCHAR(500) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_reward_tx_source_type UNIQUE (source_transaction_id, reward_type),
    CONSTRAINT fk_reward_tx_reward FOREIGN KEY (reward_id) REFERENCES rewards (id),
    CONSTRAINT fk_reward_tx_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_reward_tx_source FOREIGN KEY (source_transaction_id) REFERENCES transactions (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(40) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    actor_user_id BIGINT,
    actor_email VARCHAR(160),
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id VARCHAR(64),
    details VARCHAR(1000),
    ip_address VARCHAR(64),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_logs_actor FOREIGN KEY (actor_user_id) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Performance Indexes
CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_applications_user ON credit_applications (user_id);
CREATE INDEX idx_applications_status ON credit_applications (status);
CREATE INDEX idx_applications_created ON credit_applications (created_at);
CREATE INDEX idx_assessments_user ON eligibility_assessments (user_id);
CREATE INDEX idx_assessments_app ON eligibility_assessments (application_id);
CREATE INDEX idx_virtual_cards_user ON virtual_cards (user_id);
CREATE INDEX idx_transactions_user ON transactions (user_id);
CREATE INDEX idx_transactions_card ON transactions (virtual_card_id);
CREATE INDEX idx_transactions_date ON transactions (transaction_date);
CREATE INDEX idx_transactions_type ON transactions (transaction_type);
CREATE INDEX idx_reward_tx_user ON reward_transactions (user_id);
CREATE INDEX idx_notifications_user_read ON notifications (user_id, is_read);
CREATE INDEX idx_audit_logs_created ON audit_logs (created_at);
