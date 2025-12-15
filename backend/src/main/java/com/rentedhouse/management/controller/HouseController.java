package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.HouseDTO;
import com.rentedhouse.management.dto.request.AssignTenantRequest;
import com.rentedhouse.management.dto.request.HouseRequest;
import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.security.JwtUtil;
import com.rentedhouse.management.service.HouseService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/houses")
@RequiredArgsConstructor
public class HouseController {
    
    private final HouseService houseService;
    private final JwtUtil jwtUtil;
    
    @PostMapping
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<HouseDTO>> createHouse(
            @Valid @RequestBody HouseRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        HouseDTO house = houseService.createHouse(request, landlordId);
        return ResponseEntity.ok(ApiResponse.success("House created successfully", house));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<HouseDTO>> getHouseById(@PathVariable Long id) {
        HouseDTO house = houseService.getHouseById(id);
        return ResponseEntity.ok(ApiResponse.success(house));
    }
    
    @GetMapping("/floor/{floorId}")
    public ResponseEntity<ApiResponse<List<HouseDTO>>> getHousesByFloor(@PathVariable Long floorId) {
        List<HouseDTO> houses = houseService.getHousesByFloor(floorId);
        return ResponseEntity.ok(ApiResponse.success(houses));
    }
    
    @GetMapping("/building/{buildingId}")
    public ResponseEntity<ApiResponse<List<HouseDTO>>> getHousesByBuilding(@PathVariable Long buildingId) {
        List<HouseDTO> houses = houseService.getHousesByBuilding(buildingId);
        return ResponseEntity.ok(ApiResponse.success(houses));
    }
    
    @GetMapping("/landlord/{landlordId}")
    public ResponseEntity<ApiResponse<List<HouseDTO>>> getHousesByLandlord(@PathVariable Long landlordId) {
        List<HouseDTO> houses = houseService.getHousesByLandlord(landlordId);
        return ResponseEntity.ok(ApiResponse.success(houses));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<HouseDTO>> updateHouse(
            @PathVariable Long id,
            @Valid @RequestBody HouseRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        HouseDTO house = houseService.updateHouse(id, request, landlordId);
        return ResponseEntity.ok(ApiResponse.success("House updated successfully", house));
    }
    
    @PostMapping("/assign-tenant")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<HouseDTO>> assignTenant(
            @Valid @RequestBody AssignTenantRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        HouseDTO house = houseService.assignTenant(request, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Tenant assigned successfully", house));
    }
    
    @PostMapping("/{id}/remove-tenant")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<HouseDTO>> removeTenant(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        HouseDTO house = houseService.removeTenant(id, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Tenant removed successfully", house));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<Void>> deleteHouse(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        houseService.deleteHouse(id, landlordId);
        return ResponseEntity.ok(ApiResponse.success("House deleted successfully", null));
    }
    
    private Long extractUserIdFromToken(String token) {
        String jwt = token.substring(7); // Remove "Bearer " prefix
        return jwtUtil.extractUserId(jwt);
    }
}

