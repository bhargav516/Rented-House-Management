package com.rentedhouse.management.repository;

import com.rentedhouse.management.entity.RentTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RentTransactionRepository extends JpaRepository<RentTransaction, Long> {
    
    List<RentTransaction> findByRentRecordIdOrderByPaymentDateDesc(Long rentRecordId);
    
    List<RentTransaction> findByRecordedByIdOrderByCreatedAtDesc(Long recordedById);
}

