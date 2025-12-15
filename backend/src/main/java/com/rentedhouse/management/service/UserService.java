package com.rentedhouse.management.service;

import com.rentedhouse.management.dto.UserDTO;
import com.rentedhouse.management.entity.House;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.exception.ResourceNotFoundException;
import com.rentedhouse.management.mapper.EntityMapper;
import com.rentedhouse.management.repository.HouseRepository;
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
public class UserService {
    
    private final UserRepository userRepository;
    private final HouseRepository houseRepository;
    private final EntityMapper entityMapper;
    
    @Cacheable(value = "users", key = "#id")
    @Transactional(readOnly = true)
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        return mapToUserDTO(user);
    }
    
    @Cacheable(value = "users", key = "'tenants'")
    @Transactional(readOnly = true)
    public List<UserDTO> getAllTenants() {
        List<User> tenants = userRepository.findByRole(User.UserRole.TENANT);
        return tenants.stream()
                .map(this::mapToUserDTO)
                .collect(Collectors.toList());
    }
    
    @Cacheable(value = "users", key = "'available_tenants'")
    @Transactional(readOnly = true)
    public List<UserDTO> getAvailableTenants() {
        List<User> tenants = userRepository.findByRole(User.UserRole.TENANT);
        return tenants.stream()
                .filter(tenant -> {
                    List<House> houses = houseRepository.findByTenantId(tenant.getId());
                    return houses.isEmpty();
                })
                .map(this::mapToUserDTO)
                .collect(Collectors.toList());
    }
    
    @CacheEvict(value = "users", allEntries = true)
    public UserDTO updateUserStatus(Long id, User.UserStatus status) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        
        user.setStatus(status);
        User updatedUser = userRepository.save(user);
        log.info("User status updated: {}", id);
        
        return mapToUserDTO(updatedUser);
    }
    
    @Transactional(readOnly = true)
    private UserDTO mapToUserDTO(User user) {
        UserDTO dto = entityMapper.toUserDTO(user);
        
        // Find if tenant has a current house
        List<House> houses = houseRepository.findByTenantId(user.getId());
        if (!houses.isEmpty()) {
            House house = houses.get(0); // Assuming one house per tenant
            dto.setCurrentHouseId(house.getId());
            dto.setCurrentHouseName(house.getHouseName());
            dto.setCurrentBuildingName(house.getFloor().getBuilding().getName());
        }
        
        return dto;
    }
}

