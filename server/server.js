import express from "express";
import cors from "cors";
import "dotenv/config";
import aiRouter from "./routes/aiRoutes.js";
import connectCloudinary from "./configs/cloudinary.js";
import userRouter from "./routes/userRoutes.js";

const requiredEnvVars = [
  'DATABASE_URL',
  'GEMINI_API_KEY',
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET'
];

const missingVars = requiredEnvVars.filter(v => !process.env[v]);
if (missingVars.length > 0) {
  console.error(`❌ Missing required environment variables: ${missingVars.join(', ')}`);
  console.error('Please check your .env file');
}

const app = express();

app.disable("x-powered-by");

// Initialize Cloudinary (non-blocking)
connectCloudinary().catch(err => {
  console.error("❌ Cloudinary initialization failed:", err.message);
});

app.use(cors({ 
  origin: true, 
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id']
}));

// Handle preflight OPTIONS requests
app.options('*', cors());

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

app.get("/", (req, res) => {
    res.send("Server is Live !!");
});

app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    env: {
      database: !!process.env.DATABASE_URL,
      gemini: !!process.env.GEMINI_API_KEY,
      cloudinary: !!process.env.CLOUDINARY_CLOUD_NAME,
      clipdrop: !!process.env.CLIPDROP_API_KEY
    }
  });
});

app.use("/api/ai", aiRouter);
app.use("/api/user", userRouter);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Endpoint not found" });
});

app.use((err, req, res, next) => {
  console.error("❌ Unhandled error:", err.message);
  console.error(err.stack);
  
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: "Request too large. Maximum size is 1MB." });
  }
  
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: "Invalid JSON in request body" });
  }

  res.status(500).json({ 
    success: false, 
    message: process.env.NODE_ENV === 'production' 
      ? "An internal server error occurred" 
      : err.message 
  });
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise);
  console.error('Reason:', reason);
});

const PORT = process.env.PORT || 3000;

const startServer = () => {
  const server = app.listen(PORT, () => {
    console.log("✅ Server is running on Port:", PORT);
    if (missingVars.length > 0) {
      console.warn("⚠️ Some features may not work due to missing environment variables");
    }
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`❌ Port ${PORT} is already in use. Please close the other server or use a different port.`);
    } else {
      console.error('❌ Server error:', err.message);
    }
    process.exit(1);
  });

  return server;
};

if (!process.env.VERCEL) {
  startServer();
}

export default app;
