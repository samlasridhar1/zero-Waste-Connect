const Rating = require('../models/Rating');
const User = require('../models/User');

// @desc    Create new rating
// @route   POST /api/ratings
// @access  Private
const createRating = async (req, res) => {
    try {
        const { toUserId, rating, review } = req.body;

        const newRating = await Rating.create({
            fromUserId: req.user.id,
            toUserId,
            rating,
            review,
        });

        // Update user average rating
        const ratings = await Rating.find({ toUserId });
        const avgRating = ratings.reduce((acc, item) => item.rating + acc, 0) / ratings.length;

        await User.findByIdAndUpdate(toUserId, { rating: avgRating.toFixed(1) });

        res.status(201).json(newRating);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user ratings
// @route   GET /api/users/:id/ratings
// @access  Private
const getUserRatings = async (req, res) => {
    try {
        const ratings = await Rating.find({ toUserId: req.params.id }).populate('fromUserId', 'name role').sort('-createdAt');
        res.status(200).json(ratings);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


module.exports = {
    createRating,
    getUserRatings
};
