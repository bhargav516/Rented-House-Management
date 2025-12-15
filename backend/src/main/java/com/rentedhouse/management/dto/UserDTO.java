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
public class UserDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private String phoneNumber;
    private String role;
    private String status;
    private String aadharNumber;
    private String aadharDocumentPath;
    private String profileImagePath;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // For tenant-house relationship
    private Long currentHouseId;
    private String currentHouseName;
    private String currentBuildingName;
}
