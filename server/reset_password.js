const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const resetPassword = async (email, newPassword) => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(newPassword, salt);

        const result = await User.updateOne(
            { email: email.trim().toLowerCase() },
            { $set: { passwordHash: hashedPassword } }
        );

        if (result.matchedCount > 0) {
            console.log(`Password reset successful for ${email}`);
        } else {
            console.log(`User ${email} not found`);
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

const email = process.argv[2];
const password = process.argv[3];

if (!email || !password) {
    console.log('Usage: node reset_password.js <email> <new_password>');
    process.exit(1);
}

resetPassword(email, password);
