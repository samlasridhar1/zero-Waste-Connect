const express = require('express');
const router = express.Router();
const {
    createRequest,
    getMyRequests,
    updateRequestStatus,
    getPendingRequests,
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.post('/', protect, authorize('receiver'), createRequest);
router.get('/my', protect, getMyRequests);
router.get('/pending', protect, authorize('volunteer'), getPendingRequests);
router.put('/:id/status', protect, updateRequestStatus);

module.exports = router;
