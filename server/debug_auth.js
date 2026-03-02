const mongoose = require('mongoose');
const User = require('./models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const testAuth = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const email = 'debug_test@example.com';
        const password = 'password123';

        // Delete if exists
        await User.deleteMany({ email });

        // Register
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name: 'Debug Test',
            email,
            passwordHash: hashedPassword,
            role: 'donor'
        });
        console.log('User created:', user.email);
        console.log('Stored Hash:', user.passwordHash);

        // Try Login
        const foundUser = await User.findOne({ email });
        const isMatch = await bcrypt.compare(password, foundUser.passwordHash);
        console.log('Login match:', isMatch);

        // Try with wrong password
        const isMatchWrong = await bcrypt.compare('wrongpassword', foundUser.passwordHash);
        console.log('Login match (wrong pw):', isMatchWrong);

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

testAuth();
