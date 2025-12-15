package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.UserDTO;
import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {
    
    private final UserService userService;
    
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('LANDLORD', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserDTO>> getUserById(@PathVariable Long id) {
        UserDTO user = userService.getUserById(id);
        return ResponseEntity.ok(ApiResponse.success(user));
    }
    
    @GetMapping("/tenants")
    @PreAuthorize("hasAnyRole('LANDLORD', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAllTenants() {
        List<UserDTO> tenants = userService.getAllTenants();
        return ResponseEntity.ok(ApiResponse.success("Tenants fetched successfully", tenants));
    }
    
    @GetMapping("/tenants/available")
    @PreAuthorize("hasAnyRole('LANDLORD', 'ADMIN')")
    public ResponseEntity<ApiResponse<List<UserDTO>>> getAvailableTenants() {
        List<UserDTO> tenants = userService.getAvailableTenants();
        return ResponseEntity.ok(ApiResponse.success("Available tenants fetched successfully", tenants));
    }
    
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('LANDLORD', 'ADMIN')")
    public ResponseEntity<ApiResponse<UserDTO>> updateUserStatus(
            @PathVariable Long id,
            @RequestParam User.UserStatus status) {
        UserDTO user = userService.updateUserStatus(id, status);
        return ResponseEntity.ok(ApiResponse.success("User status updated successfully", user));
    }
}

