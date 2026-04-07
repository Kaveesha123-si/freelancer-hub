package com.aifreelance.marketplace.config;

import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.index.IndexInfo;

import java.util.List;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class MongoIndexConfig {

    private final MongoTemplate mongoTemplate;

    @PostConstruct
    public void init() {
        try {
            // 1. Drop existing unique indexes on 'email'
            dropUniqueEmailIndexes();

            // 2. Migrate existing users without a username
            migrateUsersWithoutUsername();

            // 3. Manually create unique index on 'username'
            createUniqueUsernameIndex();

            log.info("Database migration and index management completed successfully");
        } catch (Exception e) {
            log.error("Failed to perform migrations/index management: {}", e.getMessage());
        }
    }

    private void dropUniqueEmailIndexes() {
        // Users collection
        List<IndexInfo> usersIndexInfo = mongoTemplate.indexOps("users").getIndexInfo();
        for (IndexInfo indexInfo : usersIndexInfo) {
            if (indexInfo.getIndexFields().stream().anyMatch(field -> field.getKey().equals("email")) 
                    && indexInfo.isUnique()) {
                log.info("Dropping unique index on email field in users collection");
                mongoTemplate.indexOps("users").dropIndex(indexInfo.getName());
            }
        }

        // VerificationCode collection
        List<IndexInfo> vcIndexInfo = mongoTemplate.indexOps("verification_codes").getIndexInfo();
        for (IndexInfo indexInfo : vcIndexInfo) {
            if (indexInfo.getIndexFields().stream().anyMatch(field -> field.getKey().equals("email")) 
                    && indexInfo.isUnique()) {
                log.info("Dropping unique index on email field in verification_codes collection");
                mongoTemplate.indexOps("verification_codes").dropIndex(indexInfo.getName());
            }
        }
    }

    private void migrateUsersWithoutUsername() {
        log.info("Migrating users without a username...");
        mongoTemplate.execute(db -> {
            var collection = db.getCollection("users");
            var filter = new org.bson.Document("username", null);
            var users = collection.find(filter);

            for (var userDoc : users) {
                String id = userDoc.get("_id").toString();
                String email = userDoc.getString("email");
                if (email != null) {
                    String baseUsername = email.split("@")[0].toLowerCase();
                    String finalUsername = baseUsername;
                    int count = 1;
                    
                    // Ensure uniqueness within the migration process
                    while (collection.countDocuments(new org.bson.Document("username", finalUsername)) > 0) {
                        finalUsername = baseUsername + (new java.util.Random().nextInt(10000));
                    }
                    
                    log.info("Assigning username '{}' to user with email '{}'", finalUsername, email);
                    collection.updateOne(
                        new org.bson.Document("_id", userDoc.get("_id")),
                        new org.bson.Document("$set", new org.bson.Document("username", finalUsername))
                    );
                }
            }
            return null;
        });
    }

    private void createUniqueUsernameIndex() {
        log.info("Ensuring unique index on username field in users collection");
        org.springframework.data.mongodb.core.index.Index indexDefinition = 
            new org.springframework.data.mongodb.core.index.Index().on("username", org.springframework.data.domain.Sort.Direction.ASC).unique();
        mongoTemplate.indexOps("users").ensureIndex(indexDefinition);

        log.info("Ensuring unique index on username field in verification_codes collection");
        org.springframework.data.mongodb.core.index.Index vcIndexDefinition = 
            new org.springframework.data.mongodb.core.index.Index().on("username", org.springframework.data.domain.Sort.Direction.ASC).unique();
        mongoTemplate.indexOps("verification_codes").ensureIndex(vcIndexDefinition);
    }
}
