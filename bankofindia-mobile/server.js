// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const verifyRoutes = require("./routes/verify");


// inside server.js
const enrollRoutes = require("./routes/enroll");
const sessionEventsRoute = require('./routes/sessionEvents');
const getEventsRoute = require('./routes/test-verify-data');


const app = express();
app.use(cors());
app.use(express.json({limit: '50mb'}));
app.use("/enroll", enrollRoutes);
app.use("/verify", verifyRoutes);
app.use('/session-events', sessionEventsRoute);
app.use('/test-verify-data', getEventsRoute);
// connect to MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected"))
.catch(err => console.error("Mongo error:", err));

// basic test route
app.get("/", (req, res) => {
  res.json({ message: "Hello Hackathon 👋 Backend is running!" });
});


const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () =>
  console.log(`🚀 Server running on port ${PORT}`)
);

