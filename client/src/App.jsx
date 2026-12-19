// Frontend 
// creates library webpage w React
// displays books & lets user check out / return book

import React from 'react';

class App extends React.Component {
    constructor(props) {
        super(props);

        // Store list of books, name of person who has book, due date
        this.state = {books: [], who: "", due: ""};
    }

    // Load books from Express when webpage first opens
    componentDidMount() {
        this.loadBooks();
    }

    // Get all books from Express and save them in state
    loadBooks = () => {
        fetch("http://localhost:3000/books")
            .then(response => response.json())
            .then(data => this.setState({books: data}))
            .catch(error => console.log(error));
    }

    // Check out a book using its ID
    checkOut = (id) => {

        // Check if user entered name/due date, display message if they didn't
        if (this.state.who == "" || this.state.due == "") {
            alert("Please enter a name and due date");
            return;
        }

        // Send info entered to Express as JSON
        fetch("http://localhost:3000/books/" + id + "/checkout", {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({
                who: this.state.who,
                due: this.state.due
            })
        })
        .then(response => {
            if (response.ok) {

                // Clear input feilds and reload updated book list
                this.setState({who: "", due: ""});
                this.loadBooks();
            }
            else {
                alert("Could not check out book");
            }
        });
    }

    // Check in a book by sending ID to Express
    checkIn = (id) => {
        fetch("http://localhost:3000/books/" + id + "/checkin", {
            method: "PUT"
        })
        .then(response => {
            if (response.ok) {

                // Reload book list to show updated status
                this.loadBooks();
            }
            else {
                alert("Could not check in book");
            }
        });
    }

    // Display the checkout form and all books
    render() {
        return (
            <div>
                <h1>Library Book Tracker</h1>

                <h2>Check Out a Book</h2>

                {/* Get name of user*/}
                <p>
                    Name:
                    <input
                        type="text"
                        value={this.state.who}
                        onChange={e => this.setState({who: e.target.value})}
                    />
                </p>

                {/* Get due date*/}
                <p>
                    Due Date:
                    <input
                        type="date"
                        value={this.state.due}
                        onChange={e => this.setState({due: e.target.value})}
                    />
                </p>

                <h2>Library Books</h2>

                {/* Display each book and its info*/}
                <ul>
                    {this.state.books.map(book => (
                        <li key={book.id}>
                            <strong>{book.title}</strong> by {book.author}
                            <p>Publisher: {book.publisher}</p>
                            <p>ISBN: {book.isbn}</p>
                            <p>Status: {book.avail ? "Available" : "Checked Out"}</p>

                            {/* Show "Check Out" or "Check In" depending on book status*/}
                            {book.avail ?
                                <button onClick={() => this.checkOut(book.id)}>
                                    Check Out
                                </button>
                                :
                                <div>
                                    <p>Checked Out By: {book.who}</p>
                                    <p>Due Date: {book.due}</p>
                                    <button onClick={() => this.checkIn(book.id)}>
                                        Check In
                                    </button>
                                </div>
                            }
                        </li>
                    ))}
                </ul>
            </div>
        );
    }
}

export default App;
