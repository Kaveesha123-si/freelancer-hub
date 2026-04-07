const { MongoClient, ObjectId } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        const db = client.db('freelancemarketplace');
        const usersCol = db.collection('users');
        const profilesCol = db.collection('freelancer_profiles');

        console.log('Generating 20 realistic freelancers with human names...');

        const realFreelancers = [
            { name: 'Alex Carter', bio: 'Senior Full Stack Developer with 8+ years of experience in React, Node.js, and MongoDB. Professional AWS Architect.', skills: ['React', 'Node.js', 'MongoDB', 'AWS', 'System Design'], rating: 5.0, jobs: 112 },
            { name: 'Sarah Jenkins', bio: 'Expert Frontend Engineer specializing in React and modern CSS frameworks. Strong focus on UI/UX and performance.', skills: ['React', 'CSS', 'Tailwind', 'JavaScript', 'UI/UX'], rating: 4.9, jobs: 85 },
            { name: 'Michael Ross', bio: 'Backend specialist focused on scalable Node.js architectures and database optimization. Docker and Kubernetes enthusiast.', skills: ['Node.js', 'MongoDB', 'Docker', 'Kubernetes', 'Redis'], rating: 4.8, jobs: 64 },
            { name: 'Priya Sharma', bio: 'Versatile Full Stack Developer. Extensive experience with MERN stack and cloud integrations.', skills: ['React', 'Node.js', 'Express', 'MongoDB', 'GCP'], rating: 4.7, jobs: 42 },
            { name: 'David Miller', bio: 'Data Scientist turned Web Developer. Expert in Python and integrating ML models into web applications.', skills: ['Python', 'Django', 'Machine Learning', 'SQL', 'React'], rating: 4.9, jobs: 38 },
            { name: 'Sofia Rodriguez', bio: 'Lead Mobile Developer. Expert in React Native and Flutter. Delivered 20+ applications to App Store.', skills: ['React Native', 'Mobile', 'Firebase', 'TypeScript'], rating: 5.0, jobs: 95 },
            { name: 'James Wilson', bio: 'DevOps Engineer and Site Reliability expert. Professional experience with CI/CD and Terraform.', skills: ['Terraform', 'CI/CD', 'AWS', 'Linux', 'Ansible'], rating: 4.6, jobs: 55 },
            { name: 'Emma Thompson', bio: 'Senior Software Engineer with a passion for clean code and TDD. Expert in TypeScript and React.', skills: ['TypeScript', 'React', 'Testing', 'Clean Code'], rating: 4.8, jobs: 72 },
            { name: 'Ryan Cooper', bio: 'Full Stack Developer with a background in Security. Focused on building safe and scalable applications.', skills: ['Node.js', 'React', 'Security', 'Auth', 'MongoDB'], rating: 4.7, jobs: 29 },
            { name: 'Olivia Bennett', bio: 'Creative Technical Lead. Expert in building beautiful, interactive web experiences using React and Three.js.', skills: ['React', 'Three.js', 'Animation', 'WebGL'], rating: 4.9, jobs: 48 },
            { name: 'Liam Wright', bio: 'Go and Rust enthusiast. Building high-performance backend microservices.', skills: ['Go', 'Rust', 'Backend', 'Microservices', 'gRPC'], rating: 4.5, jobs: 18 },
            { name: 'Isabella Garcia', bio: 'Product-minded Full Stack Engineer. Helping startups build MVP fast with React and Firebase.', skills: ['React', 'Firebase', 'NoSQL', 'Agile'], rating: 4.8, jobs: 31 },
            { name: 'Noah Martinez', bio: 'Senior Java Developer. Migration specialist from Monolith to Microservices with Spring Boot.', skills: ['Java', 'Spring Boot', 'Microservices', 'SQL'], rating: 4.7, jobs: 89 },
            { name: 'Chloe Sullivan', bio: 'UI Engineer. Bridging the gap between design and code with advanced React component libraries.', skills: ['React', 'Storybook', 'Design Systems', 'Figma'], rating: 4.9, jobs: 53 },
            { name: 'Ethan Walker', bio: 'Full Stack Engineer with strong experience in GraphQL and Apollo. Building type-safe APIs.', skills: ['GraphQL', 'Apollo', 'Node.js', 'React', 'TypeScript'], rating: 4.6, jobs: 22 },
            { name: 'Mia Chen', bio: 'Ruby on Rails and React developer. Strong focus on developer experience and productivity.', skills: ['Ruby', 'Rails', 'React', 'PostgreSQL'], rating: 4.4, jobs: 41 },
            { name: 'Lucas Black', bio: 'Embedded systems expert. Building IoT dashboards with React and C++.', skills: ['C++', 'IoT', 'React', 'Real-time'], rating: 4.8, jobs: 105 },
            { name: 'Amelia Page', bio: 'Accessibility expert and Frontend developer. Ensuring the web is open to everyone.', skills: ['Accessibility', 'A11y', 'React', 'HTML'], rating: 5.0, jobs: 37 },
            { name: 'William Stone', bio: 'PHP and Laravel veteran. Helping migrate legacy apps to modern React frontends.', skills: ['PHP', 'Laravel', 'React', 'MySQL'], rating: 4.3, jobs: 120 },
            { name: 'Zoe Quinn', bio: 'QA Lead and Automation specialist. Expert in Cypress and Playwright.', skills: ['Cypress', 'Playwright', 'QA', 'Automation'], rating: 4.7, jobs: 61 }
        ];

        // Delete old freelancers to prevent name pollution
        console.log('Cleaning up old freelancer data...');
        // Find all roles ROLE_FREELANCER and delete
        const freelancers = await usersCol.find({ role: 'ROLE_FREELANCER' }).toArray();
        const freelancerUserIds = freelancers.map(u => u._id.toString());
        await profilesCol.deleteMany({ userId: { $in: freelancerUserIds } });
        await usersCol.deleteMany({ role: 'ROLE_FREELANCER' });

        console.log('Inserting 20 fresh realistic freelancers...');
        for (let i = 0; i < realFreelancers.length; i++) {
            const f = realFreelancers[i];
            const email = `freelancer${i}@example.com`;
            const [firstName, ...lastNameParts] = f.name.split(' ');
            const lastName = lastNameParts.join(' ');
            
            const user = { 
                email, 
                firstName, 
                lastName, 
                role: 'ROLE_FREELANCER',
                password: '$2a$10$8.UnVuG9HHgffUDAlk8q6uy5QLjLpN29OY779wt9A2tFmY0uH..1q' // password123
            };
            
            const result = await usersCol.insertOne(user);
            const userId = result.insertedId.toString();
            
            const profile = {
                userId: userId,
                bio: f.bio,
                skills: f.skills,
                hourlyRate: 40 + Math.random() * 60,
                averageRating: f.rating,
                completedJobsCount: f.jobs,
                portfolio: [{ title: 'Main Project', description: 'Selected work matching my skillset' }]
            };
            await profilesCol.insertOne(profile);
        }

        console.log('Seeding complete! 20 real freelancers are now in the system.');

    } finally {
        await client.close();
    }
}

run().catch(console.dir);
