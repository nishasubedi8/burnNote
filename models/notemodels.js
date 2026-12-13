import mongoose from "mongoose";
const noteSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
    title: {
        type: String,
        required: true,
        trim: true,
    },
    content: {
        type: String,
        required: true,
    },
    burnAfterRead: {
        type: Boolean,
        default: true,
    },
    viewed: {
        type: Boolean,
        default: false,
    },
    viewedAt: {
        type: Date,
        default: null,
    },
    expiresAt: {
        type: Date,
        default: null,
    }
}, { timestamps: true });
noteSchema.pre('save', function (next) {
    if (this.burnAfterRead && !this.expiresAt) {
        this.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // Set expiration to 24 hours from now
    }
    next();
});

module.exports = mongoose.model('Note', noteSchema);