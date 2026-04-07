const { MongoClient, ObjectId } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        const db = client.db('freelancemarketplace');
        const jobsCol = db.collection('jobs');

        const clientId = '69bae4074ba19b03bf304bf0';

        const demoJobs = [
            {
                title: 'Senior Software Engineer (Full Stack)',
                description: 'Build a scalable marketplace using React, Node.js and MongoDB. Experience with AWS is requested.',
                category: 'Programming & Tech',
                requiredSkills: ['React', 'Node.js', 'MongoDB', 'AWS'],
                budget: 5000,
                deadline: new Date('2026-04-10'),
                experienceLevel: 'Expert',
                status: 'OPEN',
                clientId: clientId,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                title: 'Mobile App Developer (React Native)',
                description: 'Develop a cross-platform mobile app for iOS and Android. Integration with Firebase.',
                category: 'Mobile Development',
                requiredSkills: ['React Native', 'Firebase', 'Redux'],
                budget: 3500,
                deadline: new Date('2026-04-15'),
                experienceLevel: 'Intermediate',
                status: 'OPEN',
                clientId: clientId,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                title: 'UI/UX Designer for Fintech App',
                description: 'Create modern, clean designs in Figma for a new mobile banking application.',
                category: 'Design & Creative',
                requiredSkills: ['Figma', 'UI Design', 'Fintech'],
                budget: 1200,
                deadline: new Date('2026-03-30'),
                experienceLevel: 'Expert',
                status: 'OPEN',
                clientId: clientId,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                title: 'QA Automation Engineer',
                description: 'Setup end-to-end testing suite using Cypress or Selenium for a web platform.',
                category: 'Programming & Tech',
                requiredSkills: ['Cypress', 'JavaScript', 'Testing'],
                budget: 2000,
                deadline: new Date('2026-04-20'),
                experienceLevel: 'Intermediate',
                status: 'OPEN',
                clientId: clientId,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                title: 'Data Scientist - ML Integration',
                description: 'Implement a recommendation engine using Python and Scikit-Learn.',
                category: 'Data Science',
                requiredSkills: ['Python', 'Machine Learning', 'SQL'],
                budget: 4500,
                deadline: new Date('2026-05-01'),
                experienceLevel: 'Expert',
                status: 'OPEN',
                clientId: clientId,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                title: 'SEO Content Strategist',
                description: 'Optimize our blog and landing pages to rank for competitive keywords.',
                category: 'Writing & Translation',
                requiredSkills: ['SEO', 'Content Writing', 'Marketing'],
                budget: 800,
                deadline: new Date('2026-03-25'),
                experienceLevel: 'Intermediate',
                status: 'OPEN',
                clientId: clientId,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ];

        console.log('Clearing existing and inserting 6 demo jobs...');
        // Using upsert or just insertMany. To keep it clean, let's insert them.
        for (const job of demoJobs) {
            await jobsCol.updateOne(
                { title: job.title, clientId: job.clientId }, 
                { $set: job }, 
                { upsert: true }
            );
        }

        console.log('Seeding complete! 6 demo jobs are now in the dashboard.');

    } finally {
        await client.close();
    }
}

run().catch(console.dir);
