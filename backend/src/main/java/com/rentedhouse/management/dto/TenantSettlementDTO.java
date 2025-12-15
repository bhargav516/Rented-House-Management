package com.rentedhouse.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TenantSettlementDTO {
    private Long houseId;
    private String houseName;
    private Long tenantId;
    private String tenantName;
    private String tenantPhone;
    
    // Occupancy details
    private LocalDate occupiedDate;
    private LocalDate moveOutDate; // Today or specified date
    private Integer totalDaysOccupied;
    
    // Current month prorated rent
    private Integer currentMonth;
    private Integer currentYear;
    private Integer daysInCurrentMonth;
    private Integer daysOccupiedInCurrentMonth;
    private BigDecimal baseRentPerDay;
    private BigDecimal proratedRent;
    private BigDecimal proratedMaintenance;
    
    // Pending charges
    private BigDecimal pendingRentArrears; // From previous months
    private BigDecimal estimatedElectricity; // Current month electricity
    
    // Totals
    private BigDecimal totalDue; // Prorated + Arrears + Electricity
    private BigDecimal securityDeposit;
    private BigDecimal finalAmount; // Total Due - Security Deposit
    
    // Pending rent records
    private List<RentRecordDTO> pendingRentRecords;
    
    // Notes
    private String notes;
}

