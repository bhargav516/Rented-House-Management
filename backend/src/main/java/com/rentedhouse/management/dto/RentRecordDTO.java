package com.rentedhouse.management.dto;

import com.rentedhouse.management.entity.RentRecord;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RentRecordDTO {
    private Long id;
    private Long houseId;
    private String houseName;
    private String buildingName;
    private String floorName;
    private Long tenantId;
    private String tenantName;
    private String tenantEmail;
    private String tenantPhone;
    private Integer month;
    private Integer year;
    private BigDecimal baseRent;
    private BigDecimal maintenanceCharge;
    private BigDecimal electricityCharge;
    private BigDecimal arrears;
    private BigDecimal totalAmount;
    private BigDecimal paidAmount;
    private BigDecimal balance;
    private String status;
    private LocalDate dueDate;
    private String notes;
    private LocalDateTime generatedAt;
    private List<RentTransactionDTO> transactions;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

