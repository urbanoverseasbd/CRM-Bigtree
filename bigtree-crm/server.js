const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

// Initialize SQLite Database
let db;
try {
  db = new Database('./bigtree_crm.db');
  console.log('Connected to SQLite database.');
  initializeDatabase();
} catch (err) {
  console.error('Error opening database:', err.message);
  process.exit(1);
}

// Initialize database tables
function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      phone TEXT,
      company TEXT,
      status TEXT DEFAULT 'lead',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  console.log('Customers table ready.');

  db.exec(`
    CREATE TABLE IF NOT EXISTS interactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER NOT NULL,
      type TEXT NOT NULL,
      description TEXT,
      date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    )
  `);
  console.log('Interactions table ready.');
}

// Get all customers
app.get('/api/customers', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM customers ORDER BY created_at DESC').all();
    res.json({ customers: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get single customer
app.get('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  try {
    const row = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
    if (!row) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ customer: row });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create customer
app.post('/api/customers', (req, res) => {
  const { name, email, phone, company, status, notes } = req.body;
  
  try {
    const stmt = db.prepare(`
      INSERT INTO customers (name, email, phone, company, status, notes) 
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    const info = stmt.run(name, email, phone, company, status || 'lead', notes);
    
    res.json({
      message: 'Customer created successfully',
      customer: {
        id: info.lastInsertRowid,
        name,
        email,
        phone,
        company,
        status: status || 'lead',
        notes
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update customer
app.put('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  const { name, email, phone, company, status, notes } = req.body;
  
  try {
    const stmt = db.prepare(`
      UPDATE customers 
      SET name = ?, email = ?, phone = ?, company = ?, status = ?, notes = ?, updated_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `);
    const info = stmt.run(name, email, phone, company, status, notes, id);
    res.json({ message: 'Customer updated successfully', changes: info.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete customer
app.delete('/api/customers/:id', (req, res) => {
  const { id } = req.params;
  try {
    const stmt = db.prepare('DELETE FROM customers WHERE id = ?');
    const info = stmt.run(id);
    res.json({ message: 'Customer deleted successfully', changes: info.changes });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get interactions for a customer
app.get('/api/customers/:id/interactions', (req, res) => {
  const { id } = req.params;
  try {
    const rows = db.prepare('SELECT * FROM interactions WHERE customer_id = ? ORDER BY date DESC').all(id);
    res.json({ interactions: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add interaction
app.post('/api/customers/:id/interactions', (req, res) => {
  const { id } = req.params;
  const { type, description } = req.body;
  
  try {
    const stmt = db.prepare(`
      INSERT INTO interactions (customer_id, type, description) 
      VALUES (?, ?, ?)
    `);
    const info = stmt.run(id, type, description);
    
    res.json({
      message: 'Interaction added successfully',
      interaction: {
        id: info.lastInsertRowid,
        customer_id: id,
        type,
        description
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Search customers
app.get('/api/search', (req, res) => {
  const { q } = req.query;
  if (!q) {
    res.status(400).json({ error: 'Search query required' });
    return;
  }
  
  const searchQuery = `%${q}%`;
  try {
    const stmt = db.prepare(`
      SELECT * FROM customers 
      WHERE name LIKE ? OR email LIKE ? OR company LIKE ?
    `);
    const rows = stmt.all(searchQuery, searchQuery, searchQuery);
    res.json({ customers: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`BigTree Media CRM server running at http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close();
  console.log('Database connection closed.');
  process.exit(0);
});
