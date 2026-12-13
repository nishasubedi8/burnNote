const express = require('express');
//const pasth=require('path');
const mongoose=require('mongoose');
const bcrypt=require('bcrypt');


const app=express();
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
    },
    password: {
        type: String,
        required: true,
        minlength: 6
    }
}, {timestamps: true});
async function hashPassword(next) {
    if (this.isModified('password')) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
    }
    next();
}
userSchema.pre('save', hashPassword);
module.exports = mongoose.model('User', userSchema);