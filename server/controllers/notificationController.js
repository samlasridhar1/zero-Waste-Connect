const Notification = require('../models/Notification');
const mongoose = require('mongoose');
const { mockNotifications } = require('../mockData');

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let notifications;
        if (isDbConnected) {
            notifications = await Notification.find({ userId: req.user.id })
                .sort('-createdAt');
        } else {
            console.log('Using Mock Database for Fetching Notifications');
            notifications = mockNotifications
                .filter(n => n.userId.toString() === req.user.id.toString())
                .sort((a, b) => b.createdAt - a.createdAt);
        }

        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let notification;
        if (isDbConnected) {
            notification = await Notification.findById(req.params.id);
        } else {
            notification = mockNotifications.find(n => n._id.toString() === req.params.id.toString());
        }

        if (!notification || notification.userId.toString() !== req.user.id) {
            return res.status(404).json({ message: 'Notification not found' });
        }

        notification.read = true;

        if (isDbConnected) {
            await notification.save();
        }

        res.status(200).json(notification);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


module.exports = {
    getNotifications,
    markAsRead
};
