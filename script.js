const STORAGE_KEY = "notes-app.notes";

const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const list = document.getElementById("note-list");
const offlineMessage = document.getElementById("offline-message");
const errorMessage = document.getElementById("error-message");

// Returns the saved notes, newest first. Throws if they cannot be read.
function loadNotes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) return [];
  const notes = JSON.parse(saved);
  if (!Array.isArray(notes) || !notes.every((note) => typeof note === "string")) {
    throw new Error("Saved notes are not a list of text.");
  }
  return notes;
}

function showNotes(notes) {
  list.replaceChildren(
    ...notes.map((note) => {
      const item = document.createElement("li");
      item.textContent = note; // Plain text, so HTML in a note cannot run.
      return item;
    })
  );
}

function showError(text) {
  errorMessage.textContent = text;
  errorMessage.hidden = text === "";
}

function refresh() {
  try {
    showNotes(loadNotes());
    showError("");
  } catch {
    showError("Your saved notes could not be read.");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textBox.value.trim();
  if (text === "") return;

  // Read again first, so notes added in another tab are kept.
  let notes;
  try {
    notes = [text, ...loadNotes()];
  } catch {
    showError("Your saved notes could not be read, so this note was not saved.");
    return;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch {
    showError("This note could not be saved. Your text is still in the box.");
    return;
  }

  showError("");
  showNotes(notes);
  textBox.value = "";
  textBox.focus();
});

// Show notes that were added in another tab.
window.addEventListener("storage", refresh);

function updateOfflineMessage() {
  offlineMessage.hidden = navigator.onLine;
}

window.addEventListener("online", updateOfflineMessage);
window.addEventListener("offline", updateOfflineMessage);

refresh();
updateOfflineMessage();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch((error) => {
    console.warn("Offline support could not start.", error);
  });
}
