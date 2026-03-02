const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
    const users = await User.find({}, 'email name role passwordHash');
    console.log('Registered Users:', JSON.stringify(users, null, 2));
    process.exit(0);
}).catch(console.error);
