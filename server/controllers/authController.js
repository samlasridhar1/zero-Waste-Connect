const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { mockUsers } = require('../mockData');

// Generate JWT
const generateToken = (id, role) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET || 'supersecretjwtkey_change_in_production', {
        expiresIn: '30d',
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        let { name, email, password, role, phone, address, location } = req.body;
        email = email.trim().toLowerCase();

        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        // Check if user exists
        let userExists;
        if (isDbConnected) {
            userExists = await User.findOne({ email });
        } else {
            userExists = mockUsers.find(u => u.email === email);
            console.log('Using Mock Database for Registration');
        }

        if (userExists) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Create user
        let user;
        if (isDbConnected) {
            user = await User.create({
                name,
                email,
                passwordHash: hashedPassword,
                role,
                phone,
                address,
                location,
            });
        } else {
            user = {
                _id: new mongoose.Types.ObjectId(),
                name,
                email,
                passwordHash: hashedPassword,
                role,
                phone,
                address,
                location,
            };
            mockUsers.push(user);
        }

        if (user) {
            res.status(201).json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role.toLowerCase(), // Ensure lowercase everywhere
                token: generateToken(user._id, user.role),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Authenticate a user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        let { email, password } = req.body;
        email = email.trim().toLowerCase();

        // Check if DB is connected
        const isDbConnected = mongoose.connection.readyState === 1;

        // Check for user email
        let user;
        if (isDbConnected) {
            user = await User.findOne({ email });
        } else {
            user = mockUsers.find(u => u.email === email);
            console.log('Using Mock Database for Login');
        }

        if (user && (await bcrypt.compare(password, user.passwordHash))) {
            res.json({
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role.toLowerCase(), // Ensure lowercase everywhere
                token: generateToken(user._id, user.role),
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user data
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-passwordHash');
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getMe,
};
