const { MongoClient, ObjectId } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        const db = client.db('freelancemarketplace');
        const usersCol = db.collection('users');
        const profilesCol = db.collection('freelancer_profiles');
        const jobsCol = db.collection('jobs');

        // 1. Update the existing job to have a REAL description
        const jobId = '69bae82a523a9022ba126c06';
        await jobsCol.updateOne(
            { _id: new ObjectId(jobId) },
            { 
                $set: { 
                    title: 'Senior Software Engineer (Full Stack)',
                    description: 'We are looking for a Senior Full Stack Engineer to build a scalable marketplace. Must be expert in React, Node.js, and MongoDB. Experience with cloud infrastructure (AWS/GCP) and system design is highly preferred.',
                    requiredSkills: ['React', 'Node.js', 'MongoDB', 'AWS', 'System Design'],
                    budget: 5000,
                    experienceLevel: 'Expert'
                } 
            }
        );
        console.log('Updated Job 69bae82a523a9022ba126c06 with high-quality description.');

        // 2. Generate 15 varied freelancers
        const techStacks = [
            { name: 'Perfect Match', bio: 'Senior Full Stack Engineer with 10 years experience in React, Node.js, and MongoDB. AWS Certified Pro.', skills: ['React', 'Node.js', 'MongoDB', 'AWS', 'System Design'], rating: 5.0, jobs: 85 },
            { name: 'Strong React Dev', bio: 'Expert React developer. Built 20+ applications using Node, Express and MongoDB.', skills: ['React', 'Node.js', 'MongoDB', 'JavaScript'], rating: 4.8, jobs: 45 },
            { name: 'Backend Specialist', bio: 'Node.js and Database expert. Strong in MongoDB and System Architecture.', skills: ['Node.js', 'MongoDB', 'Docker', 'PostgreSQL'], rating: 4.7, jobs: 30 },
            { name: 'Cloud Architect', bio: 'AWS and Cloud infrastructure expert. Experience with Node and Python.', skills: ['AWS', 'Cloud', 'Node.js', 'Kubernetes'], rating: 4.9, jobs: 50 },
            { name: 'Java Backend', bio: 'Senior Java Developer. Spring Boot focus. Learning React.', skills: ['Java', 'Spring Boot', 'SQL', 'React'], rating: 4.6, jobs: 60 },
            { name: 'Python Dev', bio: 'Django and FastAPI developer. Strong API experience.', skills: ['Python', 'Django', 'API', 'PostgreSQL'], rating: 4.5, jobs: 25 },
            { name: 'Frontend Enthusiast', bio: 'Junior React developer. Eager to learn Node and Mongo.', skills: ['React', 'CSS', 'HTML', 'JavaScript'], rating: 4.2, jobs: 5 },
            { name: 'React Native Dev', bio: 'Mobile developer using React Native and Firebase.', skills: ['React Native', 'Firebase', 'Mobile', 'UI'], rating: 4.4, jobs: 12 },
            { name: 'UI Designer', bio: 'Creative UI Designer. Figma expert. Knows basic HTML/CSS.', skills: ['Figma', 'UI/UX', 'Design', 'HTML'], rating: 4.8, jobs: 35 },
            { name: 'Graphic Designer', bio: 'Branding and logo expert. Adobe suite master.', skills: ['Logo', 'Branding', 'Photoshop', 'Illustrator'], rating: 4.9, jobs: 90 },
            { name: 'Content Writer', bio: 'Tech writer. Writes documentation and blogs about Software.', skills: ['Writing', 'SEO', 'Documentation', 'Tech Blogs'], rating: 4.7, jobs: 40 },
            { name: 'Product Manager', bio: 'Agile enthusiast. Experienced in leading dev teams.', skills: ['Agile', 'PM', 'Scrum', 'Leadership'], rating: 4.6, jobs: 20 },
            { name: 'Data Scientist', bio: 'Python, R and Spark expert. Machine learning focus.', skills: ['Python', 'Machine Learning', 'Data', 'SQL'], rating: 4.5, jobs: 15 },
            { name: 'DevOps Junior', bio: 'Learning Docker and CI/CD pipelines.', skills: ['Docker', 'CI/CD', 'Linux', 'Bash'], rating: 4.1, jobs: 3 },
            { name: 'SEO Expert', bio: 'Helping apps rank on Google.', skills: ['SEO', 'Marketing', 'Analytics', 'Conversion'], rating: 4.3, jobs: 22 }
        ];

        console.log('Inserting 15 varied freelancers...');
        for (let i = 0; i < techStacks.length; i++) {
            const ts = techStacks[i];
            const email = `dev${i}@example.com`;
            const user = { email, firstName: ts.name.split(' ')[0], lastName: ts.name.split(' ').slice(1).join(' ') || 'Dev', role: 'ROLE_FREELANCER' };
            await usersCol.updateOne({ email }, { $set: user }, { upsert: true });
            const inserted = await usersCol.findOne({ email });
            
            const profile = {
                userId: inserted._id.toString(),
                bio: ts.bio,
                skills: ts.skills,
                hourlyRate: 40 + Math.random() * 60,
                averageRating: ts.rating,
                completedJobsCount: ts.jobs,
                portfolio: [{ title: 'Main Project', description: 'Selected work matching my skillset' }]
            };
            await profilesCol.updateOne({ userId: profile.userId }, { $set: profile }, { upsert: true });
        }

        console.log('Seeding complete! 15 diverse freelancers + 5 initial ones = 20 total.');

    } finally {
        await client.close();
    }
}

run().catch(console.dir);
