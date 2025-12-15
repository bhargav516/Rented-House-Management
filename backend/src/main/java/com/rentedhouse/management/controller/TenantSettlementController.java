package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.TenantSettlementDTO;
import com.rentedhouse.management.dto.request.FinalSettlementRequest;
import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.security.JwtUtil;
import com.rentedhouse.management.service.TenantSettlementService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/settlement")
@RequiredArgsConstructor
public class TenantSettlementController {
    
    private final TenantSettlementService settlementService;
    private final JwtUtil jwtUtil;
    
    /**
     * Calculate settlement for tenant moving out
     */
    @GetMapping("/calculate/{houseId}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<TenantSettlementDTO>> calculateSettlement(
            @PathVariable Long houseId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate moveOutDate) {
        
        TenantSettlementDTO settlement = settlementService.calculateSettlement(houseId, moveOutDate);
        return ResponseEntity.ok(ApiResponse.success("Settlement calculated successfully", settlement));
    }
    
    /**
     * Process final settlement and optionally record payment
     */
    @PostMapping("/process")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<String>> processFinalSettlement(
            @RequestBody FinalSettlementRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        settlementService.processFinalSettlement(request, landlordId);
        
        return ResponseEntity.ok(ApiResponse.success("Final settlement processed successfully", null));
    }
    
    private Long extractUserIdFromToken(String token) {
        String jwt = token.substring(7); // Remove "Bearer " prefix
        return jwtUtil.extractUserId(jwt);
    }
}

