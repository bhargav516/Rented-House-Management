package com.rentedhouse.management.repository;

import com.rentedhouse.management.entity.Building;
import com.rentedhouse.management.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BuildingRepository extends JpaRepository<Building, Long> {
    
    List<Building> findByLandlord(User landlord);
    
    List<Building> findByLandlordId(Long landlordId);
    
    List<Building> findByStatus(Building.BuildingStatus status);
    
    List<Building> findByCity(String city);
}

