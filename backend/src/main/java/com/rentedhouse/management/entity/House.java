package com.rentedhouse.management.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "houses")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = {"floor", "tenant"})
@EqualsAndHashCode(exclude = {"floor", "tenant"})
public class House {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @NotBlank
    @Column(nullable = false)
    private String houseNumber;
    
    @NotBlank
    @Column(nullable = false)
    private String houseName;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private HouseType houseType;
    
    @NotNull
    @Column(nullable = false)
    private Integer numberOfRooms;
    
    private Integer numberOfBathrooms;
    
    private Double areaInSqFt;
    
    @Column(precision = 10, scale = 2)
    private BigDecimal securityDeposit;
    
    @Column(length = 1000)
    private String amenities;
    
    @Column(length = 1000)
    private String description;
    
    @Column(length = 100)
    private String electricityAccountId;
    
    @Column(precision = 10, scale = 2)
    private java.math.BigDecimal baseRent;
    
    @Column(precision = 10, scale = 2)
    private java.math.BigDecimal maintenanceCharge;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "floor_id", nullable = false)
    private Floor floor;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id")
    private User tenant;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private OccupancyStatus occupancyStatus = OccupancyStatus.VACANT;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private HouseStatus status = HouseStatus.AVAILABLE;
    
    private LocalDateTime occupiedDate;
    
    private LocalDateTime vacatedDate;
    
    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    private LocalDateTime updatedAt;
    
    public enum HouseType {
        STUDIO,
        ONE_BHK,
        TWO_BHK,
        THREE_BHK,
        FOUR_BHK,
        VILLA,
        PENTHOUSE
    }
    
    public enum OccupancyStatus {
        VACANT,
        OCCUPIED,
        RESERVED
    }
    
    public enum HouseStatus {
        AVAILABLE,
        UNDER_MAINTENANCE,
        NOT_AVAILABLE
    }
}

