const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database setup
const dbPath = path.join(__dirname, 'notes.db');
const db = new sqlite3.Database(dbPath);

// Initialize database
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    isPinned INTEGER DEFAULT 0,
    color TEXT DEFAULT '#FFFFFF',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
});

// Routes

// GET all notes
app.get('/api/notes', (req, res) => {
  const { search } = req.query;
  let query = 'SELECT * FROM notes ORDER BY isPinned DESC, updatedAt DESC';
  let params = [];

  if (search) {
    query = 'SELECT * FROM notes WHERE title LIKE ? OR content LIKE ? ORDER BY isPinned DESC, updatedAt DESC';
    params = [`%${search}%`, `%${search}%`];
  }

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({
      success: true,
      data: rows.map(row => ({
        ...row,
        isPinned: Boolean(row.isPinned)
      }))
    });
  });
});

// GET single note by ID
app.get('/api/notes/:id', (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM notes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Note not found' });
    }
    res.json({
      success: true,
      data: {
        ...row,
        isPinned: Boolean(row.isPinned)
      }
    });
  });
});

// POST create new note
app.post('/api/notes', (req, res) => {
  const { title, content, color = '#FFFFFF' } = req.body;

  // Validation
  if (!title || !content) {
    return res.status(400).json({ 
      error: 'Title and content are required',
      success: false 
    });
  }

  if (title.trim() === '' || content.trim() === '') {
    return res.status(400).json({ 
      error: 'Title and content cannot be empty',
      success: false 
    });
  }

  const id = uuidv4();
  const now = new Date().toISOString();

  db.run(
    'INSERT INTO notes (id, title, content, color, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?)',
    [id, title.trim(), content.trim(), color, now, now],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      // Fetch the created note
      db.get('SELECT * FROM notes WHERE id = ?', [id], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          success: true,
          data: {
            ...row,
            isPinned: Boolean(row.isPinned)
          }
        });
      });
    }
  );
});

// PUT update note
app.put('/api/notes/:id', (req, res) => {
  const { id } = req.params;
  const { title, content, isPinned, color } = req.body;

  // Validation
  if (!title || !content) {
    return res.status(400).json({ 
      error: 'Title and content are required',
      success: false 
    });
  }

  if (title.trim() === '' || content.trim() === '') {
    return res.status(400).json({ 
      error: 'Title and content cannot be empty',
      success: false 
    });
  }

  const now = new Date().toISOString();
  const pinnedValue = isPinned ? 1 : 0;

  db.run(
    'UPDATE notes SET title = ?, content = ?, isPinned = ?, color = ?, updatedAt = ? WHERE id = ?',
    [title.trim(), content.trim(), pinnedValue, color || '#FFFFFF', now, id],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Note not found' });
      }

      // Fetch the updated note
      db.get('SELECT * FROM notes WHERE id = ?', [id], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({
          success: true,
          data: {
            ...row,
            isPinned: Boolean(row.isPinned)
          }
        });
      });
    }
  );
});

// PATCH toggle pin status
app.patch('/api/notes/:id/pin', (req, res) => {
  const { id } = req.params;
  const now = new Date().toISOString();

  // First get current pin status
  db.get('SELECT isPinned FROM notes WHERE id = ?', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Note not found' });
    }

    const newPinStatus = row.isPinned ? 0 : 1;

    db.run(
      'UPDATE notes SET isPinned = ?, updatedAt = ? WHERE id = ?',
      [newPinStatus, now, id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        // Fetch the updated note
        db.get('SELECT * FROM notes WHERE id = ?', [id], (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({
            success: true,
            data: {
              ...row,
              isPinned: Boolean(row.isPinned)
            }
          });
        });
      }
    );
  });
});

// DELETE note
app.delete('/api/notes/:id', (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM notes WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Note not found' });
    }

    res.json({
      success: true,
      message: 'Note deleted successfully'
    });
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Notes API is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    error: 'Something went wrong!'
  });
});

// Handle 404
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Notes API server is running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down server...');
  db.close((err) => {
    if (err) {
      console.error(err.message);
    }
    console.log('Database connection closed.');
    process.exit(0);
  });
});

module.exports = app;