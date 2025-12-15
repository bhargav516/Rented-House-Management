package com.rentedhouse.management.dto;

import com.rentedhouse.management.entity.Building;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BuildingDTO {
    private Long id;
    private String name;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String description;
    private Integer totalFloors;
    private Long landlordId;
    private String landlordName;
    private Building.BuildingStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer totalHouses;
    private Integer occupiedHouses;
    private Integer vacantHouses;
}

