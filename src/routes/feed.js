const express = require("express");
const { userAuth } = require("../middlewares/auth");
const ConnectionRequest = require("../models/connectionRequest");
const User = require("../models/user");

const feedRouter = express.Router();

const USER_SAFE_DATA = "firstName lastName photoUrl age gender about skills experienceLevel location";

feedRouter.get("/feed", userAuth, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const page = parseInt(req.query.page) || 1;
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const skip = (page - 1) * limit;

    const skillsParam = req.query.skills;
    const skillsFilter = skillsParam
      ? skillsParam.split(",").map((s) => s.trim()).filter(Boolean)
      : [];

    const connectionRequests = await ConnectionRequest.find({
      $or: [
        { fromUserId: loggedInUser._id },
        { toUserId: loggedInUser._id },
      ],
    }).select("fromUserId toUserId");

    const hideUsersFromFeed = new Set();
    connectionRequests.forEach((req) => {
      hideUsersFromFeed.add(req.fromUserId.toString());
      hideUsersFromFeed.add(req.toUserId.toString());
    });

    const query = {
      _id: { $nin: [...hideUsersFromFeed, loggedInUser._id] },
      isBlocked: { $ne: true },  // ✅ fixed: matches false AND undefined
    };

    if (skillsFilter.length > 0) {
      query.skills = { $in: skillsFilter };
    }

    console.log("Skills Filter:", skillsFilter);
    console.log("Query:", JSON.stringify(query));

    const users = await User.find(query)
      .select(USER_SAFE_DATA)
      .skip(skip)
      .limit(limit);

    res.json(users);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = feedRouter;