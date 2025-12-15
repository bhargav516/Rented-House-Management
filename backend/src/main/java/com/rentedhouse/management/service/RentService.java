package com.rentedhouse.management.service;

import com.rentedhouse.management.dto.MonthlyRentStatisticsDTO;
import com.rentedhouse.management.dto.RentRecordDTO;
import com.rentedhouse.management.dto.RentTransactionDTO;
import com.rentedhouse.management.dto.request.GenerateRentRequest;
import com.rentedhouse.management.dto.request.RecordPaymentRequest;
import com.rentedhouse.management.dto.request.RentStatisticsFilterRequest;
import com.rentedhouse.management.entity.*;
import com.rentedhouse.management.exception.ResourceNotFoundException;
import com.rentedhouse.management.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RentService {
    
    private final RentRecordRepository rentRecordRepository;
    private final RentTransactionRepository rentTransactionRepository;
    private final HouseRepository houseRepository;
    private final UserRepository userRepository;
    private final Random random = new Random();
    
    /**
     * Generate rent for a specific month and year for a landlord's houses
     */
    @CacheEvict(value = "rents", allEntries = true)
    @Transactional
    public List<RentRecordDTO> generateRentForMonth(Long landlordId, GenerateRentRequest request) {
        log.info("Generating rent for landlord {} for {}/{}", landlordId, request.getMonth(), request.getYear());
        
        // Get all occupied houses for this landlord
        List<House> occupiedHouses = houseRepository.findByFloorBuildingLandlordIdAndOccupancyStatus(
                landlordId, House.OccupancyStatus.OCCUPIED);
        
        if (occupiedHouses.isEmpty()) {
            log.warn("No occupied houses found for landlord {}", landlordId);
            return List.of();
        }
        
        List<RentRecord> rentRecords = occupiedHouses.stream()
                .filter(house -> house.getTenant() != null) // Ensure tenant exists
                .map(house -> {
                    // Check if rent already generated for this house in this month
                    return rentRecordRepository.findByHouseIdAndMonthAndYear(
                            house.getId(), request.getMonth(), request.getYear())
                            .orElseGet(() -> createRentRecord(house, request));
                })
                .collect(Collectors.toList());
        
        rentRecords = rentRecordRepository.saveAll(rentRecords);
        log.info("Generated {} rent records", rentRecords.size());
        
        return rentRecords.stream()
                .map(this::mapToRentRecordDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Create a new rent record for a house
     */
    private RentRecord createRentRecord(House house, GenerateRentRequest request) {
        // Get previous month's unpaid balance as arrears
        BigDecimal arrears = calculateArrears(house.getId(), request.getMonth(), request.getYear());
        
        // Get base rent and maintenance from house
        BigDecimal baseRent = house.getBaseRent() != null ? house.getBaseRent() : BigDecimal.ZERO;
        BigDecimal maintenanceCharge = house.getMaintenanceCharge() != null ? 
                house.getMaintenanceCharge() : BigDecimal.ZERO;
        
        // Generate random electricity charge (for now)
        BigDecimal electricityCharge = generateRandomElectricityCharge();
        
        return RentRecord.builder()
                .house(house)
                .tenant(house.getTenant())
                .month(request.getMonth())
                .year(request.getYear())
                .baseRent(baseRent)
                .maintenanceCharge(maintenanceCharge)
                .electricityCharge(electricityCharge)
                .arrears(arrears)
                .dueDate(request.getDueDate())
                .notes(request.getNotes())
                .generatedAt(LocalDateTime.now())
                .build();
    }
    
    /**
     * Calculate arrears from previous unpaid rents
     */
    private BigDecimal calculateArrears(Long houseId, Integer currentMonth, Integer currentYear) {
        List<RentRecord> previousRents = rentRecordRepository.findByHouseIdOrderByYearDescMonthDesc(houseId);
        
        BigDecimal totalArrears = BigDecimal.ZERO;
        
        for (RentRecord rent : previousRents) {
            // Only consider previous months
            if (rent.getYear() < currentYear || 
                (rent.getYear().equals(currentYear) && rent.getMonth() < currentMonth)) {
                
                // Add unpaid balance to arrears
                if (rent.getBalance().compareTo(BigDecimal.ZERO) > 0) {
                    totalArrears = totalArrears.add(rent.getBalance());
                }
            }
        }
        
        log.debug("Calculated arrears for house {}: {}", houseId, totalArrears);
        return totalArrears;
    }
    
    /**
     * Generate random electricity charge (temporary - will be replaced with actual bill)
     */
    private BigDecimal generateRandomElectricityCharge() {
        // Generate random charge between 500 and 3000
        int charge = 500 + random.nextInt(2501);
        return new BigDecimal(charge);
    }
    
    /**
     * Record a payment for a rent record
     */
    @CacheEvict(value = "rents", allEntries = true)
    @Transactional
    public RentRecordDTO recordPayment(RecordPaymentRequest request, Long landlordId) {
        log.info("Recording payment for rent record {}", request.getRentRecordId());
        
        RentRecord rentRecord = rentRecordRepository.findById(request.getRentRecordId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Rent record not found with id: " + request.getRentRecordId()));
        
        User landlord = userRepository.findById(landlordId)
                .orElseThrow(() -> new ResourceNotFoundException("Landlord not found with id: " + landlordId));
        
        // Create transaction record
        RentTransaction transaction = RentTransaction.builder()
                .rentRecord(rentRecord)
                .amount(request.getAmount())
                .paymentDate(request.getPaymentDate())
                .paymentMethod(request.getPaymentMethod())
                .transactionReference(request.getTransactionReference())
                .notes(request.getNotes())
                .recordedBy(landlord)
                .build();
        
        rentTransactionRepository.save(transaction);
        
        // Update rent record paid amount
        BigDecimal newPaidAmount = rentRecord.getPaidAmount().add(request.getAmount());
        rentRecord.setPaidAmount(newPaidAmount);
        
        // Save will trigger @PreUpdate which recalculates balance and status
        rentRecord = rentRecordRepository.save(rentRecord);
        
        log.info("Payment recorded successfully. New balance: {}", rentRecord.getBalance());
        
        return mapToRentRecordDTO(rentRecord);
    }
    
    /**
     * Get rent records for a landlord for a specific month
     */
    @Cacheable(value = "rents", key = "'landlord_' + #landlordId + '_' + #month + '_' + #year")
    @Transactional(readOnly = true)
    public List<RentRecordDTO> getRentsByLandlordAndMonth(Long landlordId, Integer month, Integer year) {
        List<RentRecord> rentRecords = rentRecordRepository.findByLandlordAndMonthAndYear(
                landlordId, month, year);
        return rentRecords.stream()
                .map(this::mapToRentRecordDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get all pending/unpaid rents for a landlord
     */
    @Cacheable(value = "rents", key = "'pending_' + #landlordId")
    @Transactional(readOnly = true)
    public List<RentRecordDTO> getPendingRents(Long landlordId) {
        List<RentRecord> rentRecords = rentRecordRepository.findPendingRentsByLandlord(landlordId);
        return rentRecords.stream()
                .map(this::mapToRentRecordDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get rent record by ID
     */
    @Transactional(readOnly = true)
    public RentRecordDTO getRentRecordById(Long rentRecordId) {
        RentRecord rentRecord = rentRecordRepository.findById(rentRecordId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Rent record not found with id: " + rentRecordId));
        return mapToRentRecordDTO(rentRecord);
    }
    
    /**
     * Get rent history for a house
     */
    @Transactional(readOnly = true)
    public List<RentRecordDTO> getRentHistoryByHouse(Long houseId) {
        List<RentRecord> rentRecords = rentRecordRepository.findByHouseIdOrderByYearDescMonthDesc(houseId);
        return rentRecords.stream()
                .map(this::mapToRentRecordDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Get rent history for a tenant
     */
    @Transactional(readOnly = true)
    public List<RentRecordDTO> getRentHistoryByTenant(Long tenantId) {
        List<RentRecord> rentRecords = rentRecordRepository.findByTenantIdOrderByYearDescMonthDesc(tenantId);
        return rentRecords.stream()
                .map(this::mapToRentRecordDTO)
                .collect(Collectors.toList());
    }
    
    /**
     * Map RentRecord entity to DTO
     */
    private RentRecordDTO mapToRentRecordDTO(RentRecord rentRecord) {
        List<RentTransactionDTO> transactionDTOs = rentRecord.getTransactions().stream()
                .map(this::mapToTransactionDTO)
                .collect(Collectors.toList());
        
        return RentRecordDTO.builder()
                .id(rentRecord.getId())
                .houseId(rentRecord.getHouse().getId())
                .houseName(rentRecord.getHouse().getHouseName())
                .buildingName(rentRecord.getHouse().getFloor().getBuilding().getName())
                .floorName(rentRecord.getHouse().getFloor().getFloorName())
                .tenantId(rentRecord.getTenant().getId())
                .tenantName(rentRecord.getTenant().getFirstName() + " " + rentRecord.getTenant().getLastName())
                .tenantEmail(rentRecord.getTenant().getEmail())
                .tenantPhone(rentRecord.getTenant().getPhoneNumber())
                .month(rentRecord.getMonth())
                .year(rentRecord.getYear())
                .baseRent(rentRecord.getBaseRent())
                .maintenanceCharge(rentRecord.getMaintenanceCharge())
                .electricityCharge(rentRecord.getElectricityCharge())
                .arrears(rentRecord.getArrears())
                .totalAmount(rentRecord.getTotalAmount())
                .paidAmount(rentRecord.getPaidAmount())
                .balance(rentRecord.getBalance())
                .status(rentRecord.getStatus().name())
                .dueDate(rentRecord.getDueDate())
                .notes(rentRecord.getNotes())
                .generatedAt(rentRecord.getGeneratedAt())
                .transactions(transactionDTOs)
                .createdAt(rentRecord.getCreatedAt())
                .updatedAt(rentRecord.getUpdatedAt())
                .build();
    }
    
    /**
     * Map RentTransaction entity to DTO
     */
    private RentTransactionDTO mapToTransactionDTO(RentTransaction transaction) {
        return RentTransactionDTO.builder()
                .id(transaction.getId())
                .rentRecordId(transaction.getRentRecord().getId())
                .amount(transaction.getAmount())
                .paymentDate(transaction.getPaymentDate())
                .paymentMethod(transaction.getPaymentMethod())
                .transactionReference(transaction.getTransactionReference())
                .notes(transaction.getNotes())
                .recordedById(transaction.getRecordedBy().getId())
                .recordedByName(transaction.getRecordedBy().getFirstName() + " " + 
                              transaction.getRecordedBy().getLastName())
                .createdAt(transaction.getCreatedAt())
                .updatedAt(transaction.getUpdatedAt())
                .build();
    }
    
    /**
     * Get monthly rent statistics with optional building/floor filters
     */
    @Transactional(readOnly = true)
    public List<MonthlyRentStatisticsDTO> getMonthlyStatistics(
            Long landlordId, 
            RentStatisticsFilterRequest filter) {
        
        int monthsToFetch = filter.getNumberOfMonths() != null ? filter.getNumberOfMonths() : 12;
        log.info("Fetching {} months of rent statistics for landlord {} with filters: buildingId={}, floorId={}", 
                monthsToFetch, landlordId, filter.getBuildingId(), filter.getFloorId());
        
        // Get all rent records for the landlord
        List<RentRecord> allRentRecords = rentRecordRepository.findByLandlordId(landlordId);
        log.info("Found {} total rent records for landlord", allRentRecords.size());
        
        // Apply filters if provided
        List<RentRecord> filteredRecords = allRentRecords.stream()
                .filter(record -> {
                    try {
                        // Filter by building if specified
                        if (filter.getBuildingId() != null) {
                            // Force initialization of lazy relationships
                            Long buildingId = record.getHouse().getFloor().getBuilding().getId();
                            if (!buildingId.equals(filter.getBuildingId())) {
                                return false;
                            }
                        }
                        
                        // Filter by floor if specified
                        if (filter.getFloorId() != null) {
                            Long floorId = record.getHouse().getFloor().getId();
                            if (!floorId.equals(filter.getFloorId())) {
                                return false;
                            }
                        }
                        
                        return true;
                    } catch (Exception e) {
                        log.error("Error accessing rent record relationships: {}", e.getMessage());
                        return false;
                    }
                })
                .collect(Collectors.toList());
        
        log.info("After filtering: {} rent records match the criteria", filteredRecords.size());
        
        // Group by year and month
        Map<String, List<RentRecord>> groupedByMonth = filteredRecords.stream()
                .collect(Collectors.groupingBy(record -> 
                    record.getYear() + "-" + String.format("%02d", record.getMonth())
                ));
        
        // Calculate statistics for each month
        List<MonthlyRentStatisticsDTO> statistics = new ArrayList<>();
        
        // Get current year and month
        YearMonth currentYearMonth = YearMonth.now();
        
        // Generate statistics for last N months
        for (int i = monthsToFetch - 1; i >= 0; i--) {
            YearMonth targetYearMonth = currentYearMonth.minusMonths(i);
            int year = targetYearMonth.getYear();
            int month = targetYearMonth.getMonthValue();
            String key = year + "-" + String.format("%02d", month);
            
            List<RentRecord> monthRecords = groupedByMonth.getOrDefault(key, new ArrayList<>());
            
            // Calculate statistics
            BigDecimal expectedAmount = monthRecords.stream()
                    .map(RentRecord::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            BigDecimal receivedAmount = monthRecords.stream()
                    .map(RentRecord::getPaidAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            BigDecimal arrearsAmount = monthRecords.stream()
                    .map(RentRecord::getBalance)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            
            // Calculate collection rate
            Double collectionRate = 0.0;
            if (expectedAmount.compareTo(BigDecimal.ZERO) > 0) {
                collectionRate = receivedAmount
                        .divide(expectedAmount, 4, RoundingMode.HALF_UP)
                        .multiply(new BigDecimal("100"))
                        .doubleValue();
            }
            
            // Get unique houses (occupied count)
            long occupiedHouses = monthRecords.stream()
                    .map(record -> record.getHouse().getId())
                    .distinct()
                    .count();
            
            // Format month name
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy");
            String monthName = targetYearMonth.format(formatter);
            
            MonthlyRentStatisticsDTO stat = MonthlyRentStatisticsDTO.builder()
                    .year(year)
                    .month(month)
                    .monthName(monthName)
                    .expectedAmount(expectedAmount)
                    .receivedAmount(receivedAmount)
                    .arrearsAmount(arrearsAmount)
                    .collectionRate(collectionRate)
                    .occupiedHouses((int) occupiedHouses)
                    .totalRentRecords(monthRecords.size())
                    .build();
            
            statistics.add(stat);
        }
        
        log.info("Generated statistics for {} months", statistics.size());
        return statistics;
    }
}

