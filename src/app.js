const express = require("express")
require('dotenv').config();
const connectDatabase = require("./config/database")
const app = express();
const cookieParser = require("cookie-parser")
//const jwt = require("jsonwebtoken")
const http = require("http")
const feedRouter = require("./routes/feed");
const aiCoachRouter = require("./routes/aiCoach");

const authRouter = require("./routes/auth")
const profileRouter = require("./routes/profile")
const requestRouter = require("./routes/request")
const userRouter = require("./routes/user")
const cors = require("cors");
const initializeSocket = require("./utils/socket");
const chatRouter = require("./routes/chat")
const passwordRouter = require("./routes/password");


app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}))
app.use(cookieParser())
app.use(express.json())
app.use("/api", authRouter)
app.use("/api", profileRouter)
app.use("/api", requestRouter)
app.use("/api", userRouter)
app.use("/api", chatRouter)
app.use("/api", feedRouter);
app.use("/api", aiCoachRouter);
app.use("/api", passwordRouter);

const server = http.createServer(app)
initializeSocket(server)


connectDatabase()
.then(() => {
    console.log("Database connected successfully")
    server.listen(process.env.PORT, () => {
        console.log("server is successfully listening on port 3000")
    })
})
.catch((err) => {
    console.log("Error connecting to database: ", err);
})