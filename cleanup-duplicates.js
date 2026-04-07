const { MongoClient } = require('mongodb');

const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/freelancemarketplace';
const client = new MongoClient(uri);

async function run() {
    try {
        await client.connect();
        const db = client.db('freelancemarketplace');

        await cleanupCollection(db, 'client_profiles');
        await cleanupCollection(db, 'freelancer_profiles');

    } finally {
        await client.close();
    }
}

async function cleanupCollection(db, collectionName) {
    const col = db.collection(collectionName);
    const duplicates = await col.aggregate([
        { $group: { _id: "$userId", docs: { $push: "$_id" }, count: { $sum: 1 } } },
        { $match: { count: { $gt: 1 } } }
    ]).toArray();

    console.log(`Cleaning up ${duplicates.length} duplicate user IDs in ${collectionName}...`);

    for (const dup of duplicates) {
        // Keep the first one, delete the rest
        const toDelete = dup.docs.slice(1);
        await col.deleteMany({ _id: { $in: toDelete } });
        console.log(`Removed ${toDelete.length} duplicates for userId: ${dup._id}`);
    }
}

run();
