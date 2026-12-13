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
    burnAfterRead: {
        type: Boolean,
        default: true,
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
        this.expiresAt = new Date(Date.now() + DAY_MS); // Set expiration to 24 hours from now
    }
    next();
});
noteSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // TTL index for automatic deletion

module.exports = mongoose.model('Note', noteSchema);