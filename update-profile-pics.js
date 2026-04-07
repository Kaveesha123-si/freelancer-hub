const { MongoClient, ObjectId } = require('mongodb');

async function updateProfilePictures() {
    const uri = 'mongodb://localhost:27017';
    const client = new MongoClient(uri);

    try {
        await client.connect();
        const db = client.db('freelancemarketplace');
        const usersCollection = db.collection('users');

        const users = await usersCollection.find({ profilePictureUrl: { $exists: false } }).toArray();
        console.log(`Found ${users.length} users without profile pictures.`);

        for (const user of users) {
            const seedName = user.firstName || 'User';
            const profilePictureUrl = `https://i.pravatar.cc/150?u=${seedName.toLowerCase()}${user._id.toString().slice(-4)}`;

            await usersCollection.updateOne(
                { _id: user._id },
                { $set: { profilePictureUrl } }
            );
            console.log(`Updated user ${user.email} with picture: ${profilePictureUrl}`);
        }

        // Also update users who have null profilePictureUrl
        const usersWithNull = await usersCollection.find({ profilePictureUrl: null }).toArray();
        console.log(`Found ${usersWithNull.length} users with null profile pictures.`);

        for (const user of usersWithNull) {
            const seedName = user.firstName || 'User';
            const profilePictureUrl = `https://i.pravatar.cc/150?u=${seedName.toLowerCase()}${user._id.toString().slice(-4)}`;

            await usersCollection.updateOne(
                { _id: user._id },
                { $set: { profilePictureUrl } }
            );
            console.log(`Fixed user ${user.email} with picture: ${profilePictureUrl}`);
        }

        console.log('Successfully updated all users with profile pictures.');
    } catch (err) {
        console.error('Error updating profile pictures:', err);
    } finally {
        await client.close();
    }
}

updateProfilePictures();
