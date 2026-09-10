import app from './app.js';
import connectDB from './config/db.js';

const PORT = process.env.PORT || 5000;

// Connect to MongoDB and start HTTP listener
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[Taskora] Server is running on port ${PORT}`);
      console.log(`[Taskora] Health check available at: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error(`[Taskora] Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();

export default app;
