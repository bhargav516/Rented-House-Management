package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.FloorDTO;
import com.rentedhouse.management.dto.request.FloorRequest;
import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.security.JwtUtil;
import com.rentedhouse.management.service.FloorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/floors")
@RequiredArgsConstructor
public class FloorController {
    
    private final FloorService floorService;
    private final JwtUtil jwtUtil;
    
    @PostMapping
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<FloorDTO>> createFloor(
            @Valid @RequestBody FloorRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        FloorDTO floor = floorService.createFloor(request, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Floor created successfully", floor));
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<FloorDTO>> getFloorById(@PathVariable Long id) {
        FloorDTO floor = floorService.getFloorById(id);
        return ResponseEntity.ok(ApiResponse.success(floor));
    }
    
    @GetMapping("/building/{buildingId}")
    public ResponseEntity<ApiResponse<List<FloorDTO>>> getFloorsByBuilding(@PathVariable Long buildingId) {
        List<FloorDTO> floors = floorService.getFloorsByBuilding(buildingId);
        return ResponseEntity.ok(ApiResponse.success(floors));
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<FloorDTO>> updateFloor(
            @PathVariable Long id,
            @Valid @RequestBody FloorRequest request,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        FloorDTO floor = floorService.updateFloor(id, request, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Floor updated successfully", floor));
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<Void>> deleteFloor(
            @PathVariable Long id,
            @RequestHeader("Authorization") String token) {
        
        Long landlordId = extractUserIdFromToken(token);
        floorService.deleteFloor(id, landlordId);
        return ResponseEntity.ok(ApiResponse.success("Floor deleted successfully", null));
    }
    
    private Long extractUserIdFromToken(String token) {
        String jwt = token.substring(7); // Remove "Bearer " prefix
        return jwtUtil.extractUserId(jwt);
    }
}

