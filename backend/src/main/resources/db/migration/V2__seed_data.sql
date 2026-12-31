-- ============================================================================
-- VEYLORA Digital Credit Card Platform - Seed Data (MySQL 8.0)
-- Team NOVAS
-- ============================================================================

-- Roles
INSERT INTO roles (name, description) VALUES
    ('USER', 'Standard VEYLORA customer role'),
    ('ADMIN', 'Platform administrator role with management privileges');

-- Official Hackathon Approval Tiers
INSERT INTO approval_tiers (tier_name, min_eligibility_score, credit_limit, annual_fee, reward_points_per_usd, cashback_rate_percent, description, active) VALUES
    ('PLATINUM', 500, 40000.00, 195.00, 3.00, 3.00, 'Flagship hackathon approval tier with $40,000 demonstration credit limit (minimum score: 500).', TRUE),
    ('GOLD', 300, 20000.00, 95.00, 2.00, 2.00, 'Balanced mid-tier hackathon approval tier with $20,000 demonstration credit limit (minimum score: 300).', TRUE),
    ('VISA', 150, 10000.00, 0.00, 1.00, 1.00, 'Streamlined entry hackathon approval tier with $10,000 demonstration credit limit (minimum score: 150).', TRUE);

-- Configurable Eligibility Rules (aligned with frontend scoring specification)
-- Priority determines evaluation order when multiple rules match (lower number = higher priority).
INSERT INTO eligibility_rules (rule_code, rule_name, condition_type, min_value, max_value, score_awarded, priority, reason_code, description, active) VALUES
    ('SALARY_GT_200K', 'High Annual Income (> $200,000 USD)', 'ANNUAL_INCOME_GT', 200000.00, NULL, 500, 10, 'HIGH_INCOME_PLATINUM', 'Annual income strictly greater than $200,000 USD awards eligibility score 500 (Platinum tier).', TRUE),
    ('EXISTING_CARDS_GTE_2', 'Multiple Existing Credit Cards (2+)', 'EXISTING_CARDS_GTE', 2.00, NULL, 300, 20, 'ESTABLISHED_CREDIT_GOLD', 'Holding 2 or more existing credit cards awards eligibility score 300 (Gold tier).', TRUE),
    ('SALARY_50K_TO_200K', 'Moderate Annual Income ($50,000 - $200,000 USD)', 'ANNUAL_INCOME_BETWEEN', 50000.00, 200000.00, 150, 30, 'MODERATE_INCOME_VISA', 'Annual income between $50,000 and $200,000 USD awards eligibility score 150 (Visa tier).', TRUE),
    ('SALARY_LT_50K', 'Income Below Minimum Threshold (< $50,000 USD)', 'ANNUAL_INCOME_LT', NULL, 50000.00, 50, 40, 'INCOME_BELOW_THRESHOLD', 'Annual income below $50,000 USD awards eligibility score 50 and requires additional documents.', TRUE);

-- Five Lifestyle Card Categories (matching the VEYLORA frontend catalog)
INSERT INTO credit_cards (card_name, card_category, tagline, description, benefits, card_color, card_image, annual_fee, reward_information, featured, active_status) VALUES
    ('VEYORA Travel Card', 'TRAVEL', 'Fly Beyond Borders', 'Premium travel lifestyle card built for global explorers, lounge access concepts, and seamless multi-currency digital tracking.', 'Airport lounge concept access|Zero foreign transaction demo fee|3X reward points on travel bookings|Instant digital card issuance on approval', '#1C6CFF', 'card-travel.jpg', 195.00, '3X reward points per USD on flights, hotels, and transit; up to 3% cashback equivalent for Platinum tier.', TRUE, TRUE),
    ('VEYORA Shopping Card', 'SHOPPING', 'Shop Smarter Every Day', 'Designed for curated retail experiences, online checkout protection, and elevated everyday shopping rewards.', '2X reward points on retail & e-commerce|Extended warranty concept coverage|Instant spend notifications|Protected first-time PIN activation', '#FF5C60', 'card-shopping.jpg', 49.00, '2X reward points per USD on eligible shopping purchases and seasonal bonus multipliers.', TRUE, TRUE),
    ('VEYORA Cashback Card', 'CASHBACK', 'Rewards That Come Back', 'Straightforward everyday value with transparent cashback accrual across dining, groceries, and digital subscriptions.', 'Flat cashback accrual on eligible demo purchases|No annual fee option|Transparent reward ledger|Easy points redemption from dashboard', '#12CE94', 'card-cashback.jpg', 0.00, 'Up to 2% cashback on simulated purchases with instant ledger tracking and zero hidden fees.', TRUE, TRUE),
    ('VEYORA Lifestyle Card', 'LIFESTYLE', 'Live More, Do More', 'Curated dining, wellness, and entertainment card experience crafted for modern digital lifestyles.', 'VIP dining & events concept privileges|Streaming & entertainment perks|Real-time in-app alerts|Configurable spending visibility', '#823EFF', 'card-lifestyle.jpg', 95.00, '2X reward points on dining, entertainment, and lifestyle categories.', TRUE, TRUE),
    ('VEYORA Business Card', 'BUSINESS', 'Power Your Growth', 'Built for founders, freelancers, and growing teams seeking streamlined expense separation and high credit capacity.', 'Higher demonstration limit eligibility|Consolidated transaction history|CSV-ready reporting structure|Dedicated admin oversight support', '#F8B238', 'card-business.jpg', 149.00, '2.5X reward points on software, travel, and business services (configurable by tier).', TRUE, TRUE);

-- Configurable Reward Rules per Official Approval Tier
INSERT INTO reward_rules (card_tier, points_per_dollar, cashback_percent, point_redemption_value_usd, min_redemption_points, active) VALUES
    ('PLATINUM', 3.00, 3.00, 0.0100, 100, TRUE),
    ('GOLD', 2.00, 2.00, 0.0100, 100, TRUE),
    ('VISA', 1.00, 1.00, 0.0100, 100, TRUE);
