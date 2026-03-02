const express = require('express');
const router = express.Router();
const {
    createRating,
    getUserRatings
} = require('../controllers/ratingController');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, createRating);

// The get user ratings would typically be mounted differently, but we can handle it via query or specific param here
// Since user routes aren't deeply nested here, we'll keep it simple: /api/ratings/user/:id
router.get('/user/:id', protect, getUserRatings);

module.exports = router;
