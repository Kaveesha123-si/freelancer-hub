package com.aifreelance.marketplace;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@SpringBootApplication
@EnableMongoAuditing
public class AiFreelanceMarketplaceApplication {

    public static void main(String[] args) {
        SpringApplication.run(AiFreelanceMarketplaceApplication.class, args);
    }

}
