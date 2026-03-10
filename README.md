# Readme Capstone

## About the Project
This is a RESTful API built with Node.js, Express, and MySQL, designed to manage the backend logic of the card game **UNO**. It implements a  **3-Layer Architecture** to ensure scalability and maintainability.

## Game Rules Implemented
The API enforces standard UNO rules to ensure a fair and logical game flow:
* **Starting the Game:** Players are dealt 7 cards each. The top card of the deck is placed on the discard pile to start the match.
* **Turn Logic:** Players must match the top discard by color, number, or symbol. If a player cannot make a valid move, they must draw a card.
* **Action & Wild Cards:** Full support for *Skip*, *Reverse*, *Draw Two (+2)*, *Wild* (change color), and *Wild Draw Four (+4)*.
* **Saying UNO:** Players must trigger the "Say UNO" action when they have exactly one card left. 
* **Winning:** The first player to get rid of all their cards wins the round and their score is recorded in the database.

## Configuration

Use `npm install dotenv` to call variables from .env, and for using `MySQL`, we would install the driver with `npm install mysql2`. 

### Prerequisites
You have the following software installed on your machine:
* [Node.js](https://nodejs.org/) (v18 or higher recommended)
* [MySQL](https://www.mysql.com/) Server

### Install dependencies:
Instead of installing packages manually, simply run the following command to install all required dependencies (Express, Sequelize, MySQL2, Dotenv, Jest, etc.):

```
npm install
```

### Environment Variables:
Create a .env file in the root directory and configure your local database credentials and JWT secret:

```
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=UNO_DB
JWT_SECRET=your_super_secret_key
```

## Execution

Start the development server using:

```
node src/server.js
```

## 3-layer architecture
```
src/
├── presentation/       
│   ├── controllers/    
│   ├── routes/          
│   └── middlewares/     
│
├── business/          
│   └── services/      
│
└── data/              
    ├── models/           
    ├── repositories/     
    │   └── Impl/         
    └── config/           
```

### 1. Presentation Layer `src/presentation/`
This is the application's gateway. Its sole responsibility is to receive client requests and deliver a response.

Routes: Define the API endpoints.

Controllers: Manage the request flow. They receive the request data, call the corresponding services, and return the appropriate HTTP status code.

Middleware: Security and validation filters (such as JWT authentication or scheme validation) that are executed before reaching the controller.

### 2. Business Layer `src/business/`
Contains the application logic.

Services: Implement the business rules. This layer has no knowledge of the database; it only interacts with the repositories.

### 3. Data Layer `src/data/`
Responsible for persistence and communication with external sources.

Models: Define the structure of the tables in the database (such as Player, Score, or Blacklist).

Repositories (Interfaces and Implementers): Act as an intermediary between the business logic and the database.

Config: Contains the configuration for the database connection and the Dependency Container (container.js), which is where services, repositories, and controllers are initialized.

## Testing

**Unit Test**

Run unit tests with coverage reports to verify individual components:

```
npm run test:coverage
```

**Integration test**

Run the end-to-end test suite to verify the full flow of the API:

```
npm run test:e2e
```