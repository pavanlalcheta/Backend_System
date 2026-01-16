const express = require('express');
const dotenv = require('dotenv');
dotenv.config();
const cors = require('cors');
const connectDb = require('./config/db');

const app = express();

// Connect to Db
connectDb();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth',require('./routes/authRoutes'));

// starting the server

app.listen(process.env.PORT,()=>{
    console.log("Server is running on port:",process.env.PORT);
})