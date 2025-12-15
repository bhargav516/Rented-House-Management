package com.rentedhouse.management;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class RentedHouseManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(RentedHouseManagementApplication.class, args);
    }
}

