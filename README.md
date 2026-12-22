# University Database

Created by **Mithun Ghosh**.

A Node.js and MySQL web application for viewing, searching, and adding records in a university database. The dashboard provides pages for the university tables and a custom SQL query interface.

## Requirements

- Node.js and npm
- A MySQL database

## Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/MithunGhosh0/University-DB.git
   cd University-DB
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure the database environment variables in a local `.env` file:
   ```dotenv
   DB_HOST=localhost
   DB_USER=your_mysql_user
   DB_PASSWORD=your_mysql_password
   DB_NAME=your_database_name
   DB_PORT=3306
   ```
4. Create the database, then run `init.sql` against it to create the university tables.
5. Start the application:
   ```bash
   npm start
   ```
   Open [http://localhost:4000](http://localhost:4000).

The application uses the `PORT` environment variable when provided, and otherwise listens on port `4000`.
