package com.rentedhouse.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MonthlyRentStatisticsDTO {
    private Integer year;
    private Integer month;
    private String monthName; // e.g., "Jan 2025"
    
    // Expected rent (total amount generated for the month)
    private BigDecimal expectedAmount;
    
    // Actually received (total payments made)
    private BigDecimal receivedAmount;
    
    // Outstanding arrears (balance due)
    private BigDecimal arrearsAmount;
    
    // Collection rate percentage (received/expected * 100)
    private Double collectionRate;
    
    // Number of houses occupied
    private Integer occupiedHouses;
    
    // Number of rent records
    private Integer totalRentRecords;
}

