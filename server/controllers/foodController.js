const FoodPost = require('../models/FoodPost');
const User = require('../models/User');
const mongoose = require('mongoose');
const { mockFoodPosts, mockUsers } = require('../mockData');

// Helper to calculate distance
const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const p = 0.017453292519943295;    // Math.PI / 180
    const c = Math.cos;
    const a = 0.5 - c((lat2 - lat1) * p) / 2 +
        c(lat1 * p) * c(lat2 * p) *
        (1 - c((lon2 - lon1) * p)) / 2;

    // 12742 is the diameter of earth in km
    return 12742 * Math.asin(Math.sqrt(a));
};

// @desc    Create new food post
// @route   POST /api/food
// @access  Private (Donor only)
const createFoodPost = async (req, res) => {
    try {
        const { title, quantity, address, foodType, cookedTime, expiryTime, location, notes, imageUrl } = req.body;

        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let foodPost;
        if (isDbConnected) {
            foodPost = await FoodPost.create({
                donorId: req.user.id,
                title,
                quantity,
                address,
                foodType,
                cookedTime,
                expiryTime,
                location,
                notes,
                imageUrl,
            });
        } else {
            foodPost = {
                _id: new mongoose.Types.ObjectId(),
                donorId: req.user.id,
                title,
                quantity,
                address,
                foodType,
                cookedTime,
                expiryTime,
                location,
                notes,
                imageUrl,
                status: 'available',
                createdAt: new Date(),
            };
            mockFoodPosts.push(foodPost);
            console.log('Using Mock Database for Creating Food Post');
        }

        res.status(201).json(foodPost);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all food posts
// @route   GET /api/food
// @access  Private
const getFoodPosts = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let query = { status: 'available' };

        // Check if food type filter is provided
        if (req.query.foodType) {
            query.foodType = req.query.foodType;
        }

        let foodPosts;
        if (isDbConnected) {
            foodPosts = await FoodPost.find(query).populate('donorId', 'name rating phone address');
        } else {
            foodPosts = mockFoodPosts.filter(post => post.status === 'available');
            if (req.query.foodType) {
                foodPosts = foodPosts.filter(post => post.foodType === req.query.foodType);
            }
            // Populate donorId from mockUsers
            foodPosts = foodPosts.map(post => {
                const donor = mockUsers.find(u => u._id.toString() === post.donorId.toString());
                return {
                    ...post,
                    donorId: donor ? {
                        _id: donor._id,
                        name: donor.name,
                        rating: donor.rating || 0,
                        phone: donor.phone,
                        address: donor.address
                    } : { name: 'Unknown', rating: 0 }
                };
            });
            console.log('Using Mock Database for Fetching Food Posts');
        }

        // Basic Matching: If user location is given, sort by distance
        const { lat, lng } = req.query;
        if (lat && lng) {
            foodPosts = foodPosts.map(post => {
                const postObj = isDbConnected ? (typeof post.toObject === 'function' ? post.toObject() : { ...post }) : { ...post };
                if (post.location && post.location.lat && post.location.lng) {
                    postObj.distance = calculateDistance(lat, lng, post.location.lat, post.location.lng);
                } else {
                    postObj.distance = 999; // Fallback distance
                }
                return postObj;
            }).sort((a, b) => a.distance - b.distance);
        } else {
            // Fallback sort by creation time
            foodPosts.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        }

        res.status(200).json(foodPosts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get single food post by ID
// @route   GET /api/food/:id
// @access  Private
const getFoodPostById = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let foodPost;
        if (isDbConnected) {
            foodPost = await FoodPost.findById(req.params.id).populate('donorId', 'name phone address rating location');
        } else {
            console.log('Using Mock Database for Fetching Single Food Post');
            foodPost = mockFoodPosts.find(fp => fp._id.toString() === req.params.id.toString());
            if (foodPost) {
                const donor = mockUsers.find(u => u._id.toString() === foodPost.donorId.toString());
                foodPost = {
                    ...foodPost,
                    donorId: donor ? {
                        _id: donor._id,
                        name: donor.name,
                        phone: donor.phone,
                        address: donor.address,
                        rating: donor.rating || 0,
                        location: donor.location
                    } : { name: 'Unknown', rating: 0 }
                };
            }
        }

        if (!foodPost) {
            return res.status(404).json({ message: 'Food post not found' });
        }

        res.status(200).json(foodPost);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update food post
// @route   PUT /api/food/:id
// @access  Private (Donor only)
const updateFoodPost = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let foodPost;
        if (isDbConnected) {
            foodPost = await FoodPost.findById(req.params.id);
        } else {
            foodPost = mockFoodPosts.find(fp => fp._id.toString() === req.params.id.toString());
        }

        if (!foodPost) {
            return res.status(404).json({ message: 'Food post not found' });
        }

        // Checking if donor owns the post
        if (foodPost.donorId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        let updatedPost;
        if (isDbConnected) {
            updatedPost = await FoodPost.findByIdAndUpdate(req.params.id, req.body, { new: true });
        } else {
            Object.assign(foodPost, req.body);
            updatedPost = foodPost;
            console.log('Using Mock Database for Updating Food Post');
        }

        res.status(200).json(updatedPost);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete food post
// @route   DELETE /api/food/:id
// @access  Private (Donor only)
const deleteFoodPost = async (req, res) => {
    try {
        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        let foodPost;
        if (isDbConnected) {
            foodPost = await FoodPost.findById(req.params.id);
        } else {
            foodPost = mockFoodPosts.find(fp => fp._id.toString() === req.params.id.toString());
        }

        if (!foodPost) {
            return res.status(404).json({ message: 'Food post not found' });
        }

        // Checking if donor owns the post
        if (foodPost.donorId.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        if (isDbConnected) {
            await foodPost.deleteOne();
        } else {
            const index = mockFoodPosts.findIndex(fp => fp._id.toString() === req.params.id.toString());
            if (index !== -1) mockFoodPosts.splice(index, 1);
            console.log('Using Mock Database for Deleting Food Post');
        }

        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get donor's own food posts
// @route   GET /api/food/my
// @access  Private (Donor only)
const getMyFoodPosts = async (req, res) => {
    try {
        const isDbConnected = mongoose.connection.readyState === 1;

        let foodPosts;
        if (isDbConnected) {
            foodPosts = await FoodPost.find({ donorId: req.user.id }).sort({ createdAt: -1 });
        } else {
            console.log('Using Mock Database for Fetching My Food Posts');
            foodPosts = mockFoodPosts.filter(fp => fp.donorId.toString() === req.user.id.toString());
            foodPosts.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        }

        res.status(200).json(foodPosts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createFoodPost,
    getFoodPosts,
    getFoodPostById,
    updateFoodPost,
    deleteFoodPost,
    getMyFoodPosts,
};
