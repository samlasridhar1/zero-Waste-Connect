const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    // using raw update to bypass mongoose schema validations
    const users = await User.find({});
    for (let u of users) {
        if (u.email) {
            u.email = u.email.trim().toLowerCase();
            await u.save();
        }
    }
    const result = await User.collection.updateMany(
        {},
        [{ $set: { role: { $toLower: "$role" } } }]
    );
    console.log('Roles normalized successfully, updated:', result.modifiedCount);
    process.exit(0);
}).catch(console.error);
