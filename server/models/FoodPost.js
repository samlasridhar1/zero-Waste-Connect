const mongoose = require('mongoose');

const foodPostSchema = new mongoose.Schema({
    donorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    quantity: {
        type: String,
        required: true,
    },
    address: {
        type: String,
        required: true,
    },
    foodType: {
        type: String,
        enum: ['veg', 'non-veg'],
        required: true,
    },
    cookedTime: {
        type: Date,
        required: true,
    },
    expiryTime: {
        type: Date,
        required: true,
    },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    notes: {
        type: String,
    },
    imageUrl: {
        type: String,
    },
    status: {
        type: String,
        enum: ['available', 'matched', 'picked', 'delivered', 'expired'],
        default: 'available',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model('FoodPost', foodPostSchema);
