# Library Management: Logic Guide (read offline)

This works the same way as your Student Management, To-Do List and Shopping List projects. You keep an **array of objects**, you **show it on the page**, and every button changes the array and then shows it again.

Pattern to remember:

    user clicks -> change the array -> save to localStorage -> render the screen again

---

## 1. What the app does

1. Add a new book (title, author, category, number of copies).
2. Show all books in a table.
3. Edit a book.
4. Delete a book (only if no copy is currently issued).
5. Search books by title or author, and filter by Available / Issued.
6. Issue a book to a member with a due date.
7. Return a book.
8. Show the issued list, with overdue books marked in red.
9. Show four numbers at the top: total books, available, issued, overdue.
10. Everything stays saved after refresh (localStorage).

---

## 2. Data (what you store)

You need two arrays.

**books** array. Each book is an object:

- id: a unique number (use Date.now())
- title: text
- author: text
- category: text
- copies: total copies the library owns (number)
- available: copies on the shelf right now (number)

Rule: available is never less than 0 and never more than copies.

**issues** array. Each issue record is an object:

- id: unique number
- bookId: the id of the book that was issued
- bookTitle: copy of the title (so the list still shows it easily)
- memberName: text
- issueDate: text like 2026-12-01
- dueDate: text like 2026-12-15
- returned: true or false
- returnDate: empty until returned

Why two arrays? A book is one thing. Each time it is lent out is a separate event. This is the same idea as students and marks in your Student project.

---

## 3. Saving and loading (localStorage)

localStorage only stores text, so you convert.

- **saveData()**: write books and issues.
  - localStorage.setItem("books", JSON.stringify(books))
  - localStorage.setItem("issues", JSON.stringify(issues))
- **loadData()**: run once when the page opens.
  - Read with localStorage.getItem("books").
  - If it is null (first visit), use an empty array [].
  - Otherwise JSON.parse the text back into an array.

Call saveData() at the end of every function that changes books or issues. Call loadData() once at the top, then renderAll().

---

## 4. Getting elements from the HTML

At the top of script.js, grab the elements by their ids (the HTML file already has these ids):

- bookForm, bookId, title, author, category, copies, cancelEdit
- searchInput, filterStatus
- bookTableBody, emptyBooks
- issueForm, issueBook, memberName, dueDate
- issueTableBody, emptyIssues
- statTotal, statAvailable, statIssued, statOverdue

---

## 5. Functions, one by one

### 5.1 Add or update a book: handled by bookForm "submit"

1. Listen: bookForm.addEventListener("submit", function (e) { ... }).
2. First line inside: e.preventDefault() so the page does not reload.
3. Read the four values and use .trim() on the text ones.
4. Validate: if title or author is empty, or copies is less than 1, show an alert and return (stop).
5. Check the hidden field bookId.
   - **If it is empty -> adding a new book.**
     - Build an object: id = Date.now(), the values, and available = copies.
     - books.push(object).
   - **If it has a value -> editing.**
     - Find the book with that id (books.find).
     - Work out how many copies are currently issued: issuedNow = oldCopies - oldAvailable.
     - If the new copies is less than issuedNow, alert "Copies cannot be less than books already issued" and stop.
     - Update title, author, category, copies.
     - Update available = newCopies - issuedNow.
6. saveData().
7. Reset the form (bookForm.reset()), clear bookId, put the button text back to "Add book".
8. renderAll().

### 5.2 Show books: renderBooks()

1. Read the search text: searchInput.value.toLowerCase().
2. Read the filter: filterStatus.value (all, available, issued).
3. Make a new array with books.filter(...):
   - Keep a book if its title or author (lowercase) includes the search text.
   - If filter is "available", keep only books with available > 0.
   - If filter is "issued", keep only books with available < copies (some copy is out).
4. Clear bookTableBody.innerHTML = "".
5. If the filtered array is empty, show the emptyBooks message and return. Otherwise hide it.
6. For each book in the filtered array, build a table row with: title, author, category, "available / copies" (for example 2 / 3), and two buttons: Edit and Delete.
7. Put the book id on the buttons using data-id so you know which book was clicked.

### 5.3 Click on Edit or Delete: event delegation

Do not add a listener to every button. Add **one** listener to bookTableBody:

1. bookTableBody.addEventListener("click", function (e) { ... }).
2. Find the button: e.target.closest("button"). If none, return.
3. Read the id: Number(button.dataset.id).
4. If button has class "edit": call startEdit(id).
5. If button has class "delete": call deleteBook(id).

