const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();
const BOOKS_API_URL = "http://localhost:5000/books";

const getBooks = () => axios.get(BOOKS_API_URL).then((response) => response.data);


public_users.post("/register", (req,res) => {
  const { username, password } = req.body || {};
  if (typeof username !== "string" || username.trim() === "" ||
      typeof password !== "string" || password.length === 0) {
    return res.status(400).json({message: "Username and password are required"});
  }

  if (isValid(username)) {
    return res.status(409).json({message: "Username already exists"});
  }

  users.push({username, password});
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
  getBooks()
    .then((bookList) => res.send(JSON.stringify(bookList, null, 4)))
    .catch((error) => {
      console.error("Failed to retrieve books:", error.message);
      return res.status(500).json({message: "Unable to retrieve books"});
    });
});

public_users.get('/books', (req, res) => res.json(books));

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  return getBooks()
    .then((bookList) => res.send(bookList[isbn]))
    .catch((error) => {
      console.error("Failed to retrieve book:", error.message);
      return res.status(500).json({message: "Unable to retrieve book"});
    });
});
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
  const author = req.params.author;
  return getBooks()
    .then((bookList) => {
      const matchingBooks = [];
      for (const key of Object.keys(bookList)) {
        if (bookList[key].author === author) {
          matchingBooks.push(bookList[key]);
        }
      }

      return res.send(matchingBooks);
    })
    .catch((error) => {
      console.error("Failed to retrieve books by author:", error.message);
      return res.status(500).json({message: "Unable to retrieve books"});
    });
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
  const title = req.params.title;
  return getBooks()
    .then((bookList) => {
      const matchingBooks = [];
      for (const key of Object.keys(bookList)) {
        if (bookList[key].title === title) {
          matchingBooks.push(bookList[key]);
        }
      }

      return res.send(matchingBooks);
    })
    .catch((error) => {
      console.error("Failed to retrieve books by title:", error.message);
      return res.status(500).json({message: "Unable to retrieve books"});
    });
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  const isbn = req.params.isbn;
  return res.send(books[isbn].reviews);
});

module.exports.general = public_users;
