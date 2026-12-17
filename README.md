# Library Management System

A browser-based library project for BCA 3rd Semester Internet and Web Technologies (BCA37002).

## Technologies 
- HTML5 and CSS3 
- Bootstrap 5
- Vanilla JavaScript
- jQuery
- Browser localStorage

## Features
- Dashboard statistics
- Add, edit, delete, search, filter, and sort books
- Issue and return books
- Bootstrap book-details modal
- Reading task list
- Light/dark theme saved in localStorage
- Upload an image and preview grayscale/sepia filters
- jQuery slide/fade notifications and Bootstrap accordion
- Responsive Bootstrap grid, navbar, cards, forms, and tables

## Run
Open `index.html` in a browser.
Bootstrap and jQuery load from CDNs, so an internet connection is needed.

## Data
Books and tasks are saved in the current browser using localStorage. 

To reset saved data, run in the browser console:
```js
localStorage.removeItem("libraryBooks");
localStorage.removeItem("libraryTasks");
location.reload();
```
