const fs = require('fs');
const path = require('path');

const DB_DIR = path.join(__dirname, '../db');
const USERS_FILE = path.join(DB_DIR, 'users.json');
const CONVERSATIONS_FILE = path.join(DB_DIR, 'conversations.json');

// Ensure the db directory and files exist on startup
function ensureDbExists() {
    if (!fs.existsSync(DB_DIR)) {
        fs.mkdirSync(DB_DIR, { recursive: true });
    }
    if (!fs.existsSync(USERS_FILE)) {
        fs.writeFileSync(USERS_FILE, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(CONVERSATIONS_FILE)) {
        fs.writeFileSync(CONVERSATIONS_FILE, JSON.stringify([], null, 2));
    }
}

// --- Generic Helpers ---
function readFile(filePath) {
    try {
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch {
        return [];
    }
}

function writeFile(filePath, data) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// --- User Operations ---
const Users = {
    findAll() {
        return readFile(USERS_FILE);
    },

    findOne(predicate) {
        return readFile(USERS_FILE).find(predicate) || null;
    },

    findById(id) {
        return readFile(USERS_FILE).find(u => u._id === id) || null;
    },

    create(userData) {
        const users = readFile(USERS_FILE);
        const newUser = {
            _id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            ...userData,
            createdAt: new Date().toISOString(),
        };
        users.push(newUser);
        writeFile(USERS_FILE, users);
        return newUser;
    },
};

// --- Conversation Operations ---
const Conversations = {
    findByUserId(userId) {
        const convs = readFile(CONVERSATIONS_FILE);
        return convs.find(c => c.userId === userId) || null;
    },

    create(userId) {
        const convs = readFile(CONVERSATIONS_FILE);
        const newConv = {
            _id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            userId,
            messages: [],
            lastUpdated: new Date().toISOString(),
        };
        convs.push(newConv);
        writeFile(CONVERSATIONS_FILE, convs);
        return newConv;
    },

    upsertMessages(userId, messages) {
        const convs = readFile(CONVERSATIONS_FILE);
        const idx = convs.findIndex(c => c.userId === userId);
        if (idx !== -1) {
            convs[idx].messages = messages;
            convs[idx].lastUpdated = new Date().toISOString();
        } else {
            convs.push({
                _id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                userId,
                messages,
                lastUpdated: new Date().toISOString(),
            });
        }
        writeFile(CONVERSATIONS_FILE, convs);
        const updated = convs.find(c => c.userId === userId);
        return updated;
    },

    clearMessages(userId) {
        const convs = readFile(CONVERSATIONS_FILE);
        const idx = convs.findIndex(c => c.userId === userId);
        if (idx !== -1) {
            convs[idx].messages = [];
            convs[idx].lastUpdated = new Date().toISOString();
            writeFile(CONVERSATIONS_FILE, convs);
        } else {
            convs.push({
                _id: `conv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                userId,
                messages: [],
                lastUpdated: new Date().toISOString(),
            });
            writeFile(CONVERSATIONS_FILE, convs);
        }
    },
};

ensureDbExists();

module.exports = { Users, Conversations };
