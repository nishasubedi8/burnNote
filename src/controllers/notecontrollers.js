const mongoose = require('mongoose');
const Note = require('../models/Note');

// POST /api/notes   (logged in)
exports.createNote = async (req, res, next) => {
    try {
        const { title, content, burnAfterRead = true, expiresInHours } = req.body;
        if (!title || !content) {
            return res.status(400).json({ message: 'title and content are required' });
        }

        const data = { owner: req.userId, title, content, burnAfterRead };
        if (expiresInHours) {
            data.expiresAt = new Date(Date.now() + Number(expiresInHours) * 60 * 60 * 1000);
        }

        const note = await Note.create(data);
        res.status(201).json({
            id: note._id,
            title: note.title,
            burnAfterRead: note.burnAfterRead,
            expiresAt: note.expiresAt,
            shareLink: `/api/notes/read/${note._id}`,
        });
    } catch (err) {
        next(err);
    }
};

// GET /api/notes   (logged in) - list my notes WITHOUT content
exports.getMyNotes = async (req, res, next) => {
    try {
        const notes = await Note.find({ owner: req.userId })
            .select('-content')
            .sort({ createdAt: -1 });
        res.json(notes);
    } catch (err) {
        next(err);
    }
};

// GET /api/notes/read/:id   (public, anyone with the link)
exports.readNote = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(404).json({ message: 'Note not found or already burned' });
        }

        const notExpired = { $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] };

        // burn-after-read: fetch and delete in one atomic step
        let note = await Note.findOneAndDelete({ _id: id, burnAfterRead: true, ...notExpired });

        // normal note: keep it, just record the view
        if (!note) {
            note = await Note.findOneAndUpdate(
                { _id: id, burnAfterRead: false, ...notExpired },
                { viewedAt: new Date() },
                { new: true }
            );
        }

        if (!note) {
            return res.status(404).json({ message: 'Note not found or already burned' });
        }

        res.json({
            title: note.title,
            content: note.content,
            burned: note.burnAfterRead,
            createdAt: note.createdAt,
        });
    } catch (err) {
        next(err);
    }
};

// DELETE /api/notes/:id   (logged in, owner only)
exports.deleteNote = async (req, res, next) => {
    try {
        const note = await Note.findOneAndDelete({ _id: req.params.id, owner: req.userId });
        if (!note) return res.status(404).json({ message: 'Note not found' });
        res.json({ message: 'Note deleted' });
    } catch (err) {
        next(err);
    }
};