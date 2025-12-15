package com.rentedhouse.management.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FinalSettlementRequest {
    private Long houseId;
    private Long tenantId;
    private LocalDate moveOutDate;
    private BigDecimal actualElectricityBill; // Actual electricity bill if available
    private BigDecimal finalPaymentReceived; // Amount received from tenant
    private BigDecimal securityDepositRefunded; // Amount refunded from deposit
    private String paymentMethod;
    private String notes;
    private Boolean markAsPaid; // If true, creates payment transaction
}

