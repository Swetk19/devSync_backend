const mongoose = require('mongoose');
const validator = require('validator');
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const userSchema = new mongoose.Schema({

    /* ---------- Basic Info ---------- */
    firstName: {
        type: String,
        required: true,
        minlength: 4,
        maxlength: 30,
    },
    lastName: {
        type: String,
    },
    emailId: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        validate(value) {
            if (!validator.isEmail(value)) {
                throw new Error("Invalid email address: " + value)
            }
        }
    },
    password: {
        type: String,
        required: true,
        validate(value) {
            if (!validator.isStrongPassword(value)) {
                throw new Error("Enter a strong password: " + value)
            }
        }
    },
    age: {
        type: Number,
        min: 18,
    },
    gender: {
        type: String,
        enum: {
            values: ["male", "female", "other"],
            message: `{VALUE} is not a valid gender type`,
        }
    },
    photoUrl: {
        type: String,
        default: "https://geographyandyou.com/images/user-profile.png"
    },
    about: {
        type: String,
        default: "Hey there! I'm using DevSync.",
    },

    /* ---------- Profile ---------- */
    bio: {
        type: String,
        maxlength: 3000
    },
    experienceLevel: {
        type: String,
        enum: ["fresher", "junior", "mid", "senior"],
        default: "fresher"
    },
    location: {
        state: { type: String },
        country: { type: String, default: "India" }
    },

    /* ---------- Skills ---------- */
    skills: {
        type: [String],
        validate: {
            validator: (value) => value.length <= 25,
            message: "Maximum 25 skills allowed"
        }
    },

    /* ---------- Social Links ---------- */
    githubUrl: {
        type: String,
        trim: true,
        validate: {
            validator: (value) => !value || validator.isURL(value),
            message: "Invalid GitHub URL"
        }
    },
    linkedinUrl: {
        type: String,
        trim: true,
        validate: {
            validator: (value) => !value || validator.isURL(value),
            message: "Invalid LinkedIn URL"
        }
    },
    twitterUrl: {
        type: String,
        trim: true,
        validate: {
            validator: (value) => !value || validator.isURL(value),
            message: "Invalid Twitter URL"
        }
    },

    /* ---------- App Control ---------- */
    profileCompletion: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    isProfileComplete: {
        type: Boolean,
        default: false
    },
    isBlocked: {
        type: Boolean,
        default: false
    },

    /* ---------- Password Reset ---------- */
    resetPasswordToken: {
        type: String,
    },
    resetPasswordExpiry: {
        type: Date,
    },

},
    { timestamps: true }
);

/* ---------- Methods ---------- */
userSchema.methods.getJWT = async function () {
    const user = this;
    const token = await jwt.sign({ _id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    return token;
};

userSchema.methods.validatePassword = async function (passwordInputByUser) {
    const user = this;
    const passwordHash = user.password;
    const isPasswordValid = await bcrypt.compare(passwordInputByUser, passwordHash);
    return isPasswordValid;
};

module.exports = mongoose.model("User", userSchema);