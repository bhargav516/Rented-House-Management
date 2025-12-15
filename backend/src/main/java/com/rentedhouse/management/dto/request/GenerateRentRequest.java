package com.rentedhouse.management.dto.request;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GenerateRentRequest {
    private Integer month;
    private Integer year;
    private LocalDate dueDate;
    private String notes;
}

