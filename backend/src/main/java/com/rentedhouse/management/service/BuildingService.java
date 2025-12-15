package com.rentedhouse.management.service;

import com.rentedhouse.management.dto.BuildingDTO;
import com.rentedhouse.management.dto.request.BuildingRequest;
import com.rentedhouse.management.entity.Building;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.exception.ResourceNotFoundException;
import com.rentedhouse.management.mapper.EntityMapper;
import com.rentedhouse.management.repository.BuildingRepository;
import com.rentedhouse.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class BuildingService {
    
    private final BuildingRepository buildingRepository;
    private final UserRepository userRepository;
    private final EntityMapper entityMapper;
    
    @CacheEvict(value = "buildings", allEntries = true)
    public BuildingDTO createBuilding(BuildingRequest request, Long landlordId) {
        User landlord = userRepository.findById(landlordId)
                .orElseThrow(() -> new ResourceNotFoundException("Landlord not found with id: " + landlordId));
        
        if (landlord.getRole() != User.UserRole.LANDLORD) {
            throw new IllegalArgumentException("User is not a landlord");
        }
        
        Building building = Building.builder()
                .name(request.getName())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .description(request.getDescription())
                .totalFloors(request.getTotalFloors())
                .landlord(landlord)
                .status(request.getStatus() != null ? request.getStatus() : Building.BuildingStatus.ACTIVE)
                .build();
        
        Building savedBuilding = buildingRepository.save(building);
        log.info("Building created successfully with id: {}", savedBuilding.getId());
        
        return entityMapper.toBuildingDTO(savedBuilding);
    }
    
    @Cacheable(value = "buildings", key = "#id")
    @Transactional(readOnly = true)
    public BuildingDTO getBuildingById(Long id) {
        Building building = buildingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Building not found with id: " + id));
        return entityMapper.toBuildingDTO(building);
    }
    
    @Cacheable(value = "buildings", key = "'landlord_' + #landlordId")
    @Transactional(readOnly = true)
    public List<BuildingDTO> getBuildingsByLandlord(Long landlordId) {
        List<Building> buildings = buildingRepository.findByLandlordId(landlordId);
        return buildings.stream()
                .map(entityMapper::toBuildingDTO)
                .collect(Collectors.toList());
    }
    
    @CacheEvict(value = "buildings", allEntries = true)
    public BuildingDTO updateBuilding(Long id, BuildingRequest request, Long landlordId) {
        Building building = buildingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Building not found with id: " + id));
        
        if (!building.getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to update this building");
        }
        
        building.setName(request.getName());
        building.setAddress(request.getAddress());
        building.setCity(request.getCity());
        building.setState(request.getState());
        building.setPincode(request.getPincode());
        building.setDescription(request.getDescription());
        building.setTotalFloors(request.getTotalFloors());
        if (request.getStatus() != null) {
            building.setStatus(request.getStatus());
        }
        
        Building updatedBuilding = buildingRepository.save(building);
        log.info("Building updated successfully with id: {}", updatedBuilding.getId());
        
        return entityMapper.toBuildingDTO(updatedBuilding);
    }
    
    @CacheEvict(value = "buildings", allEntries = true)
    public void deleteBuilding(Long id, Long landlordId) {
        Building building = buildingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Building not found with id: " + id));
        
        if (!building.getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to delete this building");
        }
        
        buildingRepository.delete(building);
        log.info("Building deleted successfully with id: {}", id);
    }
    
    @Transactional(readOnly = true)
    public List<BuildingDTO> getAllBuildings() {
        List<Building> buildings = buildingRepository.findAll();
        return buildings.stream()
                .map(entityMapper::toBuildingDTO)
                .collect(Collectors.toList());
    }
}

