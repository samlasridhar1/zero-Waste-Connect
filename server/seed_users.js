require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function seedUsers() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected!');

        const password = 'password123';
        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const testUsers = [
            {
                name: 'Demo Donor',
                email: 'donor@test.com',
                passwordHash,
                role: 'donor',
                phone: '1234567890',
                address: '123 Donor St',
            },
            {
                name: 'Demo Receiver',
                email: 'receiver@test.com',
                passwordHash,
                role: 'receiver',
                phone: '0987654321',
                address: '456 Receiver Ave',
            },
            {
                name: 'Demo Volunteer',
                email: 'volunteer@test.com',
                passwordHash,
                role: 'volunteer',
                phone: '1122334455',
                address: '789 Volunteer Rd',
            },
        ];

        for (const userData of testUsers) {
            const existing = await User.findOne({ email: userData.email });
            if (existing) {
                // Update the password hash in case it was wrong
                await User.updateOne({ email: userData.email }, { $set: { passwordHash } });
                console.log(`✅ Updated password for existing user: ${userData.email}`);
            } else {
                await User.create(userData);
                console.log(`✅ Created user: ${userData.email}`);
            }
        }

        console.log('\n🎉 Done! You can now log in with:');
        console.log('   donor@test.com     / password123');
        console.log('   receiver@test.com  / password123');
        console.log('   volunteer@test.com / password123');

        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error('❌ Error:', err.message);
        process.exit(1);
    }
}

seedUsers();
