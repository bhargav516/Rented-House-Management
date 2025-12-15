package com.rentedhouse.management.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AssignTenantRequest {
    
    @NotNull(message = "House ID is required")
    private Long houseId;
    
    @NotNull(message = "Tenant ID is required")
    private Long tenantId;
    
    // Optional: Override base rent for this tenant
    private BigDecimal baseRent;
    
    // Optional: Override maintenance charge for this tenant
    private BigDecimal maintenanceCharge;
    
    // Optional: Override security deposit for this tenant
    private BigDecimal securityDeposit;
}

