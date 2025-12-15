package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.BuildingDTO;
import com.rentedhouse.management.dto.request.BuildingRequest;
import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.security.JwtUtil;
import com.rentedhouse.management.service.BuildingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/buildings")
@RequiredArgsConstructor
public class BuildingController {
    
    private final BuildingService buildingService;
    private final JwtUtil jwtUtil;
    
    @PostMapping
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<BuildingDTO>> createBuilding(
            @Valid @RequestBody BuildingRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        BuildingDTO building = buildingService.createBuilding(request, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Building created successfully", building));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BuildingDTO>> getBuildingById(@PathVariable Long id) {
        BuildingDTO building = buildingService.getBuildingById(id);
        return ResponseEntity.ok(ApiResponse.success(building));
    }
    
    @GetMapping("/landlord/{landlordId}")
    public ResponseEntity<ApiResponse<List<BuildingDTO>>> getBuildingsByLandlord(@PathVariable Long landlordId) {
        List<BuildingDTO> buildings = buildingService.getBuildingsByLandlord(landlordId);
        return ResponseEntity.ok(ApiResponse.success(buildings));
    }
    
    @GetMapping
    public ResponseEntity<ApiResponse<List<BuildingDTO>>> getAllBuildings() {
        List<BuildingDTO> buildings = buildingService.getAllBuildings();
        return ResponseEntity.ok(ApiResponse.success(buildings));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<BuildingDTO>> updateBuilding(
            @PathVariable Long id,
            @Valid @RequestBody BuildingRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        BuildingDTO building = buildingService.updateBuilding(id, request, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Building updated successfully", building));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<Void>> deleteBuilding(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        buildingService.deleteBuilding(id, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Building deleted successfully", null));
    }
    
    private Long extractUserIdFromToken(String token) {
        String jwt = token.substring(7); // Remove "Bearer " prefix
        return jwtUtil.extractUserId(jwt);
    }
}

