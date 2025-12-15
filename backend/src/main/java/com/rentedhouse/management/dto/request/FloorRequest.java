package com.rentedhouse.management.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FloorRequest {
    
    @NotNull(message = "Floor number is required")
    private Integer floorNumber;
    
    private String floorName;
    private String description;
    
    @NotNull(message = "Building ID is required")
    private Long buildingId;
}

