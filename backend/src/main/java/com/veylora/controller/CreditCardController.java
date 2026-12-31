package com.veylora.controller;

import com.veylora.dto.card.CreditCardDtos.CreditCardResponse;
import com.veylora.dto.common.PageableUtils;
import com.veylora.dto.common.PagedResponse;
import com.veylora.enums.CardCategory;
import com.veylora.service.CreditCardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cards")
@RequiredArgsConstructor
@Tag(name = "Credit Cards", description = "Public credit card catalog across the 5 lifestyle categories")
public class CreditCardController {

    private final CreditCardService creditCardService;

    @GetMapping
    @Operation(summary = "Get all available credit cards (with optional search and pagination)")
    public ResponseEntity<PagedResponse<CreditCardResponse>> getCards(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(creditCardService.getCards(q, PageableUtils.of(page, size, Sort.by("id").ascending())));
    }

    @GetMapping("/featured")
    @Operation(summary = "Get featured credit cards")
    public ResponseEntity<List<CreditCardResponse>> getFeaturedCards() {
        return ResponseEntity.ok(creditCardService.getFeaturedCards());
    }

    @GetMapping("/category/{category}")
    @Operation(summary = "Filter credit cards by lifestyle category")
    public ResponseEntity<List<CreditCardResponse>> getByCategory(@PathVariable CardCategory category) {
        return ResponseEntity.ok(creditCardService.getCardsByCategory(category));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get credit card details by ID")
    public ResponseEntity<CreditCardResponse> getCardById(@PathVariable Long id) {
        return ResponseEntity.ok(creditCardService.getCardById(id));
    }

    @GetMapping("/{id}/benefits")
    @Operation(summary = "Get benefits list for a credit card")
    public ResponseEntity<List<String>> getCardBenefits(@PathVariable Long id) {
        return ResponseEntity.ok(creditCardService.getCardBenefits(id));
    }
}
