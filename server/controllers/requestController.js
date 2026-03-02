const Request = require('../models/Request');
const FoodPost = require('../models/FoodPost');
const Notification = require('../models/Notification');
const mongoose = require('mongoose');
const { mockRequests, mockFoodPosts, mockNotifications, mockUsers } = require('../mockData');

// @desc    Create new pickup request
// @route   POST /api/requests
// @access  Private (Receiver only)
const createRequest = async (req, res) => {
    try {
        const { foodPostId, pickupTime } = req.body;

        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let foodPost;
        if (isDbConnected) {
            foodPost = await FoodPost.findById(foodPostId);
        } else {
            foodPost = mockFoodPosts.find(fp => fp._id.toString() === foodPostId.toString());
        }

        if (!foodPost || foodPost.status !== 'available') {
            return res.status(400).json({ message: 'Food post not available' });
        }

        // Check if receiver already requested this
        let existingRequest;
        if (isDbConnected) {
            existingRequest = await Request.findOne({ foodPostId, receiverId: req.user.id });
        } else {
            existingRequest = mockRequests.find(r => r.foodPostId.toString() === foodPostId.toString() && r.receiverId.toString() === req.user.id.toString());
        }

        if (existingRequest) {
            return res.status(400).json({ message: 'You have already requested this food' });
        }

        let request;
        if (isDbConnected) {
            request = await Request.create({
                foodPostId,
                receiverId: req.user.id,
                pickupTime
            });

            // Notify Donor
            await Notification.create({
                userId: foodPost.donorId,
                message: `You have a new request for ${foodPost.title}`,
                type: 'system'
            });
        } else {
            request = {
                _id: new mongoose.Types.ObjectId(),
                foodPostId,
                receiverId: req.user.id,
                pickupTime,
                status: 'pending',
                createdAt: new Date()
            };
            mockRequests.push(request);

            // Mock Notification
            mockNotifications.push({
                _id: new mongoose.Types.ObjectId(),
                userId: foodPost.donorId,
                message: `You have a new request for ${foodPost.title}`,
                type: 'system',
                createdAt: new Date(),
                read: false
            });
            console.log('Using Mock Database for Creating Pickup Request');
        }

        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get users requests
// @route   GET /api/requests/my
// @access  Private
const getMyRequests = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let requests;
        if (isDbConnected) {
            if (req.user.role === 'receiver') {
                requests = await Request.find({ receiverId: req.user.id }).populate({
                    path: 'foodPostId',
                    populate: { path: 'donorId', select: 'name phone address rating' }
                });
            } else if (req.user.role === 'donor') {
                // Find food posts by donor
                const foodPosts = await FoodPost.find({ donorId: req.user.id }).select('_id');
                const foodPostIds = foodPosts.map(fp => fp._id);

                requests = await Request.find({ foodPostId: { $in: foodPostIds } }).populate('foodPostId').populate('receiverId', 'name phone').populate('volunteerId', 'name phone');
            } else if (req.user.role === 'volunteer') {
                requests = await Request.find({ volunteerId: req.user.id }).populate('foodPostId');
            }
        } else {
            console.log('Using Mock Database for Fetching My Requests');
            if (req.user.role === 'receiver') {
                requests = mockRequests.filter(r => r.receiverId.toString() === req.user.id.toString());
                // Populate foodPostId
                requests = requests.map(r => ({
                    ...r,
                    foodPostId: mockFoodPosts.find(fp => fp._id.toString() === r.foodPostId.toString())
                }));
            } else if (req.user.role === 'donor') {
                const myFoodPostIds = mockFoodPosts.filter(fp => fp.donorId.toString() === req.user.id.toString()).map(fp => fp._id.toString());
                requests = mockRequests.filter(r => myFoodPostIds.includes(r.foodPostId.toString()));
                // Populate
                requests = requests.map(r => {
                    const foodPost = mockFoodPosts.find(fp => fp._id.toString() === r.foodPostId.toString());
                    const receiver = mockUsers.find(u => u._id.toString() === r.receiverId.toString());
                    const volunteer = r.volunteerId ? mockUsers.find(u => u._id.toString() === r.volunteerId.toString()) : null;
                    return {
                        ...r,
                        foodPostId: foodPost,
                        receiverId: receiver ? { _id: receiver._id, name: receiver.name, phone: receiver.phone } : null,
                        volunteerId: volunteer ? { _id: volunteer._id, name: volunteer.name, phone: volunteer.phone } : null
                    };
                });
            } else if (req.user.role === 'volunteer') {
                requests = mockRequests.filter(r => r.volunteerId && r.volunteerId.toString() === req.user.id.toString());
                // Populate foodPostId
                requests = requests.map(r => ({
                    ...r,
                    foodPostId: mockFoodPosts.find(fp => fp._id.toString() === r.foodPostId.toString())
                }));
            }
        }

        res.status(200).json(requests || []);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update request status
// @route   PUT /api/requests/:id/status
// @access  Private 
const updateRequestStatus = async (req, res) => {
    try {
        const { status, volunteerId } = req.body;
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let request;
        if (isDbConnected) {
            request = await Request.findById(req.params.id);
        } else {
            request = mockRequests.find(r => r._id.toString() === req.params.id.toString());
        }

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        if (status) request.status = status;
        if (volunteerId) request.volunteerId = volunteerId;

        let updateReq;
        if (isDbConnected) {
            updateReq = await request.save();

            // If approved, update Food Post status to matched
            if (status === 'approved') {
                await FoodPost.findByIdAndUpdate(request.foodPostId, { status: 'matched' });

                // Notify Receiver
                await Notification.create({
                    userId: request.receiverId,
                    message: `Your request has been approved!`,
                    type: 'match_found'
                });

            } else if (status === 'picked') {
                await FoodPost.findByIdAndUpdate(request.foodPostId, { status: 'picked' });
            } else if (status === 'delivered') {
                await FoodPost.findByIdAndUpdate(request.foodPostId, { status: 'delivered' });
            }
        } else {
            updateReq = { ...request };
            // Update Food Post in mock
            const foodPost = mockFoodPosts.find(fp => fp._id.toString() === request.foodPostId.toString());
            if (foodPost) {
                if (status === 'approved') {
                    foodPost.status = 'matched';
                    mockNotifications.push({
                        _id: new mongoose.Types.ObjectId(),
                        userId: request.receiverId,
                        message: `Your request has been approved!`,
                        type: 'match_found',
                        createdAt: new Date(),
                        read: false
                    });
                } else if (status === 'picked') {
                    foodPost.status = 'picked';
                } else if (status === 'delivered') {
                    foodPost.status = 'delivered';
                }
            }
            console.log('Using Mock Database for Updating Request Status');
        }

        res.status(200).json(updateReq);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all pending requests for volunteer
// @route   GET /api/requests/pending
// @access  Private (Volunteer only)
const getPendingRequests = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let requests;
        if (isDbConnected) {
            requests = await Request.find({ status: 'approved', volunteerId: { $exists: false } }).populate({
                path: 'foodPostId',
                populate: { path: 'donorId', select: 'name location' } // Nested populate for map
            }).populate('receiverId', 'name location');
        } else {
            console.log('Using Mock Database for Fetching Pending Requests (Volunteer)');
            requests = mockRequests.filter(r => r.status === 'approved' && !r.volunteerId);
            // Populate
            requests = requests.map(r => {
                const foodPost = mockFoodPosts.find(fp => fp._id.toString() === r.foodPostId.toString());
                const receiver = mockUsers.find(u => u._id.toString() === r.receiverId.toString());

                // Nested donor info for food post
                let foodPostWithDonor = null;
                if (foodPost) {
                    const donor = mockUsers.find(u => u._id.toString() === foodPost.donorId.toString());
                    foodPostWithDonor = {
                        ...foodPost,
                        donorId: donor ? { _id: donor._id, name: donor.name, location: donor.location } : null
                    };
                }

                return {
                    ...r,
                    foodPostId: foodPostWithDonor,
                    receiverId: receiver ? { _id: receiver._id, name: receiver.name, location: receiver.location } : null
                };
            });
        }

        res.status(200).json(requests);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}


module.exports = {
    createRequest,
    getMyRequests,
    updateRequestStatus,
    getPendingRequests
};
