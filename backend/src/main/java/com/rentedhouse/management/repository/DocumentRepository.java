package com.rentedhouse.management.repository;

import com.rentedhouse.management.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    
    List<Document> findByUserId(Long userId);
    
    List<Document> findByHouseId(Long houseId);
    
    List<Document> findByDocumentType(Document.DocumentType documentType);
    
    List<Document> findByUserIdAndDocumentType(Long userId, Document.DocumentType documentType);
}

