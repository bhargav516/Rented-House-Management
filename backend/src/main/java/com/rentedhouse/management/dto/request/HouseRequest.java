package com.rentedhouse.management.dto.request;

import com.rentedhouse.management.entity.House;
import jakarta.validation.constraints.NotBlank;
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
public class HouseRequest {
    
    @NotBlank(message = "House number is required")
    private String houseNumber;
    
    @NotBlank(message = "House name is required")
    private String houseName;
    
    @NotNull(message = "House type is required")
    private House.HouseType houseType;
    
    @NotNull(message = "Number of rooms is required")
    private Integer numberOfRooms;
    
    private Integer numberOfBathrooms;
    private Double areaInSqFt;
    
    private BigDecimal securityDeposit;
    private String amenities;
    private String description;
    private String electricityAccountId;
    
    @NotNull(message = "Base rent is required")
    private BigDecimal baseRent;
    
    private BigDecimal maintenanceCharge;
    
    @NotNull(message = "Floor ID is required")
    private Long floorId;
    
    private House.HouseStatus status;
}

