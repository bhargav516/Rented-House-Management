package com.rentedhouse.management.service;

import com.rentedhouse.management.entity.Document;
import com.rentedhouse.management.entity.House;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.repository.DocumentRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@Slf4j
public class FileStorageService {
    
    private final Path fileStorageLocation;
    private final DocumentRepository documentRepository;
    
    public FileStorageService(@Value("${file.upload.dir}") String uploadDir,
                             DocumentRepository documentRepository) {
        this.fileStorageLocation = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.documentRepository = documentRepository;
        
        try {
            Files.createDirectories(this.fileStorageLocation);
        } catch (Exception ex) {
            throw new RuntimeException("Could not create the directory for uploaded files.", ex);
        }
    }
    
    public String storeFile(MultipartFile file, User user, Document.DocumentType documentType, House house) {
        String originalFilename = StringUtils.cleanPath(file.getOriginalFilename());
        String fileExtension = originalFilename.substring(originalFilename.lastIndexOf("."));
        String fileName = UUID.randomUUID().toString() + fileExtension;
        
        try {
            // Create user-specific directory
            Path userDirectory = this.fileStorageLocation.resolve(user.getId().toString());
            Files.createDirectories(userDirectory);
            
            // Copy file to the target location
            Path targetLocation = userDirectory.resolve(fileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            
            // Save document metadata
            Document document = Document.builder()
                    .fileName(originalFilename)
                    .filePath(targetLocation.toString())
                    .fileType(file.getContentType())
                    .fileSize(file.getSize())
                    .documentType(documentType)
                    .user(user)
                    .house(house)
                    .build();
            
            documentRepository.save(document);
            
            log.info("File stored successfully: {}", fileName);
            return targetLocation.toString();
            
        } catch (IOException ex) {
            log.error("Could not store file {}. Error: {}", fileName, ex.getMessage());
            throw new RuntimeException("Could not store file " + fileName + ". Please try again!", ex);
        }
    }
    
    public byte[] loadFile(String filePath) {
        try {
            Path file = Paths.get(filePath);
            return Files.readAllBytes(file);
        } catch (IOException ex) {
            log.error("Could not read file {}. Error: {}", filePath, ex.getMessage());
            throw new RuntimeException("Could not read file. Please try again!", ex);
        }
    }
    
    public void deleteFile(String filePath) {
        try {
            Path file = Paths.get(filePath);
            Files.deleteIfExists(file);
            log.info("File deleted successfully: {}", filePath);
        } catch (IOException ex) {
            log.error("Could not delete file {}. Error: {}", filePath, ex.getMessage());
        }
    }
}

