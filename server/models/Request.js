const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
    foodPostId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'FoodPost',
        required: true,
    },
    receiverId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    volunteerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    pickupTime: {
        type: Date,
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'picked', 'delivered'],
        default: 'pending',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('Request', requestSchema);
