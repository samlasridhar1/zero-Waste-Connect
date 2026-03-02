const express = require('express');
const router = express.Router();
const {
    createFoodPost,
    getFoodPosts,
    getFoodPostById,
    updateFoodPost,
    deleteFoodPost,
    getMyFoodPosts,
} = require('../controllers/foodController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/my', protect, authorize('donor'), getMyFoodPosts);

router.route('/')
    .post(protect, authorize('donor'), createFoodPost)
    .get(protect, getFoodPosts);

router.route('/:id')
    .get(protect, getFoodPostById)
    .put(protect, authorize('donor'), updateFoodPost)
    .delete(protect, authorize('donor'), deleteFoodPost);

module.exports = router;
