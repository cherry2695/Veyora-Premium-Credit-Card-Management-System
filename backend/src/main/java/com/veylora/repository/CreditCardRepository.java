package com.veylora.repository;

import com.veylora.entity.CreditCard;
import com.veylora.enums.CardCategory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CreditCardRepository extends JpaRepository<CreditCard, Long> {
    List<CreditCard> findByCardCategoryAndActiveStatusTrue(CardCategory category);
    List<CreditCard> findByFeaturedTrueAndActiveStatusTrue();
    Page<CreditCard> findByActiveStatusTrue(Pageable pageable);

    @Query("SELECT c FROM CreditCard c WHERE c.activeStatus = true AND (:q IS NULL OR :q = '' OR LOWER(c.cardName) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(c.description) LIKE LOWER(CONCAT('%', :q, '%')) OR LOWER(CAST(c.cardCategory AS string)) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<CreditCard> searchActiveCards(@Param("q") String query, Pageable pageable);
}
