# Inventory System 2.0

A modern inventory management system built with React, TypeScript, and MySQL.

## Features

- **Product Management**: Add, edit, delete, and track products with stock levels
- **Category Management**: Organize products by categories
- **Sales Management**: Process sales and track transactions
- **Stock Management**: Monitor stock movements and low stock alerts
- **Dashboard**: Real-time statistics and insights
- **User Management**: Role-based access control (Admin, Manager, Cashier)
- **POS System**: Point of sale interface for quick transactions

## Prerequisites

- Node.js (v16 or higher)
- XAMPP (for MySQL database)
- npm or yarn

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd inventory-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up XAMPP and MySQL**
   - Download and install XAMPP from https://www.apachefriends.org/
   - Start XAMPP Control Panel
   - Start Apache and MySQL services
   - Open phpMyAdmin at http://localhost/phpmyadmin

4. **Create the database**
   - In phpMyAdmin, create a new database named `inventory_system`
   - Import the `database_setup.sql` file or run the SQL commands manually

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Access the application**
   - Open http://localhost:5173 in your browser
   - Login with one of the sample users:
     - Username: `admin`, Password: (any password for demo)
     - Username: `manager1`, Password: (any password for demo)
     - Username: `cashier1`, Password: (any password for demo)

## Database Setup

The application uses MySQL for data persistence. The database schema includes:

- **users**: User accounts with role-based access
- **categories**: Product categories for organization
- **products**: Main product information with stock levels
- **sales**: Sales transactions with customer info
- **sale_items**: Individual items within each sale
- **stock_movements**: Track all stock changes for auditing

## Configuration

The application is configured to connect to a local MySQL database with these default settings:

- Host: localhost
- Port: 3306
- User: root
- Password: (empty)
- Database: inventory_system

To change these settings, modify the connection parameters in `src/services/MySQLInventoryService.ts`.

## Project Structure

```
src/
├── components/          # React components
│   ├── Auth/           # Authentication components
│   ├── Dashboard/      # Dashboard components
│   ├── Layout/         # Layout components
│   ├── POS/           # Point of sale components
│   ├── Products/      # Product management components
│   └── Sales/         # Sales management components
├── contexts/           # React contexts
├── data/              # Mock data (legacy)
├── services/          # Service layer
│   ├── InventoryService.ts      # Mock service (legacy)
│   └── MySQLInventoryService.ts # MySQL service
├── types/             # TypeScript type definitions
└── main.tsx          # Application entry point
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding New Features

1. **Database Changes**: Update the database schema and add corresponding methods to `MySQLInventoryService`
2. **Types**: Add new TypeScript interfaces in `src/types/index.ts`
3. **Components**: Create new React components in the appropriate directory
4. **Context**: Update `InventoryContext` to include new state and methods

## Security Notes

- Change default MySQL root password in production
- Implement proper password hashing with bcrypt
- Use environment variables for database credentials
- Add input validation and SQL injection protection
- Implement proper authentication and authorization

## Troubleshooting

### Common Issues

1. **MySQL won't start**: Check if port 3306 is already in use
2. **Connection refused**: Ensure MySQL service is running in XAMPP
3. **Access denied**: Verify username/password and database permissions
4. **Table doesn't exist**: Make sure you've created all tables properly

### Database Connection Issues

If you encounter database connection issues:

1. Ensure XAMPP MySQL service is running
2. Verify the database `inventory_system` exists
3. Check that all tables are created properly
4. Verify connection parameters in `MySQLInventoryService.ts`

## License

This project is licensed under the MIT License. 