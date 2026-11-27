# Daily List: Interactive To-Do List

Assignment 3: a to-do list made with plain HTML, CSS, and JavaScript. The
tasks are saved in `localStorage`, so they are still there after a refresh.
No frameworks or libraries are used.

## How to run

Open `index.html` directly in a browser (double-click it). No server, packages,
or internet connection are needed.

## Features

- Add a task with the **Add** button or the Enter key.
- Empty or whitespace-only tasks are rejected with a red message under the
  input.
- Tick the checkbox (or click the text) to mark a task done. Done tasks are
  crossed out and get a lighter background. Tick again to undo.
- Delete a task with the ✕ button.
- Filter the list: All, To do, or Done.
- **Clear completed** removes every done task at once.
- The summary under the title shows how many tasks are left and done.
- Everything is saved in `localStorage` after each change and loaded when the
  page opens.

## How the code works

The page never contains hardcoded tasks. `script.js` keeps a `tasks` array
(`{ id, text, done }`), and `renderTasks()` rebuilds the `<ul>` from it after
every change.

| Function | Job |
| --- | --- |
| `loadTasks()` | reads the array from `localStorage` (returns `[]` if nothing or bad data is saved) |
| `saveTasks()` | writes the array to `localStorage` |
| `addTask(text)` | trims the text, rejects empty input, adds a task |
| `toggleTask(id)` | switches a task between done and not done (`map`) |
| `deleteTask(id)` | removes one task (`filter`) |
| `clearCompleted()` | removes all done tasks (`filter`) |
| `renderTasks()` | builds the list items (`map`) and shows the empty message |
| `updateSummary()` | updates the "tasks left" text |
| `setFilter(filter)` | changes the current filter and re-renders |

Task text is added with `textContent`, never `innerHTML`, so typing HTML in a
task cannot run code. One listener on the list handles all checkboxes and
delete buttons (event delegation), so no listeners pile up after re-rendering.
New ids come from the biggest existing id plus one (`reduce`), so fast repeated
clicks never create duplicate ids.

## Screenshots

- `screenshots/empty.png`: the app with no tasks
- `screenshots/with-tasks.png`: the app with tasks, some of them done

## Files

- `index.html`: page structure
- `style.css`: styles
- `script.js`: all the app logic
- `screenshots/`: the two screenshots
