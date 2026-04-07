const { MongoClient, ObjectId } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        const db = client.db('freelancemarketplace');
        const usersCol = db.collection('users');
        const profilesCol = db.collection('client_profiles');

        const clientData = [
            { name: "Sarah Chen", company: "Nexus Tech Solutions", industry: "AI & Robotics" },
            { name: "Marcus Vance", company: "Vivid Creative Agency", industry: "Media & Entertainment" },
            { name: "Elena Rodriguez", company: "Global Shop Systems", industry: "E-commerce" },
            { name: "David Park", company: "Quantum Finance Lab", industry: "FinTech" },
            { name: "Aisha Hassan", company: "MedTech Innovations Ltd", industry: "Healthcare" },
            { name: "Thomas Miller", company: "Swift Logistics Group", industry: "Supply Chain" }
        ];

        console.log('Seeding 6 clients...');
        for (let i = 0; i < clientData.length; i++) {
            const data = clientData[i];
            const email = data.name.replace(" ", ".").toLowerCase() + "@company.com";
            const username = data.name.split(" ")[0].toLowerCase() + (i + 1);

            const user = {
                firstName: data.name.split(" ")[0],
                lastName: data.name.split(" ")[1],
                email: email,
                username: username,
                password: "client123", // In a real app, this should be hashed
                role: "ROLE_CLIENT",
                isActive: true,
                createdAt: new Date(Date.now() - (i + 1) * 24 * 60 * 60 * 1000 * 30), // Months ago
                updatedAt: new Date()
            };

            await usersCol.updateOne({ email }, { $set: user }, { upsert: true });
            const insertedUser = await usersCol.findOne({ email });

            const profile = {
                userId: insertedUser._id.toString(),
                companyName: data.company,
                industry: data.industry,
                websiteUrl: `https://www.${data.company.replace(/\s+/g, '').toLowerCase()}.com`,
                companyDescription: `Leading experts in ${data.industry}. Dedicated to innovation and excellence.`,
                averageRating: 4.5 + Math.random() * 0.5,
                totalJobsPosted: 5 + Math.floor(Math.random() * 15)
            };

            await profilesCol.updateOne({ userId: profile.userId }, { $set: profile }, { upsert: true });
        }

        console.log('Successfully seeded 6 clients and their profiles.');

    } catch (err) {
        console.error('Error seeding clients:', err);
    } finally {
        await client.close();
    }
}

run();
