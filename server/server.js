const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer'); // ADD THIS
const path = require('path'); // ADD THIS
const fs = require('fs'); // ADD THIS

const app = express();
app.use(cors());
app.use(express.json());

// Create uploads folder if it doesn't exist
const uploadsDir = 'uploads';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// Multer configuration for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/Profiles');
mongoose.connection.on('connected', () => console.log('MongoDB connected!'));
mongoose.connection.on('error', (err) => console.error('MongoDB connection error:', err));

const User = require('./model/Users');

// Registration API (REMOVED profilePhoto field)
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User exists' });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ message: 'Error registering user' });
  }
});

// Login API
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'User not found' });
    
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) return res.status(400).json({ message: 'Invalid password' });
    
    const token = jwt.sign({ id: user._id }, 'yourjwtsecretkey', { expiresIn: '1d' });
    res.json({
      token,
      user: {
        name: user.name,
        email: user.email,
        profilePhoto: user.profilePhoto, // Now shows uploaded image path
        createdAt: user.createdAt,
        id: user._id
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Error logging in' });
  }
});

// NEW: Upload profile photo API (protected route)
app.post('/api/upload-profile-photo', upload.single('profilePhoto'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    // Get user ID from JWT token (you'd need middleware for auth)
    const userId = req.body.userId; // Pass userId from frontend
    
    const imagePath = `/uploads/${req.file.filename}`;
    await User.updateOne({ _id: userId }, { profilePhoto: imagePath });
    
    res.json({ message: 'Profile photo uploaded successfully', imagePath });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ message: 'Error uploading photo' });
  }
});

// Serve static files
app.use('/uploads', express.static('uploads'));

// Logout API
app.post('/api/logout', (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
