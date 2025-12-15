package com.rentedhouse.management.controller;

import com.rentedhouse.management.dto.response.ApiResponse;
import com.rentedhouse.management.entity.Document;
import com.rentedhouse.management.entity.House;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.repository.HouseRepository;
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
@RequestMapping("/files")
@RequiredArgsConstructor
public class FileController {
    
    private final FileStorageService fileStorageService;
    private final UserRepository userRepository;
    private final HouseRepository houseRepository;
    private final JwtUtil jwtUtil;
    
    @PostMapping("/upload")
    @PreAuthorize("hasAnyRole('LANDLORD', 'TENANT')")
    public ResponseEntity<ApiResponse<String>> uploadFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam("documentType") Document.DocumentType documentType,
            @RequestParam(value = "houseId", required = false) Long houseId,
            @RequestHeader("Authorization") String token) {
        
        Long userId = extractUserIdFromToken(token);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        House house = null;
        if (houseId != null) {
            house = houseRepository.findById(houseId)
                    .orElseThrow(() -> new RuntimeException("House not found"));
        }
        
        String filePath = fileStorageService.storeFile(file, user, documentType, house);
        return ResponseEntity.ok(ApiResponse.success("File uploaded successfully", filePath));
    }
    
    @GetMapping("/download")
    @PreAuthorize("hasAnyRole('LANDLORD', 'TENANT')")
    public ResponseEntity<byte[]> downloadFile(@RequestParam("filePath") String filePath) {
        byte[] data = fileStorageService.loadFile(filePath);
        
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filePath + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(data);
    }
    
    private Long extractUserIdFromToken(String token) {
        String jwt = token.substring(7); // Remove "Bearer " prefix
        return jwtUtil.extractUserId(jwt);
    }
}

