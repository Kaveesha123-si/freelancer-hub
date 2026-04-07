const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        const db = client.db('freelancemarketplace');
        const usersCol = db.collection('users');
        const profilesCol = db.collection('freelancer_profiles');

        const mockUsers = [
            { email: 'sarah@example.com', firstName: 'Sarah', lastName: 'Johnson', role: 'ROLE_FREELANCER' },
            { email: 'mike@example.com', firstName: 'Mike', lastName: 'Chen', role: 'ROLE_FREELANCER' },
            { email: 'alex@example.com', firstName: 'Alex', lastName: 'Garcia', role: 'ROLE_FREELANCER' },
            { email: 'priya@example.com', firstName: 'Priya', lastName: 'Sharma', role: 'ROLE_FREELANCER' },
            { email: 'emma@example.com', firstName: 'Emma', lastName: 'Davis', role: 'ROLE_FREELANCER' }
        ];

        console.log('Inserting users...');
        for (const u of mockUsers) {
            await usersCol.updateOne({ email: u.email }, { $set: u }, { upsert: true });
        }

        const insertedUsers = await usersCol.find({ role: 'ROLE_FREELANCER' }).toArray();

        const mockProfiles = [
            {
                userId: insertedUsers[0]._id.toString(),
                bio: 'Expert React and Node.js developer with 5 years experience building complex web applications.',
                skills: ['React', 'Node.js', 'TypeScript', 'MongoDB'],
                hourlyRate: 50.0,
                averageRating: 4.9,
                completedJobsCount: 42,
                portfolio: [{ title: 'E-commerce App', description: 'Built with React and Redux' }]
            },
            {
                userId: insertedUsers[1]._id.toString(),
                bio: 'Fullstack developer specializing in Python, Django, and AI integrations.',
                skills: ['Python', 'Django', 'Machine Learning', 'AWS'],
                hourlyRate: 65.0,
                averageRating: 4.7,
                completedJobsCount: 28,
                portfolio: [{ title: 'Health Tracker', description: 'AI-driven health monitoring' }]
            },
            {
                userId: insertedUsers[2]._id.toString(),
                bio: 'UI/UX Designer and Frontend Engineer. Passionate about creating beautiful, user-centered designs.',
                skills: ['UI/UX', 'Figma', 'React', 'Tailwind CSS'],
                hourlyRate: 55.0,
                averageRating: 4.5,
                completedJobsCount: 15,
                portfolio: [{ title: 'Dashboard System', description: 'Glassmorphism dashboard design' }]
            },
            {
                userId: insertedUsers[3]._id.toString(),
                bio: 'Senior Backend Developer focused on scalable Java and Spring Boot architectures.',
                skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Docker'],
                hourlyRate: 70.0,
                averageRating: 4.8,
                completedJobsCount: 56,
                portfolio: [{ title: 'Banking Service', description: 'Distributed transaction management' }]
            },
            {
                userId: insertedUsers[4]._id.toString(),
                bio: 'Mobile App Specialist for iOS and Android. High-performance native apps.',
                skills: ['Flutter', 'Dart', 'Firebase', 'GraphQL'],
                hourlyRate: 60.0,
                averageRating: 4.6,
                completedJobsCount: 20,
                portfolio: [{ title: 'Fitness App', description: 'Real-time workout tracker' }]
            }
        ];

        console.log('Inserting/Updating freelancer profiles...');
        for (const p of mockProfiles) {
            await profilesCol.updateOne({ userId: p.userId }, { $set: p }, { upsert: true });
        }

        console.log('Seeding complete! 5 diverse freelancer profiles are ready.');

    } finally {
        await client.close();
    }
}

run().catch(console.dir);
