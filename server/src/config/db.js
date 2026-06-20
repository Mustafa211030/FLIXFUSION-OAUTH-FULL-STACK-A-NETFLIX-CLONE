import mongoose from 'mongoose';

// FlixFusion: Centralized DB connection. Netflix-scale apps never scatter
// mongoose.connect() calls across the codebase — one function, one place
// to add connection event handlers, retry logic, or connection pooling config.
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`FlixFusion: MongoDB connected -> ${conn.connection.host}`);
  } catch (error) {
    // FlixFusion: Fail fast. If the DB can't connect, the server has no
    // reason to stay alive accepting requests it can't actually serve.
    console.error(`FlixFusion: MongoDB connection error -> ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
