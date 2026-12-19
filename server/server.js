
// BACKEND 
// sets up Express server & connects to MongoDB
// handles requests to get book, check in, check out

// Express server setup
const express = require('express');
const app = express();
const port = 3000;

// MongoDB connection using connection string from .env file
const { MongoClient } = require('mongodb');
const cs = process.env.MONGODB_URI;
const client = new MongoClient(cs);

let db;
let bookscoll;

// Let Express read JSON data sent in requests
app.use(express.json());

// Allow requests from React to send requests to Express
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "http://localhost:5173");
    res.header("Access-Control-Allow-Methods", "GET, PUT, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type");
    next();
});

// Connect to MongoDB and start Express server
async function startServer() {
    await client.connect();

    // Select database and collection where books are stored
    db = client.db("LibraryDB");
    bookscoll = db.collection("books");

    console.log("Connected to MongoDB");

    // Get existing books to check if collection is empty
    var books = await bookscoll.find().toArray();

    // Add the 10 original books ONLY IF collection is empty (prevents duplicate books from getting added when server restarts)
    if (books.length == 0) {
        await bookscoll.insertMany([
            {id:"1", title:"Reactions in REACT", author:"Ben Dover", publisher:"Random House", isbn:"978-3-16-148410-0", avail:true, who:"", due:""},
            {id:"2", title:"Express-sions", author:"Frieda Livery", publisher:"Chaotic House", isbn:"978-3-16-148410-2", avail:true, who:"", due:""},
            {id:"3", title:"Restful REST", author:"Al Gorithm", publisher:"ACM", isbn:"978-3-16-143310-1", avail:true, who:"", due:""},
            {id:"4", title:"See Essess", author:"Anna Log", publisher:"O'Reilly", isbn:"987-6-54-148220-1", avail:true, who:"", due:""},
            {id:"5", title:"Scripting in JS", author:"Dee Gital", publisher:"IEEE", isbn:"987-6-54-321123-1", avail:true, who:"", due:""},
            {id:"6", title:"Be An HTML Hero", author:"Jen Neric", publisher:"Coders-R-Us", isbn:"987-6-54-321123-2", avail:true, who:"", due:""},
            {id:"7", title:"Node.js for Beginners", author:"Pat Lee", publisher:"Web Press", isbn:"978-1-23456-789-7", avail:true, who:"", due:""},
            {id:"8", title:"Learning MongoDB", author:"Jamie Carter", publisher:"Code House", isbn:"978-1-23456-780-4", avail:true, who:"", due:""},
            {id:"9", title:"CSS Fundamentals", author:"Robin Brooks", publisher:"Web Press", isbn:"978-1-23456-781-1", avail:true, who:"", due:""},
            {id:"10", title:"JavaScript Projects", author:"Dana Smith", publisher:"Tech Books", isbn:"978-1-23456-782-8", avail:true, who:"", due:""}
        ]);

        console.log("Added 10 books");
    }

    // Start waiting for requests after MongoDB connected
    app.listen(port, () => {
        console.log("Server running at http://localhost:3000");
    });
}

// GET requests to list books based on avalibility
app.get("/books", async (req, res) => { 
    var filter = {};

    // Check if avaliability filter was used
    // If yes, use avail quuery parameter to decide what books to return
    // If not, return all books
    if (req.query.avail == "true") {
        filter = {avail: true};
    }
    else if (req.query.avail == "false") {
        filter = {avail: false};
    }

    // Get matching books 
    // dont include MongoDB automatic ID feild
    var books = await bookscoll.find(filter).project({_id: 0}).toArray();

    // Sned matching books back as JSON
    res.status(200).json(books);
});

// PUT request for checkout
app.put("/books/:id/checkout", async (req, res) => { 

    // Find the book by ID and check that its avaliable
    // Update book in MongoDB (status, user name, due date)
    var result = await bookscoll.updateOne(
        {id: req.params.id, avail: true},
        {$set: {avail: false, who: req.body.who, due: req.body.due}}
    );

    // Send "book checked out" if successful/book updated
    // If not return 404 because book not found/not avaliable
    if (result.matchedCount > 0) {
        res.status(200).json({message: "Book checked out"});
    }
    else {
        res.sendStatus(404);
    }
});

// PUT request for check in
app.put("/books/:id/checkin", async (req, res) => {

    // Find the book by ID and confirm its "checked out"/not avaliable
    // Update book in MongoDB (make avaliable again, clear user name and due date feild)
    var result = await bookscoll.updateOne(
        {id: req.params.id, avail: false},
        {$set: {avail: true, who: "", due: ""}}
    );

    // Send "book checked in" if successful/book was returned
    // If not return 404 bc book was not found/ not checked out
    if (result.matchedCount > 0) {
        res.status(200).json({message: "Book checked in"});
    }
    else {
        res.sendStatus(404);
    }
});

// Run function that connects to MongoDB and starts server
startServer().catch(console.error);