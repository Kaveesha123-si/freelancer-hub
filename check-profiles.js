const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        const db = client.db('freelancemarketplace');
        const col = db.collection('client_profiles');

        const profiles = await col.find({}).limit(5).toArray();
        console.log(JSON.stringify(profiles, null, 2));

    } finally {
        await client.close();
    }
}

run();
