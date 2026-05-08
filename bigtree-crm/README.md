# BigTree Media CRM

A modern Customer Relationship Management (CRM) system built for BigTree Media.

## Features

- **Customer Management**: Create, view, update, and delete customer records
- **Interaction Tracking**: Log calls, emails, meetings, and notes for each customer
- **Search Functionality**: Quickly find customers by name, email, or company
- **Status Tracking**: Organize customers as Leads, Prospects, or Customers
- **Dashboard Statistics**: Real-time overview of your customer pipeline
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack

- **Backend**: Node.js with Express
- **Database**: SQLite (lightweight, file-based database)
- **Frontend**: Vanilla HTML, CSS, and JavaScript
- **API**: RESTful API architecture

## Installation

1. Navigate to the project directory:
```bash
cd bigtree-crm
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

4. Open your browser and navigate to:
```
http://localhost:3000
```

## API Endpoints

### Customers
- `GET /api/customers` - Get all customers
- `GET /api/customers/:id` - Get a specific customer
- `POST /api/customers` - Create a new customer
- `PUT /api/customers/:id` - Update a customer
- `DELETE /api/customers/:id` - Delete a customer

### Interactions
- `GET /api/customers/:id/interactions` - Get all interactions for a customer
- `POST /api/customers/:id/interactions` - Add an interaction to a customer

### Search
- `GET /api/search?q=query` - Search customers by name, email, or company

## Database

The CRM uses SQLite and creates a database file (`bigtree_crm.db`) automatically on first run. The database includes two tables:

1. **customers**: Stores customer information (name, email, phone, company, status, notes)
2. **interactions**: Tracks all customer interactions (type, description, date)

## Usage

1. **Add a Customer**: Click the "+ New Customer" button in the header
2. **View Details**: Click on any customer in the list to see their details
3. **Edit Customer**: Modify fields in the details panel and click "Update Customer"
4. **Add Interactions**: In the customer details, click "+ Add" in the Interactions section
5. **Search**: Use the search bar to find customers quickly
6. **Delete**: Click the "Delete" button in the customer details panel to remove a customer

## Project Structure

```
bigtree-crm/
├── server.js          # Backend server and API
├── public/
│   └── index.html     # Frontend user interface
├── package.json       # Project dependencies and scripts
└── bigtree_crm.db     # SQLite database (created on first run)
```

## License

ISC

---

Built for BigTree Media 🌳
