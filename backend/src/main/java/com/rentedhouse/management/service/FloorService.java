package com.rentedhouse.management.service;

import com.rentedhouse.management.dto.FloorDTO;
import com.rentedhouse.management.dto.request.FloorRequest;
import com.rentedhouse.management.entity.Building;
import com.rentedhouse.management.entity.Floor;
import com.rentedhouse.management.exception.ResourceNotFoundException;
import com.rentedhouse.management.mapper.EntityMapper;
import com.rentedhouse.management.repository.BuildingRepository;
import com.rentedhouse.management.repository.FloorRepository;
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
public class FloorService {
    
    private final FloorRepository floorRepository;
    private final BuildingRepository buildingRepository;
    private final EntityMapper entityMapper;
    
    @CacheEvict(value = "floors", allEntries = true)
    public FloorDTO createFloor(FloorRequest request, Long landlordId) {
        Building building = buildingRepository.findById(request.getBuildingId())
                .orElseThrow(() -> new ResourceNotFoundException("Building not found with id: " + request.getBuildingId()));
        
        if (!building.getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to add floors to this building");
        }
        
        // Check if floor number already exists in the building
        floorRepository.findByBuildingIdAndFloorNumber(building.getId(), request.getFloorNumber())
                .ifPresent(f -> {
                    throw new IllegalArgumentException("Floor number " + request.getFloorNumber() + " already exists in this building");
                });
        
        Floor floor = Floor.builder()
                .floorNumber(request.getFloorNumber())
                .floorName(request.getFloorName())
                .description(request.getDescription())
                .building(building)
                .build();
        
        Floor savedFloor = floorRepository.save(floor);
        log.info("Floor created successfully with id: {}", savedFloor.getId());
        
        return entityMapper.toFloorDTO(savedFloor);
    }
    
    @Cacheable(value = "floors", key = "#id")
    @Transactional(readOnly = true)
    public FloorDTO getFloorById(Long id) {
        Floor floor = floorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Floor not found with id: " + id));
        return entityMapper.toFloorDTO(floor);
    }
    
    @Cacheable(value = "floors", key = "'building_' + #buildingId")
    @Transactional(readOnly = true)
    public List<FloorDTO> getFloorsByBuilding(Long buildingId) {
        List<Floor> floors = floorRepository.findByBuildingIdOrderByFloorNumberAsc(buildingId);
        return floors.stream()
                .map(entityMapper::toFloorDTO)
                .collect(Collectors.toList());
    }
    
    @CacheEvict(value = "floors", allEntries = true)
    public FloorDTO updateFloor(Long id, FloorRequest request, Long landlordId) {
        Floor floor = floorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Floor not found with id: " + id));
        
        if (!floor.getBuilding().getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to update this floor");
        }
        
        floor.setFloorNumber(request.getFloorNumber());
        floor.setFloorName(request.getFloorName());
        floor.setDescription(request.getDescription());
        
        Floor updatedFloor = floorRepository.save(floor);
        log.info("Floor updated successfully with id: {}", updatedFloor.getId());
        
        return entityMapper.toFloorDTO(updatedFloor);
    }
    
    @CacheEvict(value = "floors", allEntries = true)
    public void deleteFloor(Long id, Long landlordId) {
        Floor floor = floorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Floor not found with id: " + id));
        
        if (!floor.getBuilding().getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to delete this floor");
        }
        
        floorRepository.delete(floor);
        log.info("Floor deleted successfully with id: {}", id);
    }
}

