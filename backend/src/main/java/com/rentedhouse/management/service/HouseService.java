package com.rentedhouse.management.service;

import com.rentedhouse.management.dto.HouseDTO;
import com.rentedhouse.management.dto.request.AssignTenantRequest;
import com.rentedhouse.management.dto.request.HouseRequest;
import com.rentedhouse.management.entity.Floor;
import com.rentedhouse.management.entity.House;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.exception.ResourceNotFoundException;
import com.rentedhouse.management.mapper.EntityMapper;
import com.rentedhouse.management.repository.FloorRepository;
import com.rentedhouse.management.repository.HouseRepository;
import com.rentedhouse.management.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class HouseService {
    
    private final HouseRepository houseRepository;
    private final FloorRepository floorRepository;
    private final UserRepository userRepository;
    private final EntityMapper entityMapper;
    
    @CacheEvict(value = "houses", allEntries = true)
    public HouseDTO createHouse(HouseRequest request, Long landlordId) {
        Floor floor = floorRepository.findById(request.getFloorId())
                .orElseThrow(() -> new ResourceNotFoundException("Floor not found with id: " + request.getFloorId()));
        
        if (!floor.getBuilding().getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to add houses to this floor");
        }
        
        // Check if house number already exists on the floor
        houseRepository.findByFloorIdAndHouseNumber(floor.getId(), request.getHouseNumber())
                .ifPresent(h -> {
                    throw new IllegalArgumentException("House number " + request.getHouseNumber() + " already exists on this floor");
                });
        
        House house = House.builder()
                .houseNumber(request.getHouseNumber())
                .houseName(request.getHouseName())
                .houseType(request.getHouseType())
                .numberOfRooms(request.getNumberOfRooms())
                .numberOfBathrooms(request.getNumberOfBathrooms())
                .areaInSqFt(request.getAreaInSqFt())
                .securityDeposit(request.getSecurityDeposit())
                .amenities(request.getAmenities())
                .description(request.getDescription())
                .electricityAccountId(request.getElectricityAccountId())
                .baseRent(request.getBaseRent())
                .maintenanceCharge(request.getMaintenanceCharge())
                .floor(floor)
                .occupancyStatus(House.OccupancyStatus.VACANT)
                .status(request.getStatus() != null ? request.getStatus() : House.HouseStatus.AVAILABLE)
                .build();
        
        House savedHouse = houseRepository.save(house);
        log.info("House created successfully with id: {}", savedHouse.getId());
        
        return entityMapper.toHouseDTO(savedHouse);
    }
    
    @Cacheable(value = "houses", key = "#id")
    @Transactional(readOnly = true)
    public HouseDTO getHouseById(Long id) {
        House house = houseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with id: " + id));
        return entityMapper.toHouseDTO(house);
    }
    
    @Cacheable(value = "houses", key = "'floor_' + #floorId")
    @Transactional(readOnly = true)
    public List<HouseDTO> getHousesByFloor(Long floorId) {
        List<House> houses = houseRepository.findByFloorId(floorId);
        return houses.stream()
                .map(entityMapper::toHouseDTO)
                .collect(Collectors.toList());
    }
    
    @Cacheable(value = "houses", key = "'building_' + #buildingId")
    @Transactional(readOnly = true)
    public List<HouseDTO> getHousesByBuilding(Long buildingId) {
        List<House> houses = houseRepository.findByBuildingId(buildingId);
        return houses.stream()
                .map(entityMapper::toHouseDTO)
                .collect(Collectors.toList());
    }
    
    @Cacheable(value = "houses", key = "'landlord_' + #landlordId")
    @Transactional(readOnly = true)
    public List<HouseDTO> getHousesByLandlord(Long landlordId) {
        List<House> houses = houseRepository.findByLandlordId(landlordId);
        return houses.stream()
                .map(entityMapper::toHouseDTO)
                .collect(Collectors.toList());
    }
    
    @CacheEvict(value = "houses", allEntries = true)
    public HouseDTO updateHouse(Long id, HouseRequest request, Long landlordId) {
        House house = houseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with id: " + id));
        
        if (!house.getFloor().getBuilding().getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to update this house");
        }
        
        house.setHouseNumber(request.getHouseNumber());
        house.setHouseName(request.getHouseName());
        house.setHouseType(request.getHouseType());
        house.setNumberOfRooms(request.getNumberOfRooms());
        house.setNumberOfBathrooms(request.getNumberOfBathrooms());
        house.setAreaInSqFt(request.getAreaInSqFt());
        house.setSecurityDeposit(request.getSecurityDeposit());
        house.setAmenities(request.getAmenities());
        house.setDescription(request.getDescription());
        house.setElectricityAccountId(request.getElectricityAccountId());
        house.setBaseRent(request.getBaseRent());
        house.setMaintenanceCharge(request.getMaintenanceCharge());
        if (request.getStatus() != null) {
            house.setStatus(request.getStatus());
        }
        
        House updatedHouse = houseRepository.save(house);
        log.info("House updated successfully with id: {}", updatedHouse.getId());
        
        return entityMapper.toHouseDTO(updatedHouse);
    }
    
    @CacheEvict(value = "houses", allEntries = true)
    public HouseDTO assignTenant(AssignTenantRequest request, Long landlordId) {
        House house = houseRepository.findById(request.getHouseId())
                .orElseThrow(() -> new ResourceNotFoundException("House not found with id: " + request.getHouseId()));
        
        if (!house.getFloor().getBuilding().getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to assign tenants to this house");
        }
        
        if (house.getOccupancyStatus() == House.OccupancyStatus.OCCUPIED) {
            throw new IllegalArgumentException("House is already occupied");
        }
        
        User tenant = userRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("Tenant not found with id: " + request.getTenantId()));
        
        if (tenant.getRole() != User.UserRole.TENANT) {
            throw new IllegalArgumentException("User is not a tenant");
        }
        
        // Update house details
        house.setTenant(tenant);
        house.setOccupancyStatus(House.OccupancyStatus.OCCUPIED);
        house.setOccupiedDate(LocalDateTime.now());
        house.setVacatedDate(null);
        
        // Update rent, maintenance, and deposit if provided
        if (request.getBaseRent() != null) {
            house.setBaseRent(request.getBaseRent());
            log.info("Updated base rent to {} for house {}", request.getBaseRent(), request.getHouseId());
        }
        
        if (request.getMaintenanceCharge() != null) {
            house.setMaintenanceCharge(request.getMaintenanceCharge());
            log.info("Updated maintenance charge to {} for house {}", request.getMaintenanceCharge(), request.getHouseId());
        }
        
        if (request.getSecurityDeposit() != null) {
            house.setSecurityDeposit(request.getSecurityDeposit());
            log.info("Updated security deposit to {} for house {}", request.getSecurityDeposit(), request.getHouseId());
        }
        
        House updatedHouse = houseRepository.save(house);
        log.info("Tenant assigned successfully to house id: {} with custom terms", request.getHouseId());
        
        return entityMapper.toHouseDTO(updatedHouse);
    }
    
    @CacheEvict(value = "houses", allEntries = true)
    public HouseDTO removeTenant(Long houseId, Long landlordId) {
        House house = houseRepository.findById(houseId)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with id: " + houseId));
        
        if (!house.getFloor().getBuilding().getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to remove tenants from this house");
        }
        
        if (house.getOccupancyStatus() != House.OccupancyStatus.OCCUPIED) {
            throw new IllegalArgumentException("House is not occupied");
        }
        
        house.setTenant(null);
        house.setOccupancyStatus(House.OccupancyStatus.VACANT);
        house.setVacatedDate(LocalDateTime.now());
        
        House updatedHouse = houseRepository.save(house);
        log.info("Tenant removed successfully from house id: {}", houseId);
        
        return entityMapper.toHouseDTO(updatedHouse);
    }
    
    @CacheEvict(value = "houses", allEntries = true)
    public void deleteHouse(Long id, Long landlordId) {
        House house = houseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with id: " + id));
        
        if (!house.getFloor().getBuilding().getLandlord().getId().equals(landlordId)) {
            throw new IllegalArgumentException("You are not authorized to delete this house");
        }
        
        if (house.getOccupancyStatus() == House.OccupancyStatus.OCCUPIED) {
            throw new IllegalArgumentException("Cannot delete an occupied house");
        }
        
        houseRepository.delete(house);
        log.info("House deleted successfully with id: {}", id);
    }
}

