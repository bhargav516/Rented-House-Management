package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.MonthlyRentStatisticsDTO;
import com.rentedhouse.management.dto.RentRecordDTO;
import com.rentedhouse.management.dto.request.GenerateRentRequest;
import com.rentedhouse.management.dto.request.RecordPaymentRequest;
import com.rentedhouse.management.dto.request.RentStatisticsFilterRequest;
import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.security.JwtUtil;
import com.rentedhouse.management.service.RentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/rents")
@RequiredArgsConstructor
public class RentController {
    
    private final RentService rentService;
    private final JwtUtil jwtUtil;
    
    /**
     * Generate rent for all occupied houses for a specific month
     */
    @PostMapping("/generate")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<List<RentRecordDTO>>> generateRent(
            @RequestBody GenerateRentRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        List<RentRecordDTO> rentRecords = rentService.generateRentForMonth(landlordId, request);
        
        return ResponseEntity.ok(ApiResponse.success(
                "Rent generated successfully for " + rentRecords.size() + " houses", 
                rentRecords));
    }
    
    /**
     * Record a payment for a rent record
     */
    @PostMapping("/payment")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<RentRecordDTO>> recordPayment(
            @RequestBody RecordPaymentRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        RentRecordDTO rentRecord = rentService.recordPayment(request, landlordId);
        
        return ResponseEntity.ok(ApiResponse.success("Payment recorded successfully", rentRecord));
    }
    
    /**
     * Get rents for a specific month and year
     */
    @GetMapping("/month/{year}/{month}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<List<RentRecordDTO>>> getRentsByMonth(
            @PathVariable Integer year,
            @PathVariable Integer month,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        List<RentRecordDTO> rentRecords = rentService.getRentsByLandlordAndMonth(landlordId, month, year);
        
        return ResponseEntity.ok(ApiResponse.success(
                "Rent records fetched successfully", 
                rentRecords));
    }
    
    /**
     * Get all pending/unpaid rents
     */
    @GetMapping("/pending")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<List<RentRecordDTO>>> getPendingRents(
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        List<RentRecordDTO> rentRecords = rentService.getPendingRents(landlordId);
        
        return ResponseEntity.ok(ApiResponse.success(
                "Pending rent records fetched successfully", 
                rentRecords));
    }
    
    /**
     * Get rent record by ID
     */
    @GetMapping("/{rentRecordId}")
    @PreAuthorize("hasAnyRole('LANDLORD', 'TENANT')")
    public ResponseEntity<ApiResponse<RentRecordDTO>> getRentRecordById(
            @PathVariable Long rentRecordId) {
        
        RentRecordDTO rentRecord = rentService.getRentRecordById(rentRecordId);
        return ResponseEntity.ok(ApiResponse.success("Rent record fetched successfully", rentRecord));
    }
    
    /**
     * Get rent history for a house
     */
    @GetMapping("/house/{houseId}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<List<RentRecordDTO>>> getRentHistoryByHouse(
            @PathVariable Long houseId) {
        
        List<RentRecordDTO> rentRecords = rentService.getRentHistoryByHouse(houseId);
        return ResponseEntity.ok(ApiResponse.success(
                "Rent history fetched successfully", 
                rentRecords));
    }
    
    /**
     * Get rent history for a tenant
     */
    @GetMapping("/tenant/{tenantId}")
    @PreAuthorize("hasAnyRole('LANDLORD', 'TENANT')")
    public ResponseEntity<ApiResponse<List<RentRecordDTO>>> getRentHistoryByTenant(
            @PathVariable Long tenantId,
            @RequestHeader("Authorization") String token) {
        
        // Tenants can only view their own history
        Long requestingUserId = extractUserIdFromToken(token);
        String role = jwtUtil.extractRole(token.substring(7));
        
        if ("TENANT".equals(role) && !requestingUserId.equals(tenantId)) {
            return ResponseEntity.status(403)
                    .body(ApiResponse.error("You can only view your own rent history"));
        }
        
        List<RentRecordDTO> rentRecords = rentService.getRentHistoryByTenant(tenantId);
        return ResponseEntity.ok(ApiResponse.success(
                "Rent history fetched successfully", 
                rentRecords));
    }
    
    /**
     * Get monthly rent statistics with optional filters
     */
    @GetMapping("/statistics/monthly")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<List<MonthlyRentStatisticsDTO>>> getMonthlyStatistics(
            @RequestParam(required = false) Long buildingId,
            @RequestParam(required = false) Long floorId,
            @RequestParam(required = false, defaultValue = "12") Integer numberOfMonths,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        
        RentStatisticsFilterRequest filter = RentStatisticsFilterRequest.builder()
                .buildingId(buildingId)
                .floorId(floorId)
                .numberOfMonths(numberOfMonths)
                .build();
        
        List<MonthlyRentStatisticsDTO> statistics = rentService.getMonthlyStatistics(landlordId, filter);
        return ResponseEntity.ok(ApiResponse.success(
                "Monthly statistics fetched successfully", statistics));
    }
    
    /**
     * Extract user ID from JWT token
     */
    private Long extractUserIdFromToken(String token) {
        String jwt = token.substring(7); // Remove "Bearer " prefix
        return jwtUtil.extractUserId(jwt);
    }
}

