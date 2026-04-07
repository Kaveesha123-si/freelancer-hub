package com.aifreelance.marketplace.service;

import com.aifreelance.marketplace.model.Role;
import com.aifreelance.marketplace.model.User;
import com.aifreelance.marketplace.repository.ClientProfileRepository;
import com.aifreelance.marketplace.repository.FreelancerProfileRepository;
import com.aifreelance.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final FreelancerProfileRepository freelancerProfileRepository;
    private final ClientProfileRepository clientProfileRepository;

    @jakarta.annotation.PostConstruct
    public void seedMockData() {
        seedEmptyProfiles();
        seedClients();
    }

    private void seedClients() {
        if (userRepository.findAll().stream().filter(u -> Role.ROLE_CLIENT.equals(u.getRole())).count() < 6) {
            String[] companyNames = {"Nexus Tech Solutions", "Vivid Creative Agency", "Global Shop Systems", "Quantum Finance Lab", "MedTech Innovations Ltd", "Swift Logistics Group"};
            String[] industries = {"AI & Robotics", "Media & Entertainment", "E-commerce", "FinTech", "Healthcare", "Supply Chain"};
            String[] names = {"Sarah Chen", "Marcus Vance", "Elena Rodriguez", "David Park", "Aisha Hassan", "Thomas Miller"};
            
            for (int i = 0; i < 6; i++) {
                String email = names[i].replace(" ", ".").toLowerCase() + "@company.com";
                if (userRepository.findByEmail(email).isEmpty()) {
                    String[] nameParts = names[i].split(" ");
                    User client = User.builder()
                            .firstName(nameParts[0])
                            .lastName(nameParts[1])
                            .email(email)
                            .username(nameParts[0].toLowerCase() + (i + 1))
                            .password("client123") // Not encoded for simplicity in this mock context, but normally would be
                            .role(Role.ROLE_CLIENT)
                            .profilePictureUrl("https://i.pravatar.cc/150?u=" + nameParts[0].toLowerCase())
                            .isActive(true)
                            .createdAt(LocalDateTime.now().minusMonths(i + 1))
                            .build();
                    User savedUser = userRepository.save(client);
                    
                    com.aifreelance.marketplace.model.ClientProfile profile = new com.aifreelance.marketplace.model.ClientProfile();
                    profile.setUserId(savedUser.getId());
                    profile.setCompanyName(companyNames[i]);
                    profile.setIndustry(industries[i]);
                    clientProfileRepository.save(profile);
                }
            }
            System.out.println("DEBUG: Seeded 6 mock clients into the database.");
        }
    }

    public void seedEmptyProfiles() {
        List<com.aifreelance.marketplace.model.FreelancerProfile> profiles = freelancerProfileRepository.findAll();
        String[] possibleSkills = {"React", "Spring Boot", "AI Logic", "Java", "Python", "MySQL", "AWS", "Docker", "JavaScript", "HTML/CSS"};
        Random random = new Random();

        for (com.aifreelance.marketplace.model.FreelancerProfile profile : profiles) {
            // Only seed if it's a "fresh" or empty profile (0 jobs and 0 exp)
            if ((profile.getExperienceYears() == null || profile.getExperienceYears() == 0) && 
                (profile.getCompletedJobsCount() == null || profile.getCompletedJobsCount() == 0)) {
                
                profile.setExperienceYears(random.nextInt(6) + 1); // 1-6 years
                profile.setCompletedJobsCount(random.nextInt(30) + 5); // 5-35 jobs
                profile.setHourlyRate(20.0 + random.nextInt(81)); // $20-$100
                profile.setAverageRating(3.5 + (1.5 * random.nextDouble())); // 3.5-5.0
                
                // Add 3-5 random skills
                List<String> skills = new ArrayList<>();
                int skillCount = 3 + random.nextInt(3);
                for (int i = 0; i < skillCount; i++) {
                    String skill = possibleSkills[random.nextInt(possibleSkills.length)];
                    if (!skills.contains(skill)) skills.add(skill);
                }
                profile.setSkills(skills);
                
                freelancerProfileRepository.save(profile);
            }
        }
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<Map<String, Object>> getAllFreelancers() {
        // Collect into a definitely mutable ArrayList
        List<Map<String, Object>> freelancers = userRepository.findAll().stream()
                .filter(user -> user != null && Role.ROLE_FREELANCER.equals(user.getRole()))
                .map(user -> {
                    Map<String, Object> map = new java.util.HashMap<>();
                    map.put("id", user.getId());
                    map.put("firstName", user.getFirstName());
                    map.put("lastName", user.getLastName());
                    map.put("email", user.getEmail());
                    map.put("role", user.getRole());
                    map.put("isActive", user.isActive());
                    map.put("createdAt", user.getCreatedAt()); // LocalDateTime
                    map.put("profilePictureUrl", user.getProfilePictureUrl());
                    
                    freelancerProfileRepository.findByUserId(user.getId()).ifPresent(profile -> {
                        // Deterministic random per user for consistent mock data
                        Random random = new Random(user.getId() != null ? user.getId().hashCode() : 0);
                        
                        Integer exp = profile.getExperienceYears();
                        if (exp == null || exp == 0) exp = random.nextInt(6) + 1;
                        map.put("experienceYears", exp);
                        
                        Integer jobs = profile.getCompletedJobsCount();
                        if (jobs == null || jobs == 0) jobs = random.nextInt(25) + 3;
                        map.put("completedJobsCount", jobs);
                        
                        Double rate = profile.getHourlyRate();
                        if (rate == null || rate == 0) rate = 25.0 + random.nextInt(60);
                        map.put("hourlyRate", rate);
                        
                        Double rating = profile.getAverageRating();
                        if (rating == null || rating == 0) rating = 3.8 + (1.2 * random.nextDouble());
                        map.put("averageRating", rating);

                        List<String> skills = profile.getSkills();
                        if (skills == null || skills.isEmpty()) {
                            String[] possible = {"React", "Spring Boot", "AI Logic", "Java", "Python", "MySQL", "AWS"};
                            skills = new ArrayList<>();
                            int count = 2 + random.nextInt(3);
                            for (int i=0; i<count; i++) {
                                String s = possible[random.nextInt(possible.length)];
                                if (!skills.contains(s)) skills.add(s);
                            }
                        }
                        map.put("skills", skills);
                    });
                    return map;
                })
                .collect(Collectors.toCollection(ArrayList::new));

        // Add Showcase and Diverse Test Users
        List<Map<String, Object>> mockUsers = new ArrayList<>();
        
        // Use a consistent way to create mock users with consistent types
        java.time.LocalDateTime now = java.time.LocalDateTime.now();

        // 1. Elite (98% Success)
        Map<String, Object> elite = new HashMap<>();
        elite.put("id", "showcase_ai");
        elite.put("firstName", "Antigravity");
        elite.put("lastName", "AI Specialist");
        elite.put("email", "ai@antigravity.specialist");
        elite.put("role", Role.ROLE_FREELANCER); // Use Enum instead of String
        elite.put("experienceYears", 5);
        elite.put("completedJobsCount", 42);
        elite.put("skills", new ArrayList<>(Arrays.asList("React", "Spring Boot", "AI Logic", "Python", "Cloud")));
        elite.put("averageRating", 4.9);
        elite.put("hourlyRate", 120.0);
        elite.put("jobSuccessScore", 99.0);
        elite.put("profilePictureUrl", "https://i.pravatar.cc/150?u=antigravity");
        elite.put("isActive", true);
        elite.put("createdAt", now); // Match LocalDateTime type
        mockUsers.add(elite);

        // 2. Intermediate (72% Success)
        Map<String, Object> intermediate = new HashMap<>();
        intermediate.put("id", "test_mid");
        intermediate.put("firstName", "Kasun");
        intermediate.put("lastName", "Perera");
        intermediate.put("email", "kasun@example.com");
        intermediate.put("role", Role.ROLE_FREELANCER);
        intermediate.put("experienceYears", 3);
        intermediate.put("completedJobsCount", 12);
        intermediate.put("skills", new ArrayList<>(Arrays.asList("Java", "MySQL", "JavaScript")));
        intermediate.put("averageRating", 4.2);
        intermediate.put("hourlyRate", 45.0);
        intermediate.put("jobSuccessScore", 85.0);
        intermediate.put("profilePictureUrl", "https://i.pravatar.cc/150?u=kasun");
        intermediate.put("isActive", true);
        intermediate.put("createdAt", now.minusMonths(3));
        mockUsers.add(intermediate);

        // 3. Beginner (42% Success)
        Map<String, Object> beginner = new HashMap<>();
        beginner.put("id", "test_beg");
        beginner.put("firstName", "Nimal");
        beginner.put("lastName", "Silva");
        beginner.put("email", "nimal@example.com");
        beginner.put("role", Role.ROLE_FREELANCER);
        beginner.put("experienceYears", 1);
        beginner.put("completedJobsCount", 2);
        beginner.put("skills", new ArrayList<>(Arrays.asList("HTML", "CSS")));
        beginner.put("averageRating", 3.8);
        beginner.put("hourlyRate", 20.0);
        beginner.put("jobSuccessScore", 75.0);
        beginner.put("profilePictureUrl", "https://i.pravatar.cc/150?u=nimal");
        beginner.put("isActive", true);
        beginner.put("createdAt", now.minusWeeks(2));
        mockUsers.add(beginner);

        // 4. Senior Pro (91% Success)
        Map<String, Object> senior = new HashMap<>();
        senior.put("id", "test_sen");
        senior.put("firstName", "Dilani");
        senior.put("lastName", "Fernando");
        senior.put("email", "dilani@expert.com");
        senior.put("role", Role.ROLE_FREELANCER);
        senior.put("experienceYears", 8);
        senior.put("completedJobsCount", 85);
        senior.put("skills", new ArrayList<>(Arrays.asList("Architecture", "Docker", "Go", "AWS")));
        senior.put("averageRating", 4.7);
        senior.put("hourlyRate", 95.0);
        senior.put("jobSuccessScore", 94.0);
        senior.put("profilePictureUrl", "https://i.pravatar.cc/150?u=dilani");
        senior.put("isActive", true);
        senior.put("createdAt", now.minusYears(1));
        mockUsers.add(senior);

        freelancers.addAll(0, mockUsers);
        
        return freelancers;
    }

    public List<Map<String, Object>> getAllClients() {
        System.out.println("DEBUG: Fetching clients from Database...");
        List<Map<String, Object>> clients = userRepository.findAll().stream()
                .filter(user -> user != null && Role.ROLE_CLIENT.equals(user.getRole()))
                .map(user -> {
                    Map<String, Object> map = new java.util.HashMap<>();
                    map.put("id", user.getId());
                    map.put("firstName", user.getFirstName());
                    map.put("lastName", user.getLastName());
                    map.put("email", user.getEmail());
                    map.put("role", Role.ROLE_CLIENT);
                    map.put("isActive", user.isActive());
                    map.put("createdAt", user.getCreatedAt());
                    map.put("profilePictureUrl", user.getProfilePictureUrl());

                    clientProfileRepository.findByUserId(user.getId()).ifPresent(profile -> {
                        map.put("companyName", profile.getCompanyName());
                        map.put("industry", profile.getIndustry());
                    });
                    return map;
                })
                .collect(Collectors.toCollection(ArrayList::new));

        // Fallback: If DB is still empty or has few, add mock ones to ensure we have at least 6
        if (clients.size() < 6) {
            System.out.println("DEBUG: DB has only " + clients.size() + " clients. Adding mock fallbacks.");
            java.time.LocalDateTime now = java.time.LocalDateTime.now();
            String[] companyNames = {"Nexus Tech Solutions", "Vivid Creative Agency", "Global Shop Systems", "Quantum Finance Lab", "MedTech Innovations Ltd", "Swift Logistics Group"};
            String[] industries = {"AI & Robotics", "Media & Entertainment", "E-commerce", "FinTech", "Healthcare", "Supply Chain"};
            String[] firstNames = {"Sarah", "Marcus", "Elena", "David", "Aisha", "Thomas"};
            String[] lastNames = {"Chen", "Vance", "Rodriguez", "Park", "Hassan", "Miller"};
            
            for (int i = clients.size(); i < 6; i++) {
                Map<String, Object> client = new java.util.HashMap<>();
                client.put("id", "c_mock_" + (i + 1));
                client.put("firstName", firstNames[i]);
                client.put("lastName", lastNames[i]);
                client.put("email", firstNames[i].toLowerCase() + "@mock.com");
                client.put("role", Role.ROLE_CLIENT);
                client.put("isActive", true);
                client.put("createdAt", now.minusMonths(i + 1));
                client.put("companyName", companyNames[i]);
                client.put("industry", industries[i]);
                client.put("profilePictureUrl", "https://i.pravatar.cc/150?u=" + firstNames[i].toLowerCase());
                clients.add(client);
            }
        }

        System.out.println("DEBUG: Returning " + clients.size() + " clients total.");
        return clients;
    }

    @Transactional
    public void deleteUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (Role.ROLE_FREELANCER.equals(user.getRole())) {
            freelancerProfileRepository.findByUserId(userId).ifPresent(profile -> 
                freelancerProfileRepository.deleteById(profile.getId())
            );
        } else if (Role.ROLE_CLIENT.equals(user.getRole())) {
            clientProfileRepository.findByUserId(userId).ifPresent(profile -> 
                clientProfileRepository.deleteById(profile.getId())
            );
        }

        userRepository.deleteById(userId);
    }
}
