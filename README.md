# WMS Reporting Module

A web-based Reporting Module developed as part of a Warehouse Management System (WMS) project.

This module allows warehouse supervisors to manage saved report filter configurations, including creating and updating filters based on date ranges, item names, and transaction types.

## Project Overview

The WMS Reporting Module provides functionality to manage saved report filters for warehouse reporting activities.

The main focus of this implementation is the **Update Saved Report Filter** process, supported by Create functionality.

### Key Features

- View all saved report filters.
- View saved report filter details.
- Create new saved report filters.
- Update existing saved report filters.
- Validate filter input data.
- Record successful update activities in the Activity Log.
- Handle successful and failed API responses.

## Technology Stack

**Frontend**
- React.js
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- MySQL
- mysql2

**Development and Testing Tools**
- Visual Studio Code
- MySQL Workbench
- Postman
- Git and GitHub

## System Architecture

The application uses a modular monolith backend architecture, where services are organized into separate modules within a single Node.js application.

The main components include:

- User Account Service
- Authorization Service
- Product Catalog Service
- Saved Report Filter Service
- Filter Validation Service
- Activity Log Service
- Update Saved Report Filter Process Service

## Project Structure

```text
WMS-Reporting/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Nabilaanjani/WMS-Reporting.git
cd WMS-Reporting
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Configure the database connection and environment variables in a `.env` file.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local development URL provided by Vite in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/saved-filters` | Retrieve all saved filters |
| GET | `/api/v1/saved-filters/:filterId` | Retrieve a filter by ID |
| POST | `/api/v1/saved-filters/:userId` | Create a new saved filter |
| PUT | `/api/v1/processes/update-saved-filter/:userId/:filterId` | Update an existing saved filter |

## Database

The application uses MySQL with the following main tables:

- `users`
- `products`
- `saved_report_filters`
- `activity_logs`

## Testing

API functionality is tested using Postman, covering successful and failed scenarios, including:

- Successful filter creation.
- Successful filter update.
- Invalid filter input.
- Invalid filter ID.
- Filter not found.
- User not found.
- Insufficient authorization.

Frontend functionality is tested through the web application to verify data creation, updates, and response handling.

## Project Purpose

This project is developed for the System Development and Implementation course as an individual implementation of the Reporting module within a Warehouse Management System.

## Author

**Nabila Anjani**
