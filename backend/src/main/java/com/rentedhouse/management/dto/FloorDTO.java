package com.rentedhouse.management.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FloorDTO {
    private Long id;
    private Integer floorNumber;
    private String floorName;
    private String description;
    private Long buildingId;
    private String buildingName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer totalHouses;
    private Integer occupiedHouses;
    private Integer vacantHouses;
}

