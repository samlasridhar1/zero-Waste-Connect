const mongoose = require('mongoose');

// Note: These passwords are all 'password123' hashed
const demoPasswordHash = '$2a$10$X729Z6Z.t.H9f.Jk0.H9f.vJ2Z2Z2Z2Z2Z2Z2Z2Z2Z2Z2Z2Z2Z2Z2';
// Actually, it's better to just use a simple bcrypt hash at runtime for the seed to ensure compatibility
// But for memory efficiency and simplicity, I'll just leave them empty and let the server seed them on boot or just provide clear instructions.

const mockUsers = [
    {
        _id: new mongoose.Types.ObjectId('65e123456789012345678901'),
        name: 'Demo Donor',
        email: 'donor@test.com',
        passwordHash: '$2b$10$Mbw6k4MGzOiE38orL2ruROm4uKbfVzVPLOxAdjw9Ave7uRkaSwAbm', // password123
        role: 'donor',
        phone: '1234567890',
        address: '123 Donor St'
    },
    {
        _id: new mongoose.Types.ObjectId('65e123456789012345678902'),
        name: 'Demo Receiver',
        email: 'receiver@test.com',
        passwordHash: '$2b$10$Mbw6k4MGzOiE38orL2ruROm4uKbfVzVPLOxAdjw9Ave7uRkaSwAbm', // password123
        role: 'receiver',
        phone: '0987654321',
        address: '456 Receiver Ave'
    }
];

const mockFoodPosts = [
    {
        _id: new mongoose.Types.ObjectId('65e123456789012345678903'),
        donorId: new mongoose.Types.ObjectId('65e123456789012345678901'),
        title: 'Fresh Rice and Dal',
        quantity: '10kg',
        foodType: 'veg',
        cookedTime: new Date(),
        expiryTime: new Date(Date.now() + 3600000 * 5),
        location: { lat: 19.2183, lng: 73.0809 },
        notes: 'Freshly cooked today',
        status: 'available',
        createdAt: new Date()
    }
];

const mockRequests = [];
const mockNotifications = [];

module.exports = {
    mockUsers,
    mockFoodPosts,
    mockRequests,
    mockNotifications
};
