const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        const db = client.db('freelancemarketplace');
        const col = db.collection('client_profiles');

        const duplicates = await col.aggregate([
            { $group: { _id: "$userId", count: { $sum: 1 } } },
            { $match: { count: { $gt: 1 } } }
        ]).toArray();

        console.log('Duplicate User IDs in client_profiles:');
        console.log(JSON.stringify(duplicates, null, 2));

    } finally {
        await client.close();
    }
}

run();
