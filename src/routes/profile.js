const express = require("express")
const { userAuth } = require("../middlewares/auth")
const { validateEditProfileData } = require("../utils/validation")
const profileRouter = express.Router();

profileRouter.get("/profile/view", userAuth, async (req, res) => {
    try {
        const user = req.user;
        res.send(user);
    } catch (err) {
        res.status(400).send("ERROR : " + err.message);
    }
});

profileRouter.patch("/profile/edit", userAuth, async (req, res) => {
    try {
        if (!validateEditProfileData(req)) {
            throw new Error("Invalid edit request");
        }
        const loggedInUser = req.user;

        Object.keys(req.body).forEach(key => (loggedInUser[key] = req.body[key]));

        const { about, photoUrl, skills } = loggedInUser;
        const isDefaultPhoto = photoUrl === "https://geographyandyou.com/images/user-profile.png";
        const isDefaultAbout = about === "Hey there! I'm using DevSync.";
        loggedInUser.isProfileComplete = !isDefaultPhoto && !isDefaultAbout && skills?.length > 0;

        await loggedInUser.save();

        res.json({ message: "Profile updated successfully", data: loggedInUser });
    } catch (err) {
        res.status(400).send("ERROR : " + err.message);
    }
});

module.exports = profileRouter;