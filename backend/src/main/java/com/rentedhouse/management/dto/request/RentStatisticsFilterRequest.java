package com.rentedhouse.management.dto.request;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RentStatisticsFilterRequest {
    // Optional: Filter by specific building
    private Long buildingId;
    
    // Optional: Filter by specific floor
    private Long floorId;
    
    // Number of months to fetch (default 12)
    private Integer numberOfMonths;
}

