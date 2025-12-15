package com.rentedhouse.management.dto.request;

import com.rentedhouse.management.entity.Building;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BuildingRequest {
    
    @NotBlank(message = "Building name is required")
    private String name;
    
    @NotBlank(message = "Address is required")
    private String address;
    
    private String city;
    private String state;
    private String pincode;
    private String description;
    
    @NotNull(message = "Total floors is required")
    private Integer totalFloors;
    
    private Building.BuildingStatus status;
}

