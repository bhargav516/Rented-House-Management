package com.rentedhouse.management.mapper;

import com.rentedhouse.management.dto.BuildingDTO;
import com.rentedhouse.management.dto.FloorDTO;
import com.rentedhouse.management.dto.HouseDTO;
import com.rentedhouse.management.dto.UserDTO;
import com.rentedhouse.management.entity.Building;
import com.rentedhouse.management.entity.Floor;
import com.rentedhouse.management.entity.House;
import com.rentedhouse.management.entity.User;
import org.springframework.stereotype.Component;

@Component
public class EntityMapper {
    
    public UserDTO toUserDTO(User user) {
        if (user == null) return null;
        
        return UserDTO.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phoneNumber(user.getPhoneNumber())
                .role(user.getRole().name())
                .status(user.getStatus().name())
                .aadharNumber(user.getAadharNumber())
                .aadharDocumentPath(user.getAadharDocumentPath())
                .profileImagePath(user.getProfileImagePath())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
    
    public BuildingDTO toBuildingDTO(Building building) {
        if (building == null) return null;
        
        long totalHouses = building.getFloors().stream()
                .mapToLong(floor -> floor.getHouses().size())
                .sum();
        
        long occupiedHouses = building.getFloors().stream()
                .flatMap(floor -> floor.getHouses().stream())
                .filter(house -> house.getOccupancyStatus() == House.OccupancyStatus.OCCUPIED)
                .count();
        
        return BuildingDTO.builder()
                .id(building.getId())
                .name(building.getName())
                .address(building.getAddress())
                .city(building.getCity())
                .state(building.getState())
                .pincode(building.getPincode())
                .description(building.getDescription())
                .totalFloors(building.getTotalFloors())
                .landlordId(building.getLandlord().getId())
                .landlordName(building.getLandlord().getFirstName() + " " + building.getLandlord().getLastName())
                .status(building.getStatus())
                .createdAt(building.getCreatedAt())
                .updatedAt(building.getUpdatedAt())
                .totalHouses((int) totalHouses)
                .occupiedHouses((int) occupiedHouses)
                .vacantHouses((int) (totalHouses - occupiedHouses))
                .build();
    }
    
    public FloorDTO toFloorDTO(Floor floor) {
        if (floor == null) return null;
        
        long occupiedHouses = floor.getHouses().stream()
                .filter(house -> house.getOccupancyStatus() == House.OccupancyStatus.OCCUPIED)
                .count();
        
        return FloorDTO.builder()
                .id(floor.getId())
                .floorNumber(floor.getFloorNumber())
                .floorName(floor.getFloorName())
                .description(floor.getDescription())
                .buildingId(floor.getBuilding().getId())
                .buildingName(floor.getBuilding().getName())
                .createdAt(floor.getCreatedAt())
                .updatedAt(floor.getUpdatedAt())
                .totalHouses(floor.getHouses().size())
                .occupiedHouses((int) occupiedHouses)
                .vacantHouses(floor.getHouses().size() - (int) occupiedHouses)
                .build();
    }
    
    public HouseDTO toHouseDTO(House house) {
        if (house == null) return null;
        
        HouseDTO.HouseDTOBuilder builder = HouseDTO.builder()
                .id(house.getId())
                .houseNumber(house.getHouseNumber())
                .houseName(house.getHouseName())
                .houseType(house.getHouseType())
                .numberOfRooms(house.getNumberOfRooms())
                .numberOfBathrooms(house.getNumberOfBathrooms())
                .areaInSqFt(house.getAreaInSqFt())
                .securityDeposit(house.getSecurityDeposit())
                .amenities(house.getAmenities())
                .description(house.getDescription())
                .electricityAccountId(house.getElectricityAccountId())
                .baseRent(house.getBaseRent())
                .maintenanceCharge(house.getMaintenanceCharge())
                .floorId(house.getFloor().getId())
                .floorNumber(house.getFloor().getFloorNumber())
                .buildingId(house.getFloor().getBuilding().getId())
                .buildingName(house.getFloor().getBuilding().getName())
                .occupancyStatus(house.getOccupancyStatus())
                .status(house.getStatus())
                .occupiedDate(house.getOccupiedDate())
                .vacatedDate(house.getVacatedDate())
                .createdAt(house.getCreatedAt())
                .updatedAt(house.getUpdatedAt());
        
        if (house.getTenant() != null) {
            builder.tenantId(house.getTenant().getId())
                    .tenantName(house.getTenant().getFirstName() + " " + house.getTenant().getLastName())
                    .tenantEmail(house.getTenant().getEmail())
                    .tenantPhone(house.getTenant().getPhoneNumber());
        }
        
        return builder.build();
    }
}

