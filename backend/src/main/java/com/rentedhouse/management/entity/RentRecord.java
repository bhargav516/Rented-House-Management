package com.rentedhouse.management.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "rent_records",
       uniqueConstraints = @UniqueConstraint(columnNames = {"house_id", "month", "year"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = {"house", "tenant", "transactions"})
@EqualsAndHashCode(exclude = {"house", "tenant", "transactions"})
public class RentRecord {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "house_id", nullable = false)
    private House house;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private User tenant;
    
    @Column(nullable = false)
    private Integer month; // 1-12
    
    @Column(nullable = false)
    private Integer year; // e.g., 2025
    
    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal baseRent = BigDecimal.ZERO;
    
    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal maintenanceCharge = BigDecimal.ZERO;
    
    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal electricityCharge = BigDecimal.ZERO;
    
    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal arrears = BigDecimal.ZERO;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal totalAmount; // baseRent + maintenanceCharge + electricityCharge + arrears
    
    @Column(nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal paidAmount = BigDecimal.ZERO;
    
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal balance; // totalAmount - paidAmount
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private RentStatus status = RentStatus.PENDING;
    
    @Column
    private LocalDate dueDate;
    
    @Column(length = 500)
    private String notes;
    
    @Column(nullable = false)
    private LocalDateTime generatedAt;
    
    @OneToMany(mappedBy = "rentRecord", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<RentTransaction> transactions = new ArrayList<>();
    
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
    
    public enum RentStatus {
        PENDING,      // Not paid
        PARTIAL_PAID, // Partially paid
        PAID,         // Fully paid
        OVERDUE       // Past due date and not paid
    }
    
    @PrePersist
    @PreUpdate
    public void calculateTotals() {
        if (baseRent == null) baseRent = BigDecimal.ZERO;
        if (maintenanceCharge == null) maintenanceCharge = BigDecimal.ZERO;
        if (electricityCharge == null) electricityCharge = BigDecimal.ZERO;
        if (arrears == null) arrears = BigDecimal.ZERO;
        if (paidAmount == null) paidAmount = BigDecimal.ZERO;
        
        // Calculate total
        totalAmount = baseRent
                .add(maintenanceCharge)
                .add(electricityCharge)
                .add(arrears);
        
        // Calculate balance
        balance = totalAmount.subtract(paidAmount);
        
        // Update status based on payment
        if (balance.compareTo(BigDecimal.ZERO) <= 0) {
            status = RentStatus.PAID;
        } else if (paidAmount.compareTo(BigDecimal.ZERO) > 0) {
            status = RentStatus.PARTIAL_PAID;
        } else {
            // Check if overdue
            if (dueDate != null && LocalDate.now().isAfter(dueDate)) {
                status = RentStatus.OVERDUE;
            } else {
                status = RentStatus.PENDING;
            }
        }
    }
}

