const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username)=>{ //returns boolean
  return users.some((user) => user.username === username);
}

const authenticatedUser = (username,password)=>{ //returns boolean
  return users.some((user) => user.username === username && user.password === password);
}

//only registered users can login
regd_users.post("/login", (req,res) => {
  const { username, password } = req.body || {};
  if (typeof username !== "string" || username.trim() === "" ||
      typeof password !== "string" || password.length === 0) {
    return res.status(400).json({message: "Username and password are required"});
  }

  if (!authenticatedUser(username, password)) {
    return res.status(401).json({message: "Invalid username or password"});
  }

  const accessToken = jwt.sign({username}, "access", {expiresIn: "1h"});
  req.session.authorization = {accessToken, username};
  return res.status(200).json({message: "User successfully logged in"});
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book || typeof book !== "object") {
    return res.status(404).json({message: "Book not found"});
  }

  const { review } = req.query;
  if (typeof review !== "string" || review.trim() === "") {
    return res.status(400).json({message: "A review is required"});
  }

  const username = req.session.authorization.username;
  book.reviews[username] = review;
  return res.status(200).json({message: "Review successfully added"});
});

regd_users.delete("/auth/review/:isbn", (req, res) => {
  const book = books[req.params.isbn];
  if (!book || typeof book !== "object") {
    return res.status(404).json({message: "Book not found"});
  }

  const username = req.session.authorization.username;
  if (!Object.prototype.hasOwnProperty.call(book.reviews, username)) {
    return res.status(404).json({message: "Review not found"});
  }

  delete book.reviews[username];
  return res.status(200).json({message: "Review successfully deleted"});
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
