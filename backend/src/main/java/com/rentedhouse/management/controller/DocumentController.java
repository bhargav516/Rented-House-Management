package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.entity.Document;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.repository.UserRepository;
import com.rentedhouse.management.security.JwtUtil;
import com.rentedhouse.management.service.FileStorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
public class DocumentController {
    
    private final FileStorageService fileStorageService;
    private final UserRepository userRepository;
    private final JwtUtil jwtUtil;
    
    @PostMapping("/upload-tenant-document")
    @PreAuthorize("hasRole('LANDLORD')")
    public ResponseEntity<ApiResponse<String>> uploadTenantDocument(
            @RequestParam("file") MultipartFile file,
            @RequestParam("userId") Long userId,
            @RequestParam("documentType") Document.DocumentType documentType,
            @RequestHeader("Authorization") String token) {
        
        User tenant = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        if (tenant.getRole() != User.UserRole.TENANT) {
            throw new RuntimeException("User is not a tenant");
        }
        
        String filePath = fileStorageService.storeFile(file, tenant, documentType, null);
        
        // Update user's aadhar document path if it's an AADHAR document
        if (documentType == Document.DocumentType.AADHAR_CARD) {
            tenant.setAadharDocumentPath(filePath);
            userRepository.save(tenant);
        }
        
        return ResponseEntity.ok(ApiResponse.success("Document uploaded successfully", filePath));
    }
    
    @GetMapping("/download/{userId}/{documentType}")
    @PreAuthorize("hasAnyRole('LANDLORD', 'TENANT')")
    public ResponseEntity<byte[]> downloadDocument(
            @PathVariable Long userId,
            @PathVariable Document.DocumentType documentType) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String filePath = null;
        if (documentType == Document.DocumentType.AADHAR_CARD) {
            filePath = user.getAadharDocumentPath();
        } else if (documentType == Document.DocumentType.PROFILE_PHOTO) {
            filePath = user.getProfileImagePath();
        }
        
        if (filePath == null) {
            throw new RuntimeException("Document not found");
        }
        
        byte[] data = fileStorageService.loadFile(filePath);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .contentType(MediaType.IMAGE_JPEG)
                .body(data);
    }
    
    private Long extractUserIdFromToken(String token) {
        String jwt = token.substring(7); // Remove "Bearer " prefix
        return jwtUtil.extractUserId(jwt);
    }
}

