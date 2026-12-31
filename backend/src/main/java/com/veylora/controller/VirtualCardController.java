package com.veylora.controller;

import com.veylora.dto.virtualcard.VirtualCardResponse;
import com.veylora.security.SecurityContextHelper;
import com.veylora.service.VirtualCardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/virtual-cards")
@RequiredArgsConstructor
@Tag(name = "Virtual Cards", description = "Demonstration virtual credit card lifecycle (masked numbers only)")
public class VirtualCardController {

    private final VirtualCardService virtualCardService;
    private final SecurityContextHelper securityHelper;

    @GetMapping
    @Operation(summary = "Get logged-in user's virtual cards")
    public ResponseEntity<List<VirtualCardResponse>> listMine() {
        return ResponseEntity.ok(virtualCardService.getUserCards(securityHelper.getCurrentUserId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get virtual card details by ID")
    public ResponseEntity<VirtualCardResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(virtualCardService.getUserCardById(securityHelper.getCurrentUserId(), id));
    }

    @GetMapping("/reference/{reference}")
    @Operation(summary = "Get virtual card linked to an application reference")
    public ResponseEntity<VirtualCardResponse> getByReference(@PathVariable String reference) {
        return virtualCardService.getUserCardByReference(securityHelper.getCurrentUserId(), reference)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PatchMapping("/{id}/activate")
    @Operation(summary = "Activate a virtual card")
    public ResponseEntity<VirtualCardResponse> activate(@PathVariable Long id) {
        return ResponseEntity.ok(virtualCardService.activateCard(securityHelper.getCurrentUserId(), id));
    }

    @PatchMapping("/{id}/block")
    @Operation(summary = "Block a virtual card")
    public ResponseEntity<VirtualCardResponse> block(@PathVariable Long id) {
        return ResponseEntity.ok(virtualCardService.blockCard(securityHelper.getCurrentUserId(), id));
    }

    @PatchMapping("/{id}/unblock")
    @Operation(summary = "Unblock a virtual card")
    public ResponseEntity<VirtualCardResponse> unblock(@PathVariable Long id) {
        return ResponseEntity.ok(virtualCardService.unblockCard(securityHelper.getCurrentUserId(), id));
    }
}
