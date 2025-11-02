require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const cookieParser = require('cookie-parser');
const cors = require('cors');

const app = express();
connectDB();

app.use(express.json());
app.use(cookieParser());
app.use(cors({ origin: '*', credentials: true }));
app.use('/uploads', express.static('uploads'));


app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, ()=>console.log(`Server running on ${PORT}`));
