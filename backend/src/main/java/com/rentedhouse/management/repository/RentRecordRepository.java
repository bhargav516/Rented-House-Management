package com.rentedhouse.management.repository;

import com.rentedhouse.management.entity.RentRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RentRecordRepository extends JpaRepository<RentRecord, Long> {
    
    Optional<RentRecord> findByHouseIdAndMonthAndYear(Long houseId, Integer month, Integer year);
    
    List<RentRecord> findByHouseIdOrderByYearDescMonthDesc(Long houseId);
    
    List<RentRecord> findByTenantIdOrderByYearDescMonthDesc(Long tenantId);
    
    List<RentRecord> findByMonthAndYear(Integer month, Integer year);
    
    @Query("SELECT r FROM RentRecord r WHERE r.house.floor.building.landlord.id = :landlordId " +
           "AND r.month = :month AND r.year = :year ORDER BY r.house.floor.building.name, r.house.houseName")
    List<RentRecord> findByLandlordAndMonthAndYear(@Param("landlordId") Long landlordId, 
                                                    @Param("month") Integer month, 
                                                    @Param("year") Integer year);
    
    @Query("SELECT r FROM RentRecord r WHERE r.house.floor.building.landlord.id = :landlordId " +
           "ORDER BY r.year DESC, r.month DESC")
    List<RentRecord> findByLandlordOrderByYearDescMonthDesc(@Param("landlordId") Long landlordId);
    
    @Query("SELECT r FROM RentRecord r WHERE r.house.floor.building.landlord.id = :landlordId " +
           "AND r.status IN ('PENDING', 'PARTIAL_PAID', 'OVERDUE') " +
           "ORDER BY r.dueDate ASC")
    List<RentRecord> findPendingRentsByLandlord(@Param("landlordId") Long landlordId);
    
    @Query("SELECT r FROM RentRecord r " +
           "JOIN FETCH r.house h " +
           "JOIN FETCH h.floor f " +
           "JOIN FETCH f.building b " +
           "WHERE b.landlord.id = :landlordId")
    List<RentRecord> findByLandlordId(@Param("landlordId") Long landlordId);
}

