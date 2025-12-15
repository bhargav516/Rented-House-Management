package com.rentedhouse.management.service;

import com.rentedhouse.management.dto.RentRecordDTO;
import com.rentedhouse.management.dto.TenantSettlementDTO;
import com.rentedhouse.management.dto.request.FinalSettlementRequest;
import com.rentedhouse.management.dto.request.RecordPaymentRequest;
import com.rentedhouse.management.entity.House;
import com.rentedhouse.management.entity.RentRecord;
import com.rentedhouse.management.entity.User;
import com.rentedhouse.management.exception.ResourceNotFoundException;
import com.rentedhouse.management.repository.HouseRepository;
import com.rentedhouse.management.repository.RentRecordRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class TenantSettlementService {
    
    private final HouseRepository houseRepository;
    private final RentRecordRepository rentRecordRepository;
    private final RentService rentService;
    
    /**
     * Calculate tenant settlement when moving out
     */
    @Transactional(readOnly = true)
    public TenantSettlementDTO calculateSettlement(Long houseId, LocalDate moveOutDate) {
        log.info("Calculating settlement for house {} with move-out date {}", houseId, moveOutDate);
        
        House house = houseRepository.findById(houseId)
                .orElseThrow(() -> new ResourceNotFoundException("House not found with id: " + houseId));
        
        if (house.getTenant() == null) {
            throw new IllegalStateException("No tenant assigned to this house");
        }
        
        User tenant = house.getTenant();
        LocalDate occupiedDate = house.getOccupiedDate() != null ? 
                house.getOccupiedDate().toLocalDate() : LocalDate.now();
        LocalDate actualMoveOutDate = moveOutDate != null ? moveOutDate : LocalDate.now();
        
        // Calculate total days occupied
        long totalDaysOccupied = ChronoUnit.DAYS.between(occupiedDate, actualMoveOutDate) + 1;
        
        // Current month calculations
        int currentMonth = actualMoveOutDate.getMonthValue();
        int currentYear = actualMoveOutDate.getYear();
        YearMonth yearMonth = YearMonth.of(currentYear, currentMonth);
        int daysInMonth = yearMonth.lengthOfMonth();
        
        // Days occupied in current month (from 1st to move-out date)
        int daysOccupiedInMonth = actualMoveOutDate.getDayOfMonth();
        
        // Prorated rent calculation
        BigDecimal baseRent = house.getBaseRent() != null ? house.getBaseRent() : BigDecimal.ZERO;
        BigDecimal maintenanceCharge = house.getMaintenanceCharge() != null ? 
                house.getMaintenanceCharge() : BigDecimal.ZERO;
        
        BigDecimal baseRentPerDay = baseRent.divide(new BigDecimal(daysInMonth), 2, RoundingMode.HALF_UP);
        BigDecimal maintenancePerDay = maintenanceCharge.divide(new BigDecimal(daysInMonth), 2, RoundingMode.HALF_UP);
        
        BigDecimal proratedRent = baseRentPerDay.multiply(new BigDecimal(daysOccupiedInMonth))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal proratedMaintenance = maintenancePerDay.multiply(new BigDecimal(daysOccupiedInMonth))
                .setScale(2, RoundingMode.HALF_UP);
        
        // Get pending rent records (all unpaid/partially paid rents)
        List<RentRecord> pendingRents = rentRecordRepository.findByHouseIdOrderByYearDescMonthDesc(houseId)
                .stream()
                .filter(rent -> rent.getBalance().compareTo(BigDecimal.ZERO) > 0)
                .collect(Collectors.toList());
        
        // Calculate arrears (excluding current month)
        BigDecimal arrears = pendingRents.stream()
                .filter(rent -> rent.getYear() < currentYear || 
                              (rent.getYear() == currentYear && rent.getMonth() < currentMonth))
                .map(RentRecord::getBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        // Estimated electricity for current month (random for now, should be actual bill)
        BigDecimal estimatedElectricity = new BigDecimal(1500); // Placeholder
        
        // Total due = Prorated rent + Prorated maintenance + Arrears + Electricity
        BigDecimal totalDue = proratedRent
                .add(proratedMaintenance)
                .add(arrears)
                .add(estimatedElectricity);
        
        // Security deposit
        BigDecimal securityDeposit = house.getSecurityDeposit() != null ? 
                house.getSecurityDeposit() : BigDecimal.ZERO;
        
        // Final amount (can be negative if deposit > dues)
        BigDecimal finalAmount = totalDue.subtract(securityDeposit);
        
        // Convert pending rents to DTOs
        List<RentRecordDTO> pendingRentDTOs = pendingRents.stream()
                .map(this::mapToRentRecordDTO)
                .collect(Collectors.toList());
        
        // Build notes
        String notes = String.format(
                "IMPORTANT NOTES:\n" +
                "1. Please verify actual electricity bill from BESCOM/utility provider\n" +
                "2. Current electricity charge is estimated at ₹%s\n" +
                "3. Maintenance charges include: Common area maintenance, water, etc.\n" +
                "4. Prorated rent calculated as: (Base Rent ₹%s / %d days) × %d days\n" +
                "5. Security deposit of ₹%s will be %s\n" +
                "6. Please inspect the property for any damages before final settlement",
                estimatedElectricity,
                baseRent,
                daysInMonth,
                daysOccupiedInMonth,
                securityDeposit,
                finalAmount.compareTo(BigDecimal.ZERO) >= 0 ? "be adjusted against dues" : "be refunded"
        );
        
        return TenantSettlementDTO.builder()
                .houseId(house.getId())
                .houseName(house.getHouseName())
                .tenantId(tenant.getId())
                .tenantName(tenant.getFirstName() + " " + tenant.getLastName())
                .tenantPhone(tenant.getPhoneNumber())
                .occupiedDate(occupiedDate)
                .moveOutDate(actualMoveOutDate)
                .totalDaysOccupied((int) totalDaysOccupied)
                .currentMonth(currentMonth)
                .currentYear(currentYear)
                .daysInCurrentMonth(daysInMonth)
                .daysOccupiedInCurrentMonth(daysOccupiedInMonth)
                .baseRentPerDay(baseRentPerDay)
                .proratedRent(proratedRent)
                .proratedMaintenance(proratedMaintenance)
                .pendingRentArrears(arrears)
                .estimatedElectricity(estimatedElectricity)
                .totalDue(totalDue)
                .securityDeposit(securityDeposit)
                .finalAmount(finalAmount)
                .pendingRentRecords(pendingRentDTOs)
                .notes(notes)
                .build();
    }
    
    /**
     * Process final settlement and optionally record payment
     */
    @Transactional
    public void processFinalSettlement(FinalSettlementRequest request, Long landlordId) {
        log.info("Processing final settlement for house {} and tenant {}", 
                request.getHouseId(), request.getTenantId());
        
        TenantSettlementDTO settlement = calculateSettlement(request.getHouseId(), request.getMoveOutDate());
        
        // If landlord wants to mark as paid, create payment record
        if (Boolean.TRUE.equals(request.getMarkAsPaid()) && request.getFinalPaymentReceived() != null) {
            // For now, we'll create a payment record for the most recent pending rent
            // In a full implementation, you might want to create a special "final settlement" record
            
            List<RentRecordDTO> pendingRents = settlement.getPendingRentRecords();
            if (!pendingRents.isEmpty()) {
                // Record payment against the most recent pending rent
                RentRecordDTO mostRecentRent = pendingRents.get(0);
                
                RecordPaymentRequest paymentRequest = new RecordPaymentRequest();
                paymentRequest.setRentRecordId(mostRecentRent.getId());
                paymentRequest.setAmount(request.getFinalPaymentReceived());
                paymentRequest.setPaymentDate(request.getMoveOutDate() != null ? 
                        request.getMoveOutDate() : LocalDate.now());
                paymentRequest.setPaymentMethod(request.getPaymentMethod());
                paymentRequest.setNotes("Final settlement payment. " + 
                        (request.getNotes() != null ? request.getNotes() : ""));
                
                rentService.recordPayment(paymentRequest, landlordId);
                log.info("Recorded final settlement payment of {} for tenant {}", 
                        request.getFinalPaymentReceived(), request.getTenantId());
            }
        }
    }
    
    private RentRecordDTO mapToRentRecordDTO(RentRecord rent) {
        return RentRecordDTO.builder()
                .id(rent.getId())
                .month(rent.getMonth())
                .year(rent.getYear())
                .baseRent(rent.getBaseRent())
                .maintenanceCharge(rent.getMaintenanceCharge())
                .electricityCharge(rent.getElectricityCharge())
                .arrears(rent.getArrears())
                .totalAmount(rent.getTotalAmount())
                .paidAmount(rent.getPaidAmount())
                .balance(rent.getBalance())
                .status(rent.getStatus().name())
                .dueDate(rent.getDueDate())
                .build();
    }
}

