const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const postsFilePath = path.join(__dirname, 'data', 'posts.json');

// Helper function to read posts
function readPosts() {
    try {
        const data = fs.readFileSync(postsFilePath, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
}

// Helper function to write posts
function writePosts(posts) {
    fs.writeFileSync(postsFilePath, JSON.stringify(posts, null, 2));
}

// POST /api/posts - Create a new post
app.post('/api/posts', (req, res) => {
    const { content, author, tags } = req.body;

    // Validations
    if (!content || content.length < 1 || content.length > 280) {
        return res.status(400).json({ error: 'Content must be between 1 and 280 characters.' });
    }
    if (!author) {
        return res.status(400).json({ error: 'Author is required.' });
    }
    if (tags && (!Array.isArray(tags) || tags.length > 5)) {
        return res.status(400).json({ error: 'Tags must be an array with up to 5 strings.' });
    }

    const newPost = {
        postId: Date.now().toString(),
        content,
        author,
        tags: tags || [],
        createdAt: new Date().toISOString(),
        likes: 0,
        status: "published"
    };

    const posts = readPosts();
    posts.unshift(newPost); // Add new post at the top
    writePosts(posts);

    res.status(201).json(newPost);
});

// GET /api/posts - Fetch all posts
app.get('/api/posts', (req, res) => {
    try {
        const posts = readPosts();
        const sortedPosts = posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        res.json(sortedPosts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to read posts.' });
    }
});

// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
