// Page & Paper: vanilla JavaScript + DOM + localStorage + jQuery
const starter = [
    { id: 1, title: "The Alchemist", author: "Paulo Coelho", category: "Fiction", year: 1988, total: 4, available: 3, isbn: "9780061122415", description: "A young shepherd travels in search of treasure and discovers the value of listening to his heart.", cover: "" },
    { id: 2, title: "A Brief History of Time", author: "Stephen Hawking", category: "Science", year: 1988, total: 3, available: 3, isbn: "9780553380163", description: "An introduction to space, time, and the universe.", cover: "" },
    { id: 3, title: "Clean Code", author: "Robert C. Martin", category: "Technology", year: 2008, total: 2, available: 1, isbn: "9780132350884", description: "A practical guide to writing readable and maintainable software.", cover: "" },
    { id: 4, title: "The Hobbit", author: "J. R. R. Tolkien", category: "Fantasy", year: 1937, total: 5, available: 5, isbn: "9780547928227", description: "Bilbo Baggins sets out on an unexpected adventure.", cover: "" },
    { id: 5, title: "The Diary of a Young Girl", author: "Anne Frank", category: "History", year: 1947, total: 2, available: 0, isbn: "9780553296983", description: "The diary of Anne Frank during the Second World War.", cover: "" }
];
let books = JSON.parse(localStorage.getItem("libraryBooks")) || starter;
let tasks = JSON.parse(localStorage.getItem("libraryTasks")) || [{ id: 1, text: "Read 20 pages today", done: false }, { id: 2, text: "Return borrowed books", done: true }];
const $id = id => document.getElementById(id);
const saveBooks = () => localStorage.setItem("libraryBooks", JSON.stringify(books));
const saveTasks = () => localStorage.setItem("libraryTasks", JSON.stringify(tasks));
function safe(text) { return String(text ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[c])); }

// jQuery slide/fade notification effects.
function notify(message, error = false) {
    const item = document.createElement("div"); item.className = "toast-msg" + (error ? " error" : ""); item.textContent = message;
    $id("toastArea").appendChild(item);
    $(item).slideDown(220).delay(2200).fadeOut(300, function () { $(this).remove(); });
}
function updateStats() {
    const total = books.reduce((n, b) => n + b.total, 0), available = books.reduce((n, b) => n + b.available, 0);
    $id("total").textContent = books.length; $id("available").textContent = available;
    $id("issued").textContent = total - available; $id("taskCount").textContent = tasks.filter(t => !t.done).length;
}
function visibleBooks() {
    const term = $id("search").value.toLowerCase().trim(), category = $id("category").value, sort = $id("sort").value;
    let result = books.filter(b => (b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term) || b.isbn.toLowerCase().includes(term)) && (!category || b.category === category));
    if (sort === "title") result.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "author") result.sort((a, b) => a.author.localeCompare(b.author));
    if (sort === "year") result.sort((a, b) => b.year - a.year);
    if (sort === "available") result.sort((a, b) => b.available - a.available);
    return result;
}
function render() {
    const list = visibleBooks();
    $id("bookRows").innerHTML = list.map(b => `<tr data-id="${b.id}">
 <td><div class="d-flex align-items-center gap-2">${b.cover ? `<img class="cover" src="${safe(b.cover)}" alt="">` : `<span class="cover">${safe(b.title[0])}</span>`}<div><div class="book-name">${safe(b.title)}</div><div class="sub">by ${safe(b.author)}</div></div></div></td>
 <td><span class="pill">${safe(b.category)}</span></td><td>${b.year || "—"}</td><td>${b.available} / ${b.total}</td>
 <td><span class="pill ${b.available ? "available" : "issued"}">${b.available ? "Available" : "All issued"}</span></td>
 <td><div class="actions"><button class="mini-btn" data-action="details">Details</button>${b.available ? '<button class="mini-btn" data-action="issue">Issue</button>' : '<button class="mini-btn" data-action="return">Return</button>'}<button class="mini-btn" data-action="edit">Edit</button><button class="mini-btn delete" data-action="delete">Delete</button></div></td></tr>`).join("");
    $id("count").textContent = `Showing ${list.length} of ${books.length} books`;
    $id("empty").classList.toggle("d-none", list.length > 0);
    $id("recent").innerHTML = [...books].slice(-4).reverse().map(b => `<div class="col-sm-6"><div class="recent">${b.cover ? `<img class="cover" src="${safe(b.cover)}" alt="">` : `<span class="cover">${safe(b.title[0])}</span>`}<div><h3>${safe(b.title)}</h3><p>${safe(b.author)}</p><p>${b.available} available</p></div></div></div>`).join("");
    updateStats();
}
function renderTasks() {
    $id("taskList").innerHTML = tasks.map(t => `<li class="task-row ${t.done ? "done" : ""}" data-id="${t.id}"><input type="checkbox" data-action="toggle" ${t.done ? "checked" : ""} aria-label="Mark task complete"><span>${safe(t.text)}</span><button class="task-delete" data-action="delete" aria-label="Delete task">&times;</button></li>`).join("");
    updateStats();
}
function resetForm() {
    $id("bookForm").reset(); $id("bookId").value = ""; $id("copies").value = 1;
    $id("bookForm").classList.remove("was-validated"); $id("formError").classList.add("d-none");
    $id("modalTitle").innerHTML = 'Add a <em>book.</em>';
}
function editBook(b) {
    resetForm(); $id("bookId").value = b.id; $id("title").value = b.title; $id("author").value = b.author;
    $id("bookCategory").value = b.category; $id("year").value = b.year; $id("copies").value = b.total;
    $id("isbn").value = b.isbn; $id("description").value = b.description; $id("cover").value = b.cover;
    $id("modalTitle").innerHTML = 'Edit <em>book.</em>'; bootstrap.Modal.getOrCreateInstance($id("bookModal")).show();
}
function details(b) {
    $id("detailsTitle").textContent = b.title;
    $id("detailsBody").innerHTML = `<p class="details-text"><strong>Author:</strong> ${safe(b.author)}<br><strong>Category:</strong> ${safe(b.category)}<br><strong>Year:</strong> ${b.year || "Not listed"}<br><strong>ISBN:</strong> ${safe(b.isbn || "Not listed")}<br><strong>Copies:</strong> ${b.available} available out of ${b.total}</p><p class="small">${safe(b.description || "No description added.")}</p>`;
    bootstrap.Modal.getOrCreateInstance($id("detailsModal")).show();
}
// One listener on tbody handles buttons and row highlighting (event delegation).
function bookClick(e) {
    const row = e.target.closest("tr[data-id]"); if (!row) return;
    const b = books.find(x => x.id === Number(row.dataset.id)); if (!b) return;
    const button = e.target.closest("button[data-action]");
    if (!button) { row.classList.toggle("selected"); return; }
    const action = button.dataset.action;
    if (action === "details") details(b);
    if (action === "edit") editBook(b);
    if (action === "issue" && b.available > 0) { b.available--; saveBooks(); render(); notify("Book issued."); }
    if (action === "return" && b.available < b.total) { b.available++; saveBooks(); render(); notify("Book returned."); }
    if (action === "delete") {
        if (b.available !== b.total) { notify("Return all issued copies before deleting.", true); return; }
        if (confirm(`Delete "${b.title}"?`)) { books = books.filter(x => x.id !== b.id); saveBooks(); render(); notify("Book deleted."); }
    }
}
function saveBook(e) {
    e.preventDefault(); const form = $id("bookForm"); form.classList.add("was-validated");
    const title = $id("title").value.trim(), author = $id("author").value.trim(), total = Number($id("copies").value), year = $id("year").value ? Number($id("year").value) : "";
    if (!title || !author || !Number.isInteger(total) || total < 1) return;
    if (year !== "" && (year < 0 || year > 2100)) { $id("formError").textContent = "Enter a valid year."; $id("formError").classList.remove("d-none"); return; }
    const id = $id("bookId").value, old = id ? books.find(b => b.id === Number(id)) : null, issued = old ? old.total - old.available : 0;
    if (old && total < issued) { $id("formError").textContent = `At least ${issued} total copies are needed because those copies are issued.`; $id("formError").classList.remove("d-none"); return; }
    const item = { id: old ? old.id : Date.now(), title, author, category: $id("bookCategory").value, year, total, available: old ? total - issued : total, isbn: $id("isbn").value.trim(), description: $id("description").value.trim(), cover: $id("cover").value.trim() };
    if (old) { books = books.map(b => b.id === old.id ? item : b); notify("Book updated."); } else { books.push(item); notify("Book added."); }
    saveBooks(); render(); bootstrap.Modal.getOrCreateInstance($id("bookModal")).hide(); resetForm();
}
function taskClick(e) {
    const li = e.target.closest("li[data-id]"); if (!li) return; const t = tasks.find(x => x.id === Number(li.dataset.id)); if (!t) return;
    if (e.target.dataset.action === "toggle") { t.done = e.target.checked; saveTasks(); renderTasks(); }
    if (e.target.dataset.action === "delete") { tasks = tasks.filter(x => x.id !== t.id); saveTasks(); renderTasks(); }
}
function addTask(e) { e.preventDefault(); const input = $id("taskInput"), text = input.value.trim(); if (!text) return; tasks.push({ id: Date.now(), text, done: false }); saveTasks(); renderTasks(); input.value = ""; notify("Reading goal added."); }
function theme(dark) { document.body.classList.toggle("dark", dark); $id("themeBtn").textContent = dark ? "☀" : "☾"; localStorage.setItem("libraryTheme", dark ? "dark" : "light"); }
function imageUpload(e) {
    const file = e.target.files[0]; if (!file) return; if (!file.type.startsWith("image/")) { notify("Please choose an image file.", true); return; }
    const reader = new FileReader(); reader.onload = ev => { $id("preview").src = ev.target.result; $id("preview").classList.remove("d-none"); $id("previewText").classList.add("d-none"); }; reader.readAsDataURL(file);
}
document.addEventListener("DOMContentLoaded", () => {
    theme(localStorage.getItem("libraryTheme") === "dark"); render(); renderTasks();
    $id("bookRows").addEventListener("click", bookClick); $id("bookForm").addEventListener("submit", saveBook);
    ["search", "category", "sort"].forEach(id => $id(id).addEventListener(id === "search" ? "input" : "change", render));
    $id("reset").addEventListener("click", () => { $id("search").value = ""; $id("category").value = ""; $id("sort").value = "title"; render(); });
    $id("taskForm").addEventListener("submit", addTask); $id("taskList").addEventListener("click", taskClick);
    $id("themeBtn").addEventListener("click", () => theme(!document.body.classList.contains("dark")));
    $id("imageFile").addEventListener("change", imageUpload);
    document.querySelector(".filter").parentElement.addEventListener("click", e => { const b = e.target.closest("[data-value]"); if (!b) return; if ($id("preview").classList.contains("d-none")) { notify("Upload an image first.", true); return; } $id("preview").style.filter = b.dataset.value; });
    $id("bookModal").addEventListener("hidden.bs.modal", resetForm);
    document.querySelectorAll('[data-bs-target="#bookModal"]').forEach(b => b.addEventListener("click", () => { if (!$id("bookId").value) resetForm(); }));
});
