# Product Management System

A modern React-based product management application with  search, pagination, and CRUD operations.

## Features

### 🔍 Advanced Search
- **Regex Support**: Use regular expressions for complex searches
- **Multi-field Search**: Search across product name, category, and description
- **Debounced Input**: 500ms delay to optimize performance
- **Fallback Search**: Automatic fallback to simple string matching if regex is invalid

### 📊 Flexible View Modes
- **List View**: Tabular display with sortable columns
- **Card View**: Grid layout with detailed product cards

### 📄  Pagination
- **Items Per Page**: Choose between 5, 10, 20, or 50 items per page
- **Page Navigation**: Previous/Next buttons with disabled states
- **Direct Page Jump**: Dropdown to jump to any specific page
- **Dynamic Updates**: Pagination adjusts automatically based on search results

### ✏️ Product Management
- **Add Products**: Create new products with validation
- **Edit Products**: Update existing product information
- **Form Validation**: Required field validation with error messages
- **Success Notifications**: Alert messages for successful operations

### 💾 Data Persistence
- **LocalStorage**: Automatic saving of all changes
- **Data Recovery**: Restores data on page reload
- **Initial Data**: Loads from JSON file on first visit

## Tech Stack

- **React 18** with TypeScript
- **Vite** for build tooling
- **CSS3** for styling
- **LocalStorage** for data persistence

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
```

2. Install dependencies
```bash
npm install
```

3. Start the development server
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Usage

### Adding Products
1. Click the "Add Product" button
2. Fill in the required fields (Name, Price, Category)
3. Optionally add Stock quantity and Description
4. Click "Add" to save

### Editing Products
1. Click the "Edit" button on any product row/card
2. Modify the desired fields
3. Click "Update" to save changes

### Searching Products
- Use the search box to filter products
- Supports regex patterns like:
  - `^W` - Products starting with "W"
  - `mouse|keyboard` - Products containing "mouse" OR "keyboard"
  - `Electronics$` - Products ending with "Electronics"

### Pagination Controls
- Select items per page from the dropdown (5, 10, 20, 50)
- Use Previous/Next buttons for navigation
- Jump directly to any page using the page dropdown

## Project Structure

```
my-react-app/
├── public/
│   └── products.json          # Initial product data
├── src/
│   ├── App.tsx               # Main application component
│   ├── App.css               # Application styles
│   └── main.tsx              # Application entry point
├── package.json
└── README.md
```

## Data Schema

Products follow this TypeScript interface:

```typescript
interface Product {
  id: number
  name: string
  price: number
  category: string
  stock: number
  description?: string
  createdAt: string
  isActive: boolean
  tags: string[]
}
```

