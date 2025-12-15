package com.rentedhouse.management.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.rentedhouse.management.entity.House;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class HouseDTO {
    private Long id;
    private String houseNumber;
    private String houseName;
    private House.HouseType houseType;
    private Integer numberOfRooms;
    private Integer numberOfBathrooms;
    private Double areaInSqFt;
    private BigDecimal securityDeposit;
    private String amenities;
    private String description;
    private String electricityAccountId;
    private BigDecimal baseRent;
    private BigDecimal maintenanceCharge;
    private Long floorId;
    private Integer floorNumber;
    private Long buildingId;
    private String buildingName;
    private Long tenantId;
    private String tenantName;
    private String tenantEmail;
    private String tenantPhone;
    private House.OccupancyStatus occupancyStatus;
    private House.HouseStatus status;
    private LocalDateTime occupiedDate;
    private LocalDateTime vacatedDate;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}

