package com.rentedhouse.management.repository;

import com.rentedhouse.management.entity.House;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HouseRepository extends JpaRepository<House, Long> {
    
    List<House> findByFloorId(Long floorId);
    
    List<House> findByOccupancyStatus(House.OccupancyStatus occupancyStatus);
    
    List<House> findByTenantId(Long tenantId);
    
    Optional<House> findByFloorIdAndHouseNumber(Long floorId, String houseNumber);
    
    @Query("SELECT h FROM House h WHERE h.floor.building.id = :buildingId")
    List<House> findByBuildingId(Long buildingId);
    
    @Query("SELECT h FROM House h WHERE h.floor.building.landlord.id = :landlordId")
    List<House> findByLandlordId(Long landlordId);
    
    @Query("SELECT h FROM House h WHERE h.floor.building.id = :buildingId AND h.occupancyStatus = :status")
    List<House> findByBuildingIdAndOccupancyStatus(Long buildingId, House.OccupancyStatus status);
    
    @Query("SELECT h FROM House h WHERE h.floor.building.landlord.id = :landlordId AND h.occupancyStatus = :status")
    List<House> findByFloorBuildingLandlordIdAndOccupancyStatus(Long landlordId, House.OccupancyStatus status);
}

