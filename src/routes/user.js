const express = require("express");
const userRouter = express.Router();
const { userAuth } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

const USER_SAFE_DATA = "firstName lastName age gender about skills photoUrl";

// Get all pending connection requests for logged in user
userRouter.get("/user/requests/received", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        const connectionRequests = await ConnectionRequest.find({
            toUserId: loggedInUser._id,
            status: "interested",
        }).populate("fromUserId", USER_SAFE_DATA);

        res.json({ message: "Connection requests received", data: connectionRequests });
    } catch (error) {
        res.status(400).send("ERROR : " + error.message);
    }
});

// Get all accepted connections
userRouter.get("/user/connections", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;

        const connectionRequests = await ConnectionRequest.find({
            $or: [
                { toUserId: loggedInUser._id, status: "accepted" },
                { fromUserId: loggedInUser._id, status: "accepted" },
            ],
        })
            .populate("fromUserId", USER_SAFE_DATA)
            .populate("toUserId", USER_SAFE_DATA);

        const data = connectionRequests.map((row) => {
            if (row.fromUserId._id.toString() === loggedInUser._id.toString()) {
                return row.toUserId;
            }
            return row.fromUserId;
        });

        res.json({ data });
    } catch (error) {
        res.status(400).send("ERROR : " + error.message);
    }
});

userRouter.get("/user/:userId", userAuth, async (req, res) => {
    try {
        const userId = req.params.userId;
        const user = await User.findById(userId).select(USER_SAFE_DATA);
        
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }
        
        res.json(user);
    } catch (error) {
        res.status(400).send("ERROR : " + error.message);
    }
});

// Get all ignored users (for REWIND feature)
userRouter.get("/user/requests/ignored", userAuth, async (req, res) => {
    try {
        const loggedInUser = req.user;
        const ignoredRequests = await ConnectionRequest.find({
            fromUserId: loggedInUser._id,
            status: "ignored",
        }).populate("toUserId", USER_SAFE_DATA);

        // Rewind shows people YOU ignored, so fromUserId is you
        const data = ignoredRequests.map((row) => ({
            _id: row._id,
            fromUserId: row.toUserId, // frontend expects fromUserId key
        }));

        res.json({ message: "Ignored requests fetched", data });
    } catch (error) {
        res.status(400).send("ERROR : " + error.message);
    }
});

module.exports = userRouter;