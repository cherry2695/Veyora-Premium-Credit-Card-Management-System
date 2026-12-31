package com.veylora.service;

import com.veylora.dto.card.CreditCardDtos.CreditCardResponse;
import com.veylora.dto.card.CreditCardDtos.CreditCardUpsertRequest;
import com.veylora.dto.common.PagedResponse;
import com.veylora.entity.CreditCard;
import com.veylora.enums.CardCategory;
import com.veylora.exception.ResourceNotFoundException;
import com.veylora.mapper.EntityMapper;
import com.veylora.repository.CreditCardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CreditCardService {

    private final CreditCardRepository creditCardRepository;
    private final EntityMapper mapper;

    @Transactional(readOnly = true)
    public PagedResponse<CreditCardResponse> getCards(String query, Pageable pageable) {
        if (query != null && !query.isBlank()) {
            return PagedResponse.from(
                    creditCardRepository.searchActiveCards(query.trim(), pageable)
                            .map(mapper::toCreditCardResponse)
            );
        }
        return PagedResponse.from(
                creditCardRepository.findByActiveStatusTrue(pageable)
                        .map(mapper::toCreditCardResponse)
        );
    }

    @Transactional(readOnly = true)
    public CreditCardResponse getCardById(Long id) {
        CreditCard card = creditCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Credit card not found with id: " + id));
        return mapper.toCreditCardResponse(card);
    }

    @Transactional(readOnly = true)
    public List<CreditCardResponse> getCardsByCategory(CardCategory category) {
        return creditCardRepository.findByCardCategoryAndActiveStatusTrue(category).stream()
                .map(mapper::toCreditCardResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<CreditCardResponse> getFeaturedCards() {
        return creditCardRepository.findByFeaturedTrueAndActiveStatusTrue().stream()
                .map(mapper::toCreditCardResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> getCardBenefits(Long id) {
        return getCardById(id).getBenefits();
    }

    @Transactional
    public CreditCardResponse createCard(CreditCardUpsertRequest request) {
        CreditCard card = CreditCard.builder()
                .cardName(request.getCardName().trim())
                .cardCategory(request.getCardCategory())
                .tagline(request.getTagline())
                .description(request.getDescription().trim())
                .benefits(request.getBenefits().trim())
                .cardColor(request.getCardColor().trim())
                .cardImage(request.getCardImage())
                .annualFee(request.getAnnualFee())
                .rewardInformation(request.getRewardInformation().trim())
                .featured(request.isFeatured())
                .activeStatus(request.isActiveStatus())
                .build();
        return mapper.toCreditCardResponse(creditCardRepository.save(card));
    }

    @Transactional
    public CreditCardResponse updateCard(Long id, CreditCardUpsertRequest request) {
        CreditCard card = creditCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Credit card not found with id: " + id));
        card.setCardName(request.getCardName().trim());
        card.setCardCategory(request.getCardCategory());
        card.setTagline(request.getTagline());
        card.setDescription(request.getDescription().trim());
        card.setBenefits(request.getBenefits().trim());
        card.setCardColor(request.getCardColor().trim());
        card.setCardImage(request.getCardImage());
        card.setAnnualFee(request.getAnnualFee());
        card.setRewardInformation(request.getRewardInformation().trim());
        card.setFeatured(request.isFeatured());
        card.setActiveStatus(request.isActiveStatus());
        return mapper.toCreditCardResponse(creditCardRepository.save(card));
    }

    @Transactional
    public void deactivateCard(Long id) {
        CreditCard card = creditCardRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Credit card not found with id: " + id));
        card.setActiveStatus(false);
        creditCardRepository.save(card);
    }
}