**startEdit(id)**
1. Find the book.
2. Put its values into the form fields.
3. Put its id into the hidden bookId field.
4. Change the submit button text to "Save changes" and show the Cancel button.
5. Scroll to the form (optional).

**deleteBook(id)**
1. Find the book.
2. If book.available < book.copies, some copy is still issued. Alert "Return all copies before deleting" and stop.
3. confirm("Delete this book?"). If the user says no, stop.
4. books = books.filter(b => b.id !== id).
5. Also remove old returned records of this book if you want a clean list (optional).
6. saveData() and renderAll().

### 5.4 Fill the "issue" dropdown: renderIssueOptions()

1. Clear issueBook.innerHTML.
2. Add one default option: "Select a book".
3. Loop through books. For each book with available > 0, create an option: value = book id, text = title plus "(2 left)".
4. Books with 0 available are not listed, so you cannot issue them by mistake.

### 5.5 Issue a book: issueForm "submit"

1. preventDefault().
2. Read selected book id, memberName (trim), dueDate.
3. Validate: a book must be selected, member name not empty, due date chosen.
4. Check the due date is not in the past (compare with today's date).
5. Find the book. If book.available is 0, alert and stop (double safety).
6. Build an issue object: id = Date.now(), bookId, bookTitle, memberName, issueDate = today, dueDate, returned = false, returnDate = "".
7. issues.push(object).
8. book.available = book.available - 1.
9. saveData(), reset the form, renderAll().

Today's date as text: new Date().toISOString().slice(0, 10). That gives 2026-12-01 style text, and text in this format can be compared directly (dueDate < today means overdue).

### 5.6 Show issued list: renderIssues()

1. Clear issueTableBody.
2. Take only records where returned is false (currently issued). Optionally show returned ones greyed out below.
3. If none, show emptyIssues and return.
4. For each record make a row: book title, member name, issue date, due date, status, and a Return button.
5. Status: if dueDate < today, show "Overdue" and add the class "overdue" to the row. Otherwise show "Issued".
6. Put the record id on the Return button (data-id).
7. Add one click listener on issueTableBody (same delegation idea as 5.3).

### 5.7 Return a book: returnBook(issueId)

1. Find the record in issues.
2. Set record.returned = true and record.returnDate = today.
3. Find the book with record.bookId. If it still exists, book.available = book.available + 1.
4. Never let available go above copies (use Math.min).
5. saveData() and renderAll().

### 5.8 Stats: renderStats()

- statTotal: sum of copies of all books (use reduce), or just books.length if you count titles. Pick one and stay consistent.
- statAvailable: sum of available.
- statIssued: number of issue records where returned is false.
- statOverdue: number of records where returned is false and dueDate < today.

Update with .textContent = value.

### 5.9 renderAll()

One helper that calls: renderStats(), renderBooks(), renderIssueOptions(), renderIssues().
Call it after every change. This is the same trick as your To-Do list.

### 5.10 Search and filter

- searchInput "input" event -> renderBooks().
- filterStatus "change" event -> renderBooks().
The array is not changed, only the display.

### 5.11 Cancel edit

cancelEdit "click" -> reset the form, clear bookId, button text back to "Add book", hide the Cancel button.

---

## 6. Order of the code in script.js

1. Select all elements.
2. let books = [], let issues = [].
3. Helper: today().
4. loadData() and saveData().
5. Render functions.
6. Action functions (startEdit, deleteBook, returnBook).
7. Event listeners.
8. At the very bottom: loadData(); renderAll();

---

## 7. Edge cases to remember

- Empty fields: block with alert.
- Same title twice: either warn, or allow it (two different books can share a title). Choose one.
- Edit copies lower than issued: blocked (5.1).
- Delete a book that is issued: blocked (5.3).
- Issue when 0 available: blocked (5.5).
- Return the same record twice: only show Return for returned === false.
- Page refresh: data survives because of localStorage.
- Dates: compare as text in YYYY-MM-DD format only.

---

## 8. Build in small steps (test each one)

1. Add book + render table (no save).
2. Add saveData/loadData.
3. Delete.
4. Edit.
5. Search and filter.
6. Issue book + dropdown.
7. Issued list + Return.
8. Overdue colour + stats.

If something breaks, open the browser console (F12) and read the red message. Use console.log(books) to check the array.

---

## 9. Practice extras (after it works)

- A members array with member id and name, and pick the member from a dropdown.
- Fine calculation: 2 per day after the due date.
- Sort the table by title.
- Export the list as a CSV file.
- Rewrite using classes (class Book, class Library).
