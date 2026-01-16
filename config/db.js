const mongoose = require('mongoose');

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connnected to MongoDb");
    }
    catch(err){
        console.error("Something went wrong while connecting to Mongodb",err);
        process.exit(1);
    }
};

module.exports = connectDb;