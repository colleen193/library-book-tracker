
# Library Book Tracker

A full-stack library book tracking application developed for my Internet Web Development course.

## Technologies Used
- React
- JavaScript
- Node.js
- Express.js
- MongoDB Atlas
- HTML and CSS
- Vite

## Features
- Display library books with title, author, publisher, and ISBN
- Track whether books are available or checked out
- Check out books by entering a borrower name and due date
- Check in books and clear their checkout information
- Store book data in MongoDB Atlas
- Retrieve and update books through an Express REST API

## Running the Project

Requires Node.js and a MongoDB Atlas connection.

### Backend
1. Open the server folder.
2. Run `npm install`.
3. Create a `.env` file containing `MONGODB_URI` with your own MongoDB connection string.
4. Run `npm start`.

### Frontend
1. Open the client folder.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:5173/

The Express backend runs on http://localhost:3000/.
