-- MySQL Migration Script
-- Generated on 2025-12-16T16:33:31.443Z

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `username` LONGTEXT,
  `password` LONGTEXT,
  `email` VARCHAR(255),
  `first_name` VARCHAR(255),
  `last_name` VARCHAR(255),
  `profile_image_url` VARCHAR(255),
  `created_at` TIMESTAMP,
  `updated_at` TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (
  `sid` VARCHAR(255) NOT NULL PRIMARY KEY,
  `sess` JSON NOT NULL,
  `expire` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


DROP TABLE IF EXISTS `projects`;
CREATE TABLE `projects` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(255),
  `name` VARCHAR(255) NOT NULL,
  `description` LONGTEXT,
  `language` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL,
  `updated_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `projects` ADD CONSTRAINT `fk_projects_user_id` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`);

DROP TABLE IF EXISTS `files`;
CREATE TABLE `files` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `project_id` VARCHAR(255) NOT NULL,
  `path` VARCHAR(255) NOT NULL,
  `content` LONGTEXT NOT NULL,
  `language` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL,
  `updated_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `files` ADD CONSTRAINT `fk_files_project_id` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`);

DROP TABLE IF EXISTS `chat_sessions`;
CREATE TABLE `chat_sessions` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `project_id` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `chat_sessions` ADD CONSTRAINT `fk_chat_sessions_project_id` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`);

DROP TABLE IF EXISTS `chat_messages`;
CREATE TABLE `chat_messages` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `session_id` VARCHAR(255) NOT NULL,
  `role` LONGTEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `metadata` JSON,
  `created_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `chat_messages` ADD CONSTRAINT `fk_chat_messages_session_id` FOREIGN KEY (`session_id`) REFERENCES `chat_sessions`(`id`);

DROP TABLE IF EXISTS `architect_reviews`;
CREATE TABLE `architect_reviews` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `message_id` VARCHAR(255) NOT NULL,
  `score` INT NOT NULL,
  `feedback` JSON,
  `suggestions` JSON,
  `critical_issues` JSON,
  `approved` LONGTEXT,
  `created_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `architect_reviews` ADD CONSTRAINT `fk_architect_reviews_message_id` FOREIGN KEY (`message_id`) REFERENCES `chat_messages`(`id`);

SET FOREIGN_KEY_CHECKS = 1;

-- Data for users
INSERT INTO `users` (`id`, `username`, `password`, `email`, `first_name`, `last_name`, `profile_image_url`, `created_at`, `updated_at`) VALUES ('51418664', NULL, NULL, 'niraj.test17@outlook.com', 'niraj', 'test17', NULL, '"2025-12-16T07:18:07.150Z"', '"2025-12-16T07:18:07.150Z"');
INSERT INTO `users` (`id`, `username`, `password`, `email`, `first_name`, `last_name`, `profile_image_url`, `created_at`, `updated_at`) VALUES ('cdc878db-ad04-4d1e-89b2-5fd5c6f8e319', NULL, '$2b$10$G80w4LX3u80N5ks1LEdIKe.2Vr6aspJGaWjn1ZQDr2wYh2tBVxkPu', 'nirajsachan1982@gmail.com', 'Niraj', 'Sachan', NULL, '"2025-12-16T07:35:00.264Z"', '"2025-12-16T07:35:00.264Z"');

-- Data for sessions
INSERT INTO `sessions` (`sid`, `sess`, `expire`) VALUES ('8-xAAsvy4ynbHurF94odIl1etwNucep8', '{"cookie":{"path":"/","secure":false,"expires":"2025-12-23T07:35:00.268Z","httpOnly":true,"sameSite":"lax","originalMaxAge":604800000},"userId":"cdc878db-ad04-4d1e-89b2-5fd5c6f8e319","replit.com":{"code_verifier":"2BjIb6J5aOioY__k-cCxghyf7Q9YVnIZEBugOfKrZaU"}}', '"2025-12-23T10:28:04.000Z"');

-- Data for projects
INSERT INTO `projects` (`id`, `user_id`, `name`, `description`, `language`, `created_at`, `updated_at`) VALUES ('0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', NULL, 'todo', 'Created by AI Code Assistant', NULL, '"2025-12-15T17:59:27.707Z"', '"2025-12-16T06:05:16.376Z"');
INSERT INTO `projects` (`id`, `user_id`, `name`, `description`, `language`, `created_at`, `updated_at`) VALUES ('b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', NULL, 'new-project', 'Modern React application with TypeScript, Vite, and TailwindCSS. Perfect for building interactive web applications.', 'React', '"2025-12-16T08:11:05.296Z"', '"2025-12-16T08:13:51.392Z"');
INSERT INTO `projects` (`id`, `user_id`, `name`, `description`, `language`, `created_at`, `updated_at`) VALUES ('2cf8b9e7-153f-41f4-a189-de3c1e7256d7', NULL, 'user', 'Complete full-stack application with React frontend, Express backend, and PostgreSQL database.', 'React', '"2025-12-16T10:08:10.161Z"', '"2025-12-16T10:08:39.151Z"');

-- Data for files
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('0a54a39b-4126-49ee-b1eb-b5e56495ea80', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'package.json', '{
  "name": "express-todo-api",
  "version": "1.0.0",
  "description": "A simple Express.js REST API for a todo list",
  "main": "dist/index.js",
  "scripts": {
    "start": "node dist/index.js",
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "express": "^4.19.2"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^20.12.12",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.4.5"
  }
}', 'json', '"2025-12-16T06:05:24.795Z"', '"2025-12-16T06:05:24.795Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('1e48c081-c488-4ac4-8e1b-f3ebb87c87a5', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'tsconfig.json', '{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "rootDir": "./src",
    "outDir": "./dist",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules"]
}', 'json', '"2025-12-16T06:05:24.800Z"', '"2025-12-16T06:05:24.800Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('5f6ee358-4e37-41b9-b0f9-2f2fbf01af32', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'src/types.ts', 'export interface Todo {
  id: number;
  title: string;
  completed: boolean;
}', 'typescript', '"2025-12-16T06:05:24.803Z"', '"2025-12-16T06:05:24.803Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('2f86492a-19bb-48fa-b9e4-1634f7db3f57', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'src/index.ts', 'import express, { Request, Response } from ''express'';
import { Todo } from ''./types'';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// In-memory data store for todos
let todos: Todo[] = [];
let nextId = 1;

// GET all todos
app.get(''/todos'', (req: Request, res: Response) => {
  res.status(200).json(todos);
});

// GET a single todo by ID
app.get(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id);

  if (todo) {
    res.status(200).json(todo);
  } else {
    res.status(404).json({ message: ''Todo not found'' });
  }
});

// POST a new todo
app.post(''/todos'', (req: Request, res: Response) => {
  const { title } = req.body;

  if (!title || typeof title !== ''string'') {
    return res.status(400).json({ message: ''Title is required and must be a string'' });
  }

  const newTodo: Todo = {
    id: nextId++,
    title,
    completed: false
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// PUT (update) an existing todo by ID
app.put(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { title, completed } = req.body;

  const todoIndex = todos.findIndex(t => t.id === id);

  if (todoIndex === -1) {
    return res.status(404).json({ message: ''Todo not found'' });
  }

  // Validate input
  if (title !== undefined && typeof title !== ''string'') {
    return res.status(400).json({ message: ''Title must be a string if provided'' });
  }
  if (completed !== undefined && typeof completed !== ''boolean'') {
    return res.status(400).json({ message: ''Completed must be a boolean if provided'' });
  }

  // Update the todo
  todos[todoIndex] = {
    ...todos[todoIndex],
    title: title !== undefined ? title : todos[todoIndex].title,
    completed: completed !== undefined ? completed : todos[todoIndex].completed
  };

  res.status(200).json(todos[todoIndex]);
});

// DELETE a todo by ID
app.delete(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const initialLength = todos.length;
  todos = todos.filter(t => t.id !== id);

  if (todos.length < initialLength) {
    res.status(204).send(); // No content to send back, indicates success
  } else {
    res.status(404).json({ message: ''Todo not found'' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});', 'typescript', '"2025-12-16T06:05:24.807Z"', '"2025-12-16T06:05:24.807Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('c8a15ad7-7147-4287-84ab-c4aa46436b3e', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'hello.py', 'print("Hello World")', 'python', '"2025-12-16T06:25:15.895Z"', '"2025-12-16T06:28:17.117Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('7407db38-355b-4bea-902e-03b2afe1b65d', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'long_running_loop.py', 'import time

print("Starting long-running loop. Press Ctrl+C to stop.")

counter = 0
try:
    while True:
        print(f"Loop iteration: {counter}")
        counter += 1
        time.sleep(1) # Wait for 1 second
except KeyboardInterrupt:
    print("\nLoop stopped by user (Ctrl+C).")', 'python', '"2025-12-16T06:30:33.504Z"', '"2025-12-16T06:30:33.504Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('ce764b13-0343-4b15-b74a-bc6cd8a052f6', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'src/public/index.html', '<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simple Todo App</title>
    <link rel="stylesheet" href="/style.css">
</head>
<body>
    <div class="container">
        <h1>My Todo List</h1>

        <form id="add-todo-form">
            <input type="text" id="new-todo-title" placeholder="Add a new todo" required>
            <button type="submit">Add Todo</button>
        </form>

        <ul id="todo-list">
            <!-- Todos will be loaded here by JavaScript -->
        </ul>
    </div>

    <script src="/script.js"></script>
</body>
</html>', 'html', '"2025-12-16T07:57:37.538Z"', '"2025-12-16T07:57:37.538Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('95b7f58d-d94d-4a05-a80c-7e6e3c8c735d', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'src/public/style.css', 'body {
    font-family: Arial, sans-serif;
    background-color: #f4f4f4;
    margin: 0;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    min-height: 100vh;
    padding-top: 50px;
}

.container {
    background-color: #fff;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 500px;
}

h1 {
    text-align: center;
    color: #333;
    margin-bottom: 25px;
}

#add-todo-form {
    display: flex;
    margin-bottom: 20px;
}

#new-todo-title {
    flex-grow: 1;
    padding: 10px 15px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 16px;
    margin-right: 10px;
}

#add-todo-form button {
    padding: 10px 20px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
}

#add-todo-form button:hover {
    background-color: #0056b3;
}

#todo-list {
    list-style: none;
    padding: 0;
}

#todo-list li {
    background-color: #f9f9f9;
    border: 1px solid #eee;
    padding: 15px;
    margin-bottom: 10px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background-color 0.2s ease;
}

#todo-list li.completed {
    background-color: #e6ffe6;
    text-decoration: line-through;
    color: #888;
}

#todo-list li span {
    flex-grow: 1;
    margin-right: 10px;
    cursor: pointer; /* To indicate it''s clickable for toggle */
}

#todo-list li button {
    background-color: #dc3545;
    color: white;
    border: none;
    padding: 8px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    margin-left: 5px;
}

#todo-list li button:hover {
    background-color: #c82333;
}

#todo-list li .edit-input {
    flex-grow: 1;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    margin-right: 10px;
}

#todo-list li .edit-buttons button {
    background-color: #28a745;
    margin-left: 5px;
}

#todo-list li .edit-buttons button:hover {
    background-color: #218838;
}

#todo-list li .edit-buttons button.cancel {
    background-color: #6c757d;
}
#todo-list li .edit-buttons button.cancel:hover {
    background-color: #5a6268;
}', 'css', '"2025-12-16T07:57:37.542Z"', '"2025-12-16T07:57:37.542Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('23492cc0-caae-4094-b7f0-19360ef32f74', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', 'src/public/script.js', 'document.addEventListener(''DOMContentLoaded'', () => {
    const todoList = document.getElementById(''todo-list'');
    const addTodoForm = document.getElementById(''add-todo-form'');
    const newTodoTitleInput = document.getElementById(''new-todo-title'');

    const API_BASE_URL = ''/todos''; // Our Express API endpoint

    // --- Utility Functions ---

    async function fetchTodos() {
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const todos = await response.json();
            renderTodos(todos);
        } catch (error) {
            console.error(''Error fetching todos:'', error);
            alert(''Failed to load todos. Please try again.'');
        }
    }

    async function addTodo(title) {
        try {
            const response = await fetch(API_BASE_URL, {
                method: ''POST'',
                headers: {
                    ''Content-Type'': ''application/json'',
                },
                body: JSON.stringify({ title }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            newTodoTitleInput.value = ''''; // Clear input
            fetchTodos(); // Re-fetch and re-render all todos
        } catch (error) {
            console.error(''Error adding todo:'', error);
            alert(`Failed to add todo: ${error.message}`);
        }
    }

    async function updateTodo(id, updates) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: ''PUT'',
                headers: {
                    ''Content-Type'': ''application/json'',
                },
                body: JSON.stringify(updates),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            fetchTodos(); // Re-fetch and re-render all todos
        } catch (error) {
            console.error(''Error updating todo:'', error);
            alert(`Failed to update todo: ${error.message}`);
        }
    }

    async function deleteTodo(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: ''DELETE'',
            });
            if (!response.ok && response.status !== 204) { // 204 No Content is a success for DELETE
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            fetchTodos(); // Re-fetch and re-render all todos
        } catch (error) {
            console.error(''Error deleting todo:'', error);
            alert(`Failed to delete todo: ${error.message}`);
        }
    }

    // --- DOM Manipulation / Rendering ---

    function renderTodos(todos) {
        todoList.innerHTML = ''''; // Clear existing list items
        todos.forEach(todo => {
            const listItem = document.createElement(''li'');
            listItem.dataset.id = todo.id;
            if (todo.completed) {
                listItem.classList.add(''completed'');
            }

            const todoTitleSpan = document.createElement(''span'');
            todoTitleSpan.textContent = todo.title;
            todoTitleSpan.addEventListener(''click'', () => toggleTodoCompleted(todo.id, !todo.completed)); // Toggle on click

            const deleteButton = document.createElement(''button'');
            deleteButton.textContent = ''Delete'';
            deleteButton.addEventListener(''click'', () => deleteTodo(todo.id));

            const editButton = document.createElement(''button'');
            editButton.textContent = ''Edit'';
            editButton.style.backgroundColor = ''#ffc107''; // Yellowish color for edit
            editButton.style.color = ''#333'';
            editButton.addEventListener(''click'', () => enableEditMode(listItem, todo.title));


            listItem.append(todoTitleSpan, editButton, deleteButton);
            todoList.appendChild(listItem);
        });
    }

    function enableEditMode(listItem, currentTitle) {
        const todoId = parseInt(listItem.dataset.id);
        const originalSpan = listItem.querySelector(''span'');
        const originalEditButton = listItem.querySelector(''button:nth-of-type(1)''); // The edit button
        const originalDeleteButton = listItem.querySelector(''button:nth-of-type(2)''); // The delete button

        const editInput = document.createElement(''input'');
        editInput.type = ''text'';
        editInput.value = currentTitle;
        editInput.classList.add(''edit-input'');

        const saveButton = document.createElement(''button'');
        saveButton.textContent = ''Save'';
        saveButton.classList.add(''edit-buttons'');
        saveButton.addEventListener(''click'', async () => {
            const newTitle = editInput.value.trim();
            if (newTitle && newTitle !== currentTitle) {
                await updateTodo(todoId, { title: newTitle });
            } else {
                // If title is empty or unchanged, just exit edit mode
                fetchTodos(); // Re-render to revert
            }
        });

        const cancelButton = document.createElement(''button'');
        cancelButton.textContent = ''Cancel'';
        cancelButton.classList.add(''edit-buttons'', ''cancel'');
        cancelButton.addEventListener(''click'', () => fetchTodos()); // Re-render to revert to original state

        // Replace original elements
        listItem.replaceChild(editInput, originalSpan);
        listItem.replaceChild(saveButton, originalEditButton);
        listItem.replaceChild(cancelButton, originalDeleteButton);

        editInput.focus();
    }


    async function toggleTodoCompleted(id, completed) {
        await updateTodo(id, { completed });
    }

    // --- Event Listeners ---

    addTodoForm.addEventListener(''submit'', (event) => {
        event.preventDefault(); // Prevent default form submission
        const title = newTodoTitleInput.value.trim();
        if (title) {
            addTodo(title);
        }
    });

    // Initial load of todos
    fetchTodos();
});', 'javascript', '"2025-12-16T07:57:37.548Z"', '"2025-12-16T07:57:37.548Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('22d965f9-30a7-45f0-afd5-6e5bce68b4d1', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/index.css', '@tailwind base;
@tailwind components;
@tailwind utilities;', 'css', '"2025-12-16T08:11:05.320Z"', '"2025-12-16T08:11:05.320Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('bc0272c5-723f-496f-a978-7f652089d3f7', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'index.html', '<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>React App</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>', 'html', '"2025-12-16T08:11:05.325Z"', '"2025-12-16T08:11:05.325Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('9da5dc18-3b02-4e61-ae52-9f21e528688f', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/App.css', '/* This file is now empty and can be safely deleted or ignored.
   All styling is handled by Tailwind CSS. */', 'css', '"2025-12-16T08:11:05.323Z"', '"2025-12-16T08:26:52.862Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('74d85116-2e1f-4e9c-bc6e-46338696f7b8', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/main.tsx', 'import React from ''react'';
import ReactDOM from ''react-dom/client'';
import App from ''./App'';
import ''./index.css'';

ReactDOM.createRoot(document.getElementById(''root'')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);', 'typescript', '"2025-12-16T08:11:05.314Z"', '"2025-12-16T08:26:52.867Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('b21362e1-17f1-416d-b0f2-0776dffb0497', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'tailwind.config.js', '/** @type {import(''tailwindcss'').Config} */
export default {
  content: [''./index.html'', ''./src/**/*.{js,ts,jsx,tsx}''],
  theme: {
    extend: {},
  },
  plugins: [],
};', 'javascript', '"2025-12-16T08:11:05.334Z"', '"2025-12-16T08:11:05.334Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('2269b5f7-b284-4285-91aa-d237c4fc2a0d', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'tsconfig.json', '{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": [
      "ES2020",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": [
    "src"
  ],
  "references": [
    {
      "path": "./tsconfig.node.json"
    }
  ]
}', 'json', '"2025-12-16T08:11:05.338Z"', '"2025-12-16T08:11:05.338Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('f2fc31eb-f859-4225-b7ac-a6cac0a8764b', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'vite.config.ts', 'import { defineConfig } from ''vite'';
import react from ''@vitejs/plugin-react'';

export default defineConfig({
  plugins: [react()],
});', 'typescript', '"2025-12-16T08:11:05.342Z"', '"2025-12-16T08:11:05.342Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('ccde09c9-ecb4-404b-902c-d82061c4ec73', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/types/product.ts', 'export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  // Add more properties as needed, e.g., category, stock, etc.
}', 'typescript', '"2025-12-16T08:14:08.903Z"', '"2025-12-16T08:14:08.903Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('e0825039-e681-477e-9feb-388bff3a8f5b', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/data/products.ts', 'import { Product } from ''../types/product'';

export const mockProducts: Product[] = [
  {
    id: ''prod-001'',
    name: ''Elegant Smartwatch'',
    description: ''A stylish smartwatch with advanced health tracking and notifications. Perfect for everyday wear.'',
    price: 199.99,
    imageUrl: ''https://via.placeholder.com/300x300/1e293b/e2e8f0?text=Smartwatch'',
  },
  {
    id: ''prod-002'',
    name: ''Wireless Noise-Cancelling Headphones'',
    description: ''Immerse yourself in pure sound with these comfortable, noise-cancelling headphones. Long-lasting battery.'',
    price: 249.99,
    imageUrl: ''https://via.placeholder.com/300x300/1e293b/e2e8f0?text=Headphones'',
  },
  {
    id: ''prod-003'',
    name: ''Portable Bluetooth Speaker'',
    description: ''Compact and powerful, this speaker delivers rich audio wherever you go. Waterproof design.'',
    price: 79.99,
    imageUrl: ''https://via.placeholder.com/300x300/1e293b/e2e8f0?text=Speaker'',
  },
];

// For now, let''s just feature the first product on the main page.
export const featuredProduct: Product = mockProducts[0];', 'typescript', '"2025-12-16T08:14:08.907Z"', '"2025-12-16T08:14:08.907Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('c6c121b7-1f53-49f7-a97f-e67761483c6b', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/components/ProductCard.tsx', 'import React from ''react'';
import { Product } from ''../types/product'';

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <div className="bg-slate-800 rounded-lg shadow-xl overflow-hidden max-w-sm mx-auto">
      <img
        src={product.imageUrl}
        alt={product.name}
        className="w-full h-64 object-cover"
      />
      <div className="p-6 space-y-4">
        <h2 className="text-2xl font-bold text-white">{product.name}</h2>
        <p className="text-slate-400 text-sm">{product.description}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="text-3xl font-extrabold text-blue-400">
            ${product.price.toFixed(2)}
          </span>
          <button
            onClick={() => onAddToCart(product.id)}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;', 'typescript', '"2025-12-16T08:14:08.910Z"', '"2025-12-16T08:14:08.910Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('55edb9da-d136-4181-a6f1-bcb793b58487', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'package.json', '{
  "name": "react-app",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.3"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "tailwindcss": "^3.3.2",
    "typescript": "^5.0.0",
    "vite": "^4.3.9"
  }
}', 'json', '"2025-12-16T08:11:05.329Z"', '"2025-12-16T08:26:52.832Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('901babba-4845-45fc-836e-5310a4fa2d4b', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/components/Login.tsx', 'import React, { useState } from ''react'';
import { Link, useNavigate } from ''react-router-dom'';

interface LoginProps {
  onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('''');
  const [password, setPassword] = useState('''');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (!email || !password) {
      alert(''Please enter both email and password.'');
      return;
    }

    // In a real app, you''d send these credentials to a backend for authentication
    console.log(''Attempting to log in with:'', { email, password });

    // Simulate a successful login
    setTimeout(() => {
      alert(''Login successful! Redirecting to home...'');
      onLoginSuccess();
      navigate(''/''); // Redirect to the home page after successful login
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="bg-slate-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-white text-center mb-6">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-slate-300 text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-slate-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800"
          >
            Log In
          </button>
        </form>
        <p className="text-center text-slate-400 mt-6">
          Don''t have an account?{'' ''}
          <Link to="/register" className="text-blue-400 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;', 'typescript', '"2025-12-16T08:26:52.839Z"', '"2025-12-16T08:26:52.839Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('82380c47-0b47-4eb2-8646-2f971075ba65', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/components/Register.tsx', 'import React, { useState } from ''react'';
import { Link, useNavigate } from ''react-router-dom'';

interface RegisterProps {
  onRegisterSuccess: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegisterSuccess }) => {
  const [username, setUsername] = useState('''');
  const [email, setEmail] = useState('''');
  const [password, setPassword] = useState('''');
  const [confirmPassword, setConfirmPassword] = useState('''');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !email || !password || !confirmPassword) {
      alert(''Please fill in all fields.'');
      return;
    }
    if (password !== confirmPassword) {
      alert(''Passwords do not match.'');
      return;
    }

    // In a real app, you''d send this data to a backend for user registration
    console.log(''Attempting to register with:'', { username, email, password });

    // Simulate a successful registration
    setTimeout(() => {
      alert(''Registration successful! Please log in.'');
      onRegisterSuccess(); // This might not be needed if we always redirect to login after register
      navigate(''/login''); // Redirect to login page after successful registration
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="bg-slate-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-white text-center mb-6">Register</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="block text-slate-300 text-sm font-medium mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-slate-300 text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-slate-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-slate-300 text-sm font-medium mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="********"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800"
          >
            Register
          </button>
        </form>
        <p className="text-center text-slate-400 mt-6">
          Already have an account?{'' ''}
          <Link to="/login" className="text-blue-400 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;', 'typescript', '"2025-12-16T08:26:52.843Z"', '"2025-12-16T08:26:52.843Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('905b47d7-35e6-477c-a21e-3355074582c2', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/components/Navbar.tsx', 'import React from ''react'';
import { Link } from ''react-router-dom'';

interface NavbarProps {
  isAuthenticated: boolean;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isAuthenticated, onLogout }) => {
  return (
    <nav className="bg-slate-900 p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-white text-2xl font-bold">
          My Shop
        </Link>
        <div className="space-x-4">
          <Link to="/" className="text-slate-300 hover:text-white transition-colors">
            Home
          </Link>
          {isAuthenticated ? (
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                Login
              </Link>
              <Link to="/register" className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;', 'typescript', '"2025-12-16T08:26:52.848Z"', '"2025-12-16T08:26:52.848Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('ecc0d192-b452-4e0b-bdf4-2c2a51c98812', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/pages/Home.tsx', 'import React, { useState } from ''react'';
import ProductCard from ''../components/ProductCard'';
import { featuredProduct } from ''../data/products'';

const Home: React.FC = () => {
  const [cartItemCount, setCartItemCount] = useState(0);

  const handleAddToCart = (productId: string) => {
    console.log(`Product ${productId} added to cart.`);
    setCartItemCount((prevCount) => prevCount + 1);
    // In a real application, you would manage a more complex cart state (e.g., list of items, quantities)
    // and potentially show a toast notification.
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 min-h-[calc(100vh-64px)]"> {/* Adjust min-height based on navbar height */}
      <header className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold text-white mb-2">
          Our Featured Product
        </h1>
        <p className="text-slate-400 text-lg">
          Explore our latest innovation.
        </p>
        {cartItemCount > 0 && (
          <p className="text-green-400 mt-4 text-xl">
            Items in cart: {cartItemCount}
          </p>
        )}
      </header>
      <main>
        <ProductCard product={featuredProduct} onAddToCart={handleAddToCart} />
      </main>
    </div>
  );
};

export default Home;', 'typescript', '"2025-12-16T08:26:52.852Z"', '"2025-12-16T08:26:52.852Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('fa8f2fdd-0e62-4bb1-baca-b018faeadd3b', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', 'src/App.tsx', 'import { useState } from ''react'';
import { BrowserRouter as Router, Routes, Route, Navigate } from ''react-router-dom'';
import Navbar from ''./components/Navbar'';
import Login from ''./components/Login'';
import Register from ''./components/Register'';
import Home from ''./pages/Home''; // Renamed from App''s previous content

// Removed ''./App.css'' as it was empty and Tailwind is used for styling

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Simulate authentication state

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    // Optionally store token/user info in localStorage
  };

  const handleRegisterSuccess = () => {
    // After successful registration, you might want to automatically log them in or redirect to login.
    // For now, we just acknowledge it. The Register component redirects to login.
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    // Clear any stored tokens/user info
    alert(''Logged out successfully!'');
  };

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
        <Routes>
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/" /> : <Login onLoginSuccess={handleLoginSuccess} />}
          />
          <Route
            path="/register"
            element={isAuthenticated ? <Navigate to="/" /> : <Register onRegisterSuccess={handleRegisterSuccess} />}
          />
          <Route
            path="/"
            element={isAuthenticated ? <Home /> : <Navigate to="/login" />}
          />
          {/* Add a 404 route if desired */}
          {/* <Route path="*" element={<NotFound />} /> */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;', 'typescript', '"2025-12-16T08:11:05.310Z"', '"2025-12-16T08:26:52.856Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('516f3ca1-67e0-4e94-88c4-591cece5de07', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'client/src/App.tsx', 'import { useState, useEffect } from ''react'';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('''');

  useEffect(() => {
    fetch(''/api/todos'')
      .then(res => res.json())
      .then(setTodos);
  }, []);

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    const res = await fetch(''/api/todos'', {
      method: ''POST'',
      headers: { ''Content-Type'': ''application/json'' },
      body: JSON.stringify({ title: newTodo })
    });
    const todo = await res.json();
    setTodos([...todos, todo]);
    setNewTodo('''');
  };

  const toggleTodo = async (id: number) => {
    const todo = todos.find(t => t.id === id);
    if (!todo) return;
    await fetch(`/api/todos/${id}`, {
      method: ''PATCH'',
      headers: { ''Content-Type'': ''application/json'' },
      body: JSON.stringify({ completed: !todo.completed })
    });
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="min-h-screen bg-slate-900 p-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-white mb-6">Todo App</h1>
        <div className="flex gap-2 mb-4">
          <input
            value={newTodo}
            onChange={(e) => setNewTodo(e.target.value)}
            onKeyPress={(e) => e.key === ''Enter'' && addTodo()}
            placeholder="Add a todo..."
            className="flex-1 px-4 py-2 rounded-lg bg-slate-800 text-white border border-slate-700"
          />
          <button
            onClick={addTodo}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Add
          </button>
        </div>
        <ul className="space-y-2">
          {todos.map(todo => (
            <li
              key={todo.id}
              onClick={() => toggleTodo(todo.id)}
              className={`p-3 rounded-lg cursor-pointer transition-colors ${
                todo.completed
                  ? ''bg-green-900/30 text-green-400 line-through''
                  : ''bg-slate-800 text-white hover:bg-slate-700''
              }`}
            >
              {todo.title}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;', 'typescript', '"2025-12-16T10:08:10.165Z"', '"2025-12-16T10:08:10.165Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('59dec7c8-07c5-499c-8761-22c00758d036', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'package.json', '{
  "name": "fullstack-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "tsx watch server/index.ts",
    "dev:client": "cd client && npm run dev"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.2",
    "@types/express": "^4.17.17",
    "@types/jsonwebtoken": "^9.0.2",
    "@types/node": "^20.4.2",
    "concurrently": "^8.2.0",
    "tsx": "^3.12.7",
    "typescript": "^5.1.6"
  }
}', 'json', '"2025-12-16T10:08:10.170Z"', '"2025-12-16T10:09:10.894Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('7338f345-bef6-4b83-8a3b-720e2ce6517e', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'server/types.ts', '// server/types.ts

export interface User {
  id: number;
  username: string;
  passwordHash: string;
}

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  userId: number; // Link todo to a user
}

// Extend the Express Request type to include the user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
      };
    }
  }
}', 'typescript', '"2025-12-16T10:09:10.902Z"', '"2025-12-16T10:09:10.902Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('0ca981be-67c0-42fb-94a8-251cdb6d7531', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'server/authMiddleware.ts', '// server/authMiddleware.ts
import { Request, Response, NextFunction } from ''express'';
import jwt from ''jsonwebtoken'';

const JWT_SECRET = process.env.JWT_SECRET || ''supersecretjwtkey''; // Use environment variable in production!

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: ''No token provided'' });
  }

  const token = authHeader.split('' '')[1]; // Expects "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ message: ''Token format is "Bearer TOKEN"'' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; username: string };
    req.user = decoded; // Attach user info to the request
    next();
  } catch (error) {
    console.error(''JWT verification error:'', error);
    return res.status(403).json({ message: ''Invalid or expired token'' });
  }
};', 'typescript', '"2025-12-16T10:09:10.905Z"', '"2025-12-16T10:09:10.905Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('8e86e023-a5e1-458d-8cac-904a70e40dfe', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'server/index.ts', 'import express from ''express'';
import bcrypt from ''bcryptjs'';
import jwt from ''jsonwebtoken'';
import { User, Todo } from ''./types'';
import { authMiddleware } from ''./authMiddleware'';

const app = express();
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || ''supersecretjwtkey''; // Use environment variable in production!

// In-memory "database" for users and todos
let users: User[] = [];
let todos: Todo[] = [
  { id: 1, title: ''Learn TypeScript'', completed: true, userId: 0 }, // userId 0 for a default user if needed, or remove
  { id: 2, title: ''Build a full-stack app'', completed: false, userId: 0 }
];
let nextTodoId = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;
let nextUserId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;


// --- Authentication Routes ---

app.post(''/api/register'', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: ''Username and password are required'' });
  }

  if (users.some(u => u.username === username)) {
    return res.status(409).json({ message: ''Username already exists'' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser: User = {
    id: nextUserId++,
    username,
    passwordHash
  };
  users.push(newUser);

  res.status(201).json({ message: ''User registered successfully'', user: { id: newUser.id, username: newUser.username } });
});

app.post(''/api/login'', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: ''Username and password are required'' });
  }

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(401).json({ message: ''Invalid credentials'' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return res.status(401).json({ message: ''Invalid credentials'' });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: ''1h'' });
  res.json({ message: ''Logged in successfully'', token, user: { id: user.id, username: user.username } });
});


// --- Protected Todo Routes ---
// All routes below this point will require authentication

app.get(''/api/todos'', authMiddleware, (req, res) => {
  // Return todos only for the authenticated user
  const userTodos = todos.filter(t => t.userId === req.user?.id);
  res.json(userTodos);
});

app.post(''/api/todos'', authMiddleware, (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ message: ''Title is required'' });
  }
  const todo: Todo = {
    id: nextTodoId++,
    title,
    completed: false,
    userId: req.user!.id // Assign todo to the authenticated user
  };
  todos.push(todo);
  res.status(201).json(todo);
});

app.patch(''/api/todos/:id'', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id && t.userId === req.user?.id); // Ensure user owns the todo
  if (!todo) {
    return res.status(404).json({ error: ''Todo not found or not authorized'' });
  }
  Object.assign(todo, req.body);
  res.json(todo);
});

app.delete(''/api/todos/:id'', authMiddleware, (req, res) => {
  const initialLength = todos.length;
  todos = todos.filter(t => t.id !== parseInt(req.params.id) || t.userId !== req.user?.id); // Filter out only if user owns it
  if (todos.length === initialLength) {
    // If length hasn''t changed, it means the todo wasn''t found or wasn''t owned by the user
    return res.status(404).json({ error: ''Todo not found or not authorized'' });
  }
  res.status(204).send();
});

app.listen(3001, () => console.log(''Server running on port 3001''));', 'typescript', '"2025-12-16T10:08:10.168Z"', '"2025-12-16T10:09:10.909Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('892daa64-ede5-44fc-be35-d8983263557e', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'client/src/context/AuthContext.tsx', '// client/src/context/AuthContext.tsx
import React, { createContext, useState, useEffect, ReactNode } from ''react'';

interface AuthUser {
  id: number;
  username: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem(''token'');
    const storedUser = localStorage.getItem(''user'');
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored user data:", e);
        localStorage.removeItem(''token'');
        localStorage.removeItem(''user'');
      }
    }
    setIsLoading(false);
  }, []);

  const handleAuthResponse = async (response: Response) => {
    const data = await response.json();
    if (response.ok) {
      setError(null);
      if (data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(''token'', data.token);
        localStorage.setItem(''user'', JSON.stringify(data.user));
      }
      return true;
    } else {
      setError(data.message || ''Authentication failed'');
      return false;
    }
  };

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(''/api/login'', {
        method: ''POST'',
        headers: { ''Content-Type'': ''application/json'' },
        body: JSON.stringify({ username, password })
      });
      return await handleAuthResponse(res);
    } catch (err) {
      setError(''Network error during login'');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(''/api/register'', {
        method: ''POST'',
        headers: { ''Content-Type'': ''application/json'' },
        body: JSON.stringify({ username, password })
      });
      // Registration doesn''t return a token, so we need to log in after
      if (res.ok) {
        setError(null);
        alert(''Registration successful! Please log in.'');
        return true;
      } else {
        const data = await res.json();
        setError(data.message || ''Registration failed'');
        return false;
      }
    } catch (err) {
      setError(''Network error during registration'');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(''token'');
    localStorage.removeItem(''user'');
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
};', 'typescript', '"2025-12-16T10:09:10.913Z"', '"2025-12-16T10:09:10.913Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('e9e4276f-9842-4cb4-a6cc-842b003f6940', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'client/src/hooks/useAuth.ts', '// client/src/hooks/useAuth.ts
import { useContext } from ''react'';
import { AuthContext } from ''../context/AuthContext'';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error(''useAuth must be used within an AuthProvider'');
  }
  return context;
};', 'typescript', '"2025-12-16T10:09:10.916Z"', '"2025-12-16T10:09:10.916Z"');
INSERT INTO `files` (`id`, `project_id`, `path`, `content`, `language`, `created_at`, `updated_at`) VALUES ('ac45b33c-87a3-4e34-8869-258840ad5638', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', 'client/src/components/AuthForm.tsx', '// client/src/components/AuthForm.tsx
import React, { useState } from ''react'';
import { useAuth } from ''../hooks/useAuth'';

const AuthForm: React.FC = () => {
  const [username, setUsername] = useState('''');
  const [password, setPassword] = useState('''');
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, register, isLoading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) {
      const success = await register(username, password);
      if (success) {
        // After successful registration, switch to login form
        setIsRegistering(false);
      }
    } else {
      await login(username, password);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 p-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-slate-800 rounded-lg shadow-xl p-8">
        <h2 className="text-3xl font-bold text-white mb-6 text-center">
          {isRegistering ? ''Register'' : ''Login''}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          {error && <p className="text-red-400 text-center">{error}</p>}
          <button
            type="submit"
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? ''Processing...'' : (isRegistering ? ''Register'' : ''Login'')}
          </button>
        </form>
        <p className="text-center text-slate-400 mt-6">
          {isRegistering ? ''Already have an account?'' : ''Don\''t have an account?''}
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setUsername('''');
              setPassword('''');
            }}
            className="text-blue-400 hover:underline ml-2"
            disabled={isLoading}
          >
            {isRegistering ? ''Login here'' : ''Register here''}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthForm;', 'typescript', '"2025-12-16T10:09:10.920Z"', '"2025-12-16T10:09:10.920Z"');

-- Data for chat_sessions
INSERT INTO `chat_sessions` (`id`, `project_id`, `created_at`) VALUES ('af98a07a-617a-417f-b4b8-3cef888df03c', '0c91edbc-cd4b-4c43-aa97-4d370f1bc6df', '"2025-12-15T17:59:27.821Z"');
INSERT INTO `chat_sessions` (`id`, `project_id`, `created_at`) VALUES ('44460f33-fb4e-4e8c-a663-aa94a4c75473', 'b7b65c5d-08d2-4fe4-9773-7fa14981a3eb', '"2025-12-16T08:11:05.345Z"');
INSERT INTO `chat_sessions` (`id`, `project_id`, `created_at`) VALUES ('91ee6bd2-53a4-45e3-bafd-48a672f94803', '2cf8b9e7-153f-41f4-a189-de3c1e7256d7', '"2025-12-16T10:08:10.172Z"');

-- Data for chat_messages
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('d67f9ac8-2a57-490f-b1ac-5e07a4cffd2b', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'user', 'Create a simple Express.js REST API for a todo list with GET, POST, PUT, DELETE routes', NULL, '"2025-12-16T06:05:16.387Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('1885ef97-c659-4d3d-aac5-d26d0ace9cde', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'assistant', '### package.json

```json
{
  "name": "express-todo-api",
  "version": "1.0.0",
  "description": "A simple Express.js REST API for a todo list",
  "main": "dist/index.js",
  "scripts": {
    "start": "node dist/index.js",
    "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
    "build": "tsc",
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": [],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "express": "^4.19.2"
  },
  "devDependencies": {
    "@types/express": "^4.17.21",
    "@types/node": "^20.12.12",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.4.5"
  }
}
```

### tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "CommonJS",
    "rootDir": "./src",
    "outDir": "./dist",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### src/types.ts

```typescript
export interface Todo {
  id: number;
  title: string;
  completed: boolean;
}
```

### src/index.ts

```typescript
import express, { Request, Response } from ''express'';
import { Todo } from ''./types'';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// In-memory data store for todos
let todos: Todo[] = [];
let nextId = 1;

// GET all todos
app.get(''/todos'', (req: Request, res: Response) => {
  res.status(200).json(todos);
});

// GET a single todo by ID
app.get(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id);

  if (todo) {
    res.status(200).json(todo);
  } else {
    res.status(404).json({ message: ''Todo not found'' });
  }
});

// POST a new todo
app.post(''/todos'', (req: Request, res: Response) => {
  const { title } = req.body;

  if (!title || typeof title !== ''string'') {
    return res.status(400).json({ message: ''Title is required and must be a string'' });
  }

  const newTodo: Todo = {
    id: nextId++,
    title,
    completed: false
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// PUT (update) an existing todo by ID
app.put(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { title, completed } = req.body;

  const todoIndex = todos.findIndex(t => t.id === id);

  if (todoIndex === -1) {
    return res.status(404).json({ message: ''Todo not found'' });
  }

  // Validate input
  if (title !== undefined && typeof title !== ''string'') {
    return res.status(400).json({ message: ''Title must be a string if provided'' });
  }
  if (completed !== undefined && typeof completed !== ''boolean'') {
    return res.status(400).json({ message: ''Completed must be a boolean if provided'' });
  }

  // Update the todo
  todos[todoIndex] = {
    ...todos[todoIndex],
    title: title !== undefined ? title : todos[todoIndex].title,
    completed: completed !== undefined ? completed : todos[todoIndex].completed
  };

  res.status(200).json(todos[todoIndex]);
});

// DELETE a todo by ID
app.delete(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const initialLength = todos.length;
  todos = todos.filter(t => t.id !== id);

  if (todos.length < initialLength) {
    res.status(204).send(); // No content to send back, indicates success
  } else {
    res.status(404).json({ message: ''Todo not found'' });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
```', NULL, '"2025-12-16T06:05:24.757Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('7182958f-d3ab-439c-bf49-6ac200c3022d', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'user', 'Create a Python script that prints Hello World', NULL, '"2025-12-16T06:25:14.012Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('de5d2d25-28dd-4936-b831-43ebe41e756e', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'assistant', '### hello.py

```python
print("Hello World")
```', NULL, '"2025-12-16T06:25:15.882Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('d5fedee2-6b1e-41ec-ab48-9dcedfeab9df', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'user', 'Create a Python script that prints Hello World', NULL, '"2025-12-16T06:28:15.122Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('e3726d59-41a8-44a4-ab27-00510ade5c7d', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'assistant', '### hello.py

```python
print("Hello World")
```', NULL, '"2025-12-16T06:28:17.103Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('26391c02-d150-420f-98a9-fe4b9af61324', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'user', 'Starting long-running loop (use Stop to cancel)', NULL, '"2025-12-16T06:30:29.723Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('0b29abaa-58db-49fc-ad1c-e09e56f1cc47', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'assistant', '### long_running_loop.py

```python
import time

print("Starting long-running loop. Press Ctrl+C to stop.")

counter = 0
try:
    while True:
        print(f"Loop iteration: {counter}")
        counter += 1
        time.sleep(1) # Wait for 1 second
except KeyboardInterrupt:
    print("\nLoop stopped by user (Ctrl+C).")
```', NULL, '"2025-12-16T06:30:33.499Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('f28baaa8-1d6c-4945-9dfa-a40849fb8a4f', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'user', 'i want to build an small app', NULL, '"2025-12-16T07:57:12.680Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('e07adc56-ee2a-4f03-b2ec-f532d20bf010', 'af98a07a-617a-417f-b4b8-3cef888df03c', 'assistant', 'Okay, that''s a great starting point! You currently have an Express.js REST API for a todo list, plus a couple of Python scripts.

When you say "I want to build a small app," it could mean many things. Given your existing Express.js API, a common next step for a "small app" would be to create a **simple web frontend** that interacts with this API. This would allow users to actually see and manage their todos through a browser.

Would you like to build:

1.  **A simple HTML/CSS/JavaScript frontend** that consumes your existing Express.js todo API? (This would make your todo list a complete, interactive web application.)
2.  **A different kind of "small app"** (e.g., a command-line interface for your todo API, or something entirely different in Python/Node.js)?

Assuming you want to build a simple web frontend for your existing todo API, here are the files you''d need. I''ll also update your `src/index.ts` to serve these static files.

### src/public/index.html

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simple Todo App</title>
    <link rel="stylesheet" href="/style.css">
</head>
<body>
    <div class="container">
        <h1>My Todo List</h1>

        <form id="add-todo-form">
            <input type="text" id="new-todo-title" placeholder="Add a new todo" required>
            <button type="submit">Add Todo</button>
        </form>

        <ul id="todo-list">
            <!-- Todos will be loaded here by JavaScript -->
        </ul>
    </div>

    <script src="/script.js"></script>
</body>
</html>
```

### src/public/style.css

```css
body {
    font-family: Arial, sans-serif;
    background-color: #f4f4f4;
    margin: 0;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    min-height: 100vh;
    padding-top: 50px;
}

.container {
    background-color: #fff;
    padding: 30px;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    width: 100%;
    max-width: 500px;
}

h1 {
    text-align: center;
    color: #333;
    margin-bottom: 25px;
}

#add-todo-form {
    display: flex;
    margin-bottom: 20px;
}

#new-todo-title {
    flex-grow: 1;
    padding: 10px 15px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 16px;
    margin-right: 10px;
}

#add-todo-form button {
    padding: 10px 20px;
    background-color: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 16px;
}

#add-todo-form button:hover {
    background-color: #0056b3;
}

#todo-list {
    list-style: none;
    padding: 0;
}

#todo-list li {
    background-color: #f9f9f9;
    border: 1px solid #eee;
    padding: 15px;
    margin-bottom: 10px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: background-color 0.2s ease;
}

#todo-list li.completed {
    background-color: #e6ffe6;
    text-decoration: line-through;
    color: #888;
}

#todo-list li span {
    flex-grow: 1;
    margin-right: 10px;
    cursor: pointer; /* To indicate it''s clickable for toggle */
}

#todo-list li button {
    background-color: #dc3545;
    color: white;
    border: none;
    padding: 8px 12px;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    margin-left: 5px;
}

#todo-list li button:hover {
    background-color: #c82333;
}

#todo-list li .edit-input {
    flex-grow: 1;
    padding: 8px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 14px;
    margin-right: 10px;
}

#todo-list li .edit-buttons button {
    background-color: #28a745;
    margin-left: 5px;
}

#todo-list li .edit-buttons button:hover {
    background-color: #218838;
}

#todo-list li .edit-buttons button.cancel {
    background-color: #6c757d;
}
#todo-list li .edit-buttons button.cancel:hover {
    background-color: #5a6268;
}

```

### src/public/script.js

```javascript
document.addEventListener(''DOMContentLoaded'', () => {
    const todoList = document.getElementById(''todo-list'');
    const addTodoForm = document.getElementById(''add-todo-form'');
    const newTodoTitleInput = document.getElementById(''new-todo-title'');

    const API_BASE_URL = ''/todos''; // Our Express API endpoint

    // --- Utility Functions ---

    async function fetchTodos() {
        try {
            const response = await fetch(API_BASE_URL);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const todos = await response.json();
            renderTodos(todos);
        } catch (error) {
            console.error(''Error fetching todos:'', error);
            alert(''Failed to load todos. Please try again.'');
        }
    }

    async function addTodo(title) {
        try {
            const response = await fetch(API_BASE_URL, {
                method: ''POST'',
                headers: {
                    ''Content-Type'': ''application/json'',
                },
                body: JSON.stringify({ title }),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            newTodoTitleInput.value = ''''; // Clear input
            fetchTodos(); // Re-fetch and re-render all todos
        } catch (error) {
            console.error(''Error adding todo:'', error);
            alert(`Failed to add todo: ${error.message}`);
        }
    }

    async function updateTodo(id, updates) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: ''PUT'',
                headers: {
                    ''Content-Type'': ''application/json'',
                },
                body: JSON.stringify(updates),
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            fetchTodos(); // Re-fetch and re-render all todos
        } catch (error) {
            console.error(''Error updating todo:'', error);
            alert(`Failed to update todo: ${error.message}`);
        }
    }

    async function deleteTodo(id) {
        try {
            const response = await fetch(`${API_BASE_URL}/${id}`, {
                method: ''DELETE'',
            });
            if (!response.ok && response.status !== 204) { // 204 No Content is a success for DELETE
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            fetchTodos(); // Re-fetch and re-render all todos
        } catch (error) {
            console.error(''Error deleting todo:'', error);
            alert(`Failed to delete todo: ${error.message}`);
        }
    }

    // --- DOM Manipulation / Rendering ---

    function renderTodos(todos) {
        todoList.innerHTML = ''''; // Clear existing list items
        todos.forEach(todo => {
            const listItem = document.createElement(''li'');
            listItem.dataset.id = todo.id;
            if (todo.completed) {
                listItem.classList.add(''completed'');
            }

            const todoTitleSpan = document.createElement(''span'');
            todoTitleSpan.textContent = todo.title;
            todoTitleSpan.addEventListener(''click'', () => toggleTodoCompleted(todo.id, !todo.completed)); // Toggle on click

            const deleteButton = document.createElement(''button'');
            deleteButton.textContent = ''Delete'';
            deleteButton.addEventListener(''click'', () => deleteTodo(todo.id));

            const editButton = document.createElement(''button'');
            editButton.textContent = ''Edit'';
            editButton.style.backgroundColor = ''#ffc107''; // Yellowish color for edit
            editButton.style.color = ''#333'';
            editButton.addEventListener(''click'', () => enableEditMode(listItem, todo.title));


            listItem.append(todoTitleSpan, editButton, deleteButton);
            todoList.appendChild(listItem);
        });
    }

    function enableEditMode(listItem, currentTitle) {
        const todoId = parseInt(listItem.dataset.id);
        const originalSpan = listItem.querySelector(''span'');
        const originalEditButton = listItem.querySelector(''button:nth-of-type(1)''); // The edit button
        const originalDeleteButton = listItem.querySelector(''button:nth-of-type(2)''); // The delete button

        const editInput = document.createElement(''input'');
        editInput.type = ''text'';
        editInput.value = currentTitle;
        editInput.classList.add(''edit-input'');

        const saveButton = document.createElement(''button'');
        saveButton.textContent = ''Save'';
        saveButton.classList.add(''edit-buttons'');
        saveButton.addEventListener(''click'', async () => {
            const newTitle = editInput.value.trim();
            if (newTitle && newTitle !== currentTitle) {
                await updateTodo(todoId, { title: newTitle });
            } else {
                // If title is empty or unchanged, just exit edit mode
                fetchTodos(); // Re-render to revert
            }
        });

        const cancelButton = document.createElement(''button'');
        cancelButton.textContent = ''Cancel'';
        cancelButton.classList.add(''edit-buttons'', ''cancel'');
        cancelButton.addEventListener(''click'', () => fetchTodos()); // Re-render to revert to original state

        // Replace original elements
        listItem.replaceChild(editInput, originalSpan);
        listItem.replaceChild(saveButton, originalEditButton);
        listItem.replaceChild(cancelButton, originalDeleteButton);

        editInput.focus();
    }


    async function toggleTodoCompleted(id, completed) {
        await updateTodo(id, { completed });
    }

    // --- Event Listeners ---

    addTodoForm.addEventListener(''submit'', (event) => {
        event.preventDefault(); // Prevent default form submission
        const title = newTodoTitleInput.value.trim();
        if (title) {
            addTodo(title);
        }
    });

    // Initial load of todos
    fetchTodos();
});
```

### src/index.ts (MODIFIED)

```typescript
import express, { Request, Response } from ''express'';
import path from ''path''; // Import path module
import { Todo } from ''./types'';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Serve static files from the ''src/public'' directory
app.use(express.static(path.join(__dirname, ''public'')));

// In-memory data store for todos
let todos: Todo[] = [];
let nextId = 1;

// GET all todos
app.get(''/todos'', (req: Request, res: Response) => {
  res.status(200).json(todos);
});

// GET a single todo by ID
app.get(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id);

  if (todo) {
    res.status(200).json(todo);
  } else {
    res.status(404).json({ message: ''Todo not found'' });
  }
});

// POST a new todo
app.post(''/todos'', (req: Request, res: Response) => {
  const { title } = req.body;

  if (!title || typeof title !== ''string'') {
    return res.status(400).json({ message: ''Title is required and must be a string'' });
  }

  const newTodo: Todo = {
    id: nextId++,
    title,
    completed: false
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// PUT (update) an existing todo by ID
app.put(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const { title, completed } = req.body;

  const todoIndex = todos.findIndex(t => t.id === id);

  if (todoIndex === -1) {
    return res.status(404).json({ message: ''Todo not found'' });
  }

  // Validate input
  if (title !== undefined && typeof title !== ''string'') {
    return res.status(400).json({ message: ''Title must be a string if provided'' });
  }
  if (completed !== undefined && typeof completed !== ''boolean'') {
    return res.status(400).json({ message: ''Completed must be a boolean if provided'' });
  }

  // Update the todo
  todos[todoIndex] = {
    ...todos[todoIndex],
    title: title !== undefined ? title : todos[todoIndex].title,
    completed: completed !== undefined ? completed : todos[todoIndex].completed
  };

  res.status(200).json(todos[todoIndex]);
});

// DELETE a todo by ID
app.delete(''/todos/:id'', (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const initialLength = todos.length;
  todos = todos.filter(t => t.id !== id);

  if (todos.length < initialLength) {
    res.status(204).send(); // No content to send back, indicates success
  } else {
    res.status(404).json({ message: ''Todo not found'' });
  }
});

// Serve the index.html for any other requests (e.g., direct access to root)
app.get(''*'', (req: Request, res: Response) => {
    res.sendFile(path.join(__dirname, ''public'', ''index.html''));
});


// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Frontend accessible at http://localhost:${PORT}`);
});
```

---

**To run this small app:**

1.  **Install dependencies:**
    ```bash
    npm install
    ```
2.  **Start the development server:**
    ```bash
    npm run dev
    ```
    (This will use `ts-node-dev` to automatically restart the server when you make changes to `src` files.)
3.  Open your browser and navigate to `http://localhost:3000`.

You should now see a simple todo list web application where you can add, toggle (by clicking the title), edit, and delete todos!', NULL, '"2025-12-16T07:57:37.524Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('8306dfc6-6522-48b1-9dad-b7a3fad62c57', '44460f33-fb4e-4e8c-a663-aa94a4c75473', 'user', 'create a project for my shop product', NULL, '"2025-12-16T08:13:51.417Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('b5abba65-0344-4e85-a205-91f299fd1a5a', '44460f33-fb4e-4e8c-a663-aa94a4c75473', 'assistant', 'Here are the updated and new files for your shop product project. I''ve introduced a `ProductCard` component, mock product data, and a product type definition, then integrated them into `App.tsx`. I''ve also removed the empty `src/App.css` file as Tailwind CSS is sufficient for styling.

### src/types/product.ts

```typescript
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  // Add more properties as needed, e.g., category, stock, etc.
}
```

### src/data/products.ts

```typescript
import { Product } from ''../types/product'';

export const mockProducts: Product[] = [
  {
    id: ''prod-001'',
    name: ''Elegant Smartwatch'',
    description: ''A stylish smartwatch with advanced health tracking and notifications. Perfect for everyday wear.'',
    price: 199.99,
    imageUrl: ''https://via.placeholder.com/300x300/1e293b/e2e8f0?text=Smartwatch'',
  },
  {
    id: ''prod-002'',
    name: ''Wireless Noise-Cancelling Headphones'',
    description: ''Immerse yourself in pure sound with these comfortable, noise-cancelling headphones. Long-lasting battery.'',
    price: 249.99,
    imageUrl: ''https://via.placeholder.com/300x300/1e293b/e2e8f0?text=Headphones'',
  },
  {
    id: ''prod-003'',
    name: ''Portable Bluetooth Speaker'',
    description: ''Compact and powerful, this speaker delivers rich audio wherever you go. Waterproof design.'',
    price: 79.99,
    imageUrl: ''https://via.placeholder.com/300x300/1e293b/e2e8f0?text=Speaker'',
  },
];

// For now, let''s just feature the first product on the main page.
export const featuredProduct: Product = mockProducts[0];
```

### src/components/ProductCard.tsx

```typescript
import React from ''react'';
import { Product } from ''../types/product'';

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart }) => {
  return (
    <div className="bg-slate-800 rounded-lg shadow-xl overflow-hidden max-w-sm mx-auto">
      <img
        src={product.imageUrl}
        alt={product.name}
        className="w-full h-64 object-cover"
      />
      <div className="p-6 space-y-4">
        <h2 className="text-2xl font-bold text-white">{product.name}</h2>
        <p className="text-slate-400 text-sm">{product.description}</p>
        <div className="flex items-center justify-between mt-4">
          <span className="text-3xl font-extrabold text-blue-400">
            ${product.price.toFixed(2)}
          </span>
          <button
            onClick={() => onAddToCart(product.id)}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
```

### src/App.tsx

```typescript
import { useState } from ''react'';
import ProductCard from ''./components/ProductCard'';
import { featuredProduct } from ''./data/products'';
// Removed ''./App.css'' as it was empty and Tailwind is used for styling

function App() {
  const [cartItemCount, setCartItemCount] = useState(0);

  const handleAddToCart = (productId: string) => {
    console.log(`Product ${productId} added to cart.`);
    setCartItemCount((prevCount) => prevCount + 1);
    // In a real application, you would manage a more complex cart state (e.g., list of items, quantities)
    // and potentially show a toast notification.
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex flex-col items-center justify-center p-4">
      <header className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold text-white mb-2">
          Our Featured Product
        </h1>
        <p className="text-slate-400 text-lg">
          Explore our latest innovation.
        </p>
        {cartItemCount > 0 && (
          <p className="text-green-400 mt-4 text-xl">
            Items in cart: {cartItemCount}
          </p>
        )}
      </header>
      <main>
        <ProductCard product={featuredProduct} onAddToCart={handleAddToCart} />
      </main>
    </div>
  );
}

export default App;
```', NULL, '"2025-12-16T08:14:08.897Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('90929287-0a8b-46ae-a7b3-ed241d8bbc78', '44460f33-fb4e-4e8c-a663-aa94a4c75473', 'user', 'login screen and otehr screen are ready to test?', NULL, '"2025-12-16T08:20:57.735Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('e92ebe94-4adc-4dae-8664-849d8623eb47', '44460f33-fb4e-4e8c-a663-aa94a4c75473', 'assistant', 'Based on the current project files, a login screen and other navigation screens are **not yet implemented or ready to test**.

Here''s what the current project provides:

1.  **A basic React application setup:** Using Vite, React, and TypeScript.
2.  **Tailwind CSS integration:** For styling.
3.  **Product data structures:** Defined in `src/types/product.ts` and mock data in `src/data/products.ts`.
4.  **A `ProductCard` component:** (`src/components/ProductCard.tsx`) to display individual product information.
5.  **A main `App` component:** (`src/App.tsx`) that displays a single featured product using the `ProductCard` and includes a very basic cart item count state.

To implement a login screen and "other screens," you would typically need:

*   **Routing:** A library like `react-router-dom` to navigate between different views (e.g., `/login`, `/products`, `/cart`).
*   **Login component:** A dedicated React component for the login form.
*   **Authentication logic:** State management for user authentication status, handling login requests, etc.
*   **Additional screen components:** Components for a product listing page, a cart page, a product detail page, etc.

If you''d like to add these features, please let me know, and I can help you start building them!', NULL, '"2025-12-16T08:21:02.879Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('7e1a20a5-6c5b-4d93-9a17-1726b41515bf', '44460f33-fb4e-4e8c-a663-aa94a4c75473', 'user', 'Create a login screen and registration screen for this React app', NULL, '"2025-12-16T08:26:25.961Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('20dc2ae7-307e-4e5c-9115-ad9cf2dc708f', '44460f33-fb4e-4e8c-a663-aa94a4c75473', 'assistant', 'Okay, let''s add login and registration screens, along with routing, to your project.

This involves:

1.  **Installing `react-router-dom`**: For navigation between pages.
2.  **Creating `Login` and `Register` components**: For the forms.
3.  **Creating a `Home` component**: To display the product content, which will be a protected route.
4.  **Creating a `Navbar` component**: For site navigation.
5.  **Updating `App.tsx`**: To handle routing and basic authentication state.
6.  **Removing `src/App.css`**: As it''s empty and Tailwind CSS is used.

Here are the updated and new files:

### package.json

```json
{
  "name": "react-app",
  "private": true,
  "version": "0.0.1",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.22.3"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@vitejs/plugin-react": "^4.0.0",
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "tailwindcss": "^3.3.2",
    "typescript": "^5.0.0",
    "vite": "^4.3.9"
  }
}
```

### src/components/Login.tsx

```typescript
import React, { useState } from ''react'';
import { Link, useNavigate } from ''react-router-dom'';

interface LoginProps {
  onLoginSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('''');
  const [password, setPassword] = useState('''');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Basic validation
    if (!email || !password) {
      alert(''Please enter both email and password.'');
      return;
    }

    // In a real app, you''d send these credentials to a backend for authentication
    console.log(''Attempting to log in with:'', { email, password });

    // Simulate a successful login
    setTimeout(() => {
      alert(''Login successful! Redirecting to home...'');
      onLoginSuccess();
      navigate(''/''); // Redirect to the home page after successful login
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="bg-slate-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-white text-center mb-6">Login</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email" className="block text-slate-300 text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-slate-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800"
          >
            Log In
          </button>
        </form>
        <p className="text-center text-slate-400 mt-6">
          Don''t have an account?{'' ''}
          <Link to="/register" className="text-blue-400 hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
```

### src/components/Register.tsx

```typescript
import React, { useState } from ''react'';
import { Link, useNavigate } from ''react-router-dom'';

interface RegisterProps {
  onRegisterSuccess: () => void;
}

const Register: React.FC<RegisterProps> = ({ onRegisterSuccess }) => {
  const [username, setUsername] = useState('''');
  const [email, setEmail] = useState('''');
  const [password, setPassword] = useState('''');
  const [confirmPassword, setConfirmPassword] = useState('''');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !email || !password || !confirmPassword) {
      alert(''Please fill in all fields.'');
      return;
    }
    if (password !== confirmPassword) {
      alert(''Passwords do not match.'');
      return;
    }

    // In a real app, you''d send this data to a backend for user registration
    console.log(''Attempting to register with:'', { username, email, password });

    // Simulate a successful registration
    setTimeout(() => {
      alert(''Registration successful! Please log in.'');
      onRegisterSuccess(); // This might not be needed if we always redirect to login after register
      navigate(''/login''); // Redirect to login page after successful registration
    }, 1000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <div className="bg-slate-800 p-8 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-white text-center mb-6">Register</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="username" className="block text-slate-300 text-sm font-medium mb-2">
              Username
            </label>
            <input
              type="text"
              id="username"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-slate-300 text-sm font-medium mb-2">
              Email
            </label>
            <input
              type="email"
              id="email"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="your@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-slate-300 text-sm font-medium mb-2">
              Password
            </label>
            <input
              type="password"
              id="password"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="********"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-slate-300 text-sm font-medium mb-2">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="********"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-slate-800"
          >
            Register
          </button>
        </form>
        <p className="text-center text-slate-400 mt-6">
          Already have an account?{'' ''}
          <Link to="/login" className="text-blue-400 hover:underline">
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
```

### src/components/Navbar.tsx

```typescript
import React from ''react'';
import { Link } from ''react-router-dom'';

interface NavbarProps {
  isAuthenticated: boolean;
  onLogout: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ isAuthenticated, onLogout }) => {
  return (
    <nav className="bg-slate-900 p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-white text-2xl font-bold">
          My Shop
        </Link>
        <div className="space-x-4">
          <Link to="/" className="text-slate-300 hover:text-white transition-colors">
            Home
          </Link>
          {isAuthenticated ? (
            <button
              onClick={onLogout}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors">
                Login
              </Link>
              <Link to="/register" className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
```

### src/pages/Home.tsx

```typescript
import React, { useState } from ''react'';
import ProductCard from ''../components/ProductCard'';
import { featuredProduct } from ''../data/products'';

const Home: React.FC = () => {
  const [cartItemCount, setCartItemCount] = useState(0);

  const handleAddToCart = (productId: string) => {
    console.log(`Product ${productId} added to cart.`);
    setCartItemCount((prevCount) => prevCount + 1);
    // In a real application, you would manage a more complex cart state (e.g., list of items, quantities)
    // and potentially show a toast notification.
  };

  return (
    <div className="flex flex-col items-center justify-center p-4 min-h-[calc(100vh-64px)]"> {/* Adjust min-height based on navbar height */}
      <header className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold text-white mb-2">
          Our Featured Product
        </h1>
        <p className="text-slate-400 text-lg">
          Explore our latest innovation.
        </p>
        {cartItemCount > 0 && (
          <p className="text-green-400 mt-4 text-xl">
            Items in cart: {cartItemCount}
          </p>
        )}
      </header>
      <main>
        <ProductCard product={featuredProduct} onAddToCart={handleAddToCart} />
      </main>
    </div>
  );
};

export default Home;
```

### src/App.tsx

```typescript
import { useState } from ''react'';
import { BrowserRouter as Router, Routes, Route, Navigate } from ''react-router-dom'';
import Navbar from ''./components/Navbar'';
import Login from ''./components/Login'';
import Register from ''./components/Register'';
import Home from ''./pages/Home''; // Renamed from App''s previous content

// Removed ''./App.css'' as it was empty and Tailwind is used for styling

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false); // Simulate authentication state

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    // Optionally store token/user info in localStorage
  };

  const handleRegisterSuccess = () => {
    // After successful registration, you might want to automatically log them in or redirect to login.
    // For now, we just acknowledge it. The Register component redirects to login.
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    // Clear any stored tokens/user info
    alert(''Logged out successfully!'');
  };

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
        <Navbar isAuthenticated={isAuthenticated} onLogout={handleLogout} />
        <Routes>
          <Route
            path="/login"
            element={isAuthenticated ? <Navigate to="/" /> : <Login onLoginSuccess={handleLoginSuccess} />}
          />
          <Route
            path="/register"
            element={isAuthenticated ? <Navigate to="/" /> : <Register onRegisterSuccess={handleRegisterSuccess} />}
          />
          <Route
            path="/"
            element={isAuthenticated ? <Home /> : <Navigate to="/login" />}
          />
          {/* Add a 404 route if desired */}
          {/* <Route path="*" element={<NotFound />} /> */}
        </Routes>
      </div>
    </Router>
  );
}

export default App;
```

### src/App.css

```
/* This file is now empty and can be safely deleted or ignored.
   All styling is handled by Tailwind CSS. */
```

### src/main.tsx

```typescript
import React from ''react'';
import ReactDOM from ''react-dom/client'';
import App from ''./App'';
import ''./index.css'';

ReactDOM.createRoot(document.getElementById(''root'')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**To test this:**

1.  **Install new dependencies:**
    ```bash
    npm install react-router-dom
    # or
    yarn add react-router-dom
    ```
2.  **Run the development server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```
3.  **Navigate your browser to `http://localhost:5173` (or whatever port Vite uses).**

**You will observe:**

*   You will be automatically redirected to the `/login` page because you are not yet authenticated.
*   From the login page, you can:
    *   Enter any email/password (e.g., `test@example.com`/`password`) and click "Log In". This will simulate a successful login and redirect you to the home page (`/`).
    *   Click "Register here" to go to the registration page.
*   From the registration page, you can:
    *   Fill out the details (e.g., `user1`/`user1@example.com`/`pass123`/`pass123`) and click "Register". This will simulate a successful registration and redirect you to the login page (`/login`).
*   Once logged in, you will see the "Our Featured Product" screen. The Navbar will show a "Logout" button.
*   Clicking "Logout" will log you out and redirect you back to the login page.
*   Trying to navigate directly to `/` when not logged in will redirect you to `/login`.
*   Trying to navigate to `/login` or `/register` when already logged in will redirect you to `/`.

This setup provides a basic but functional authentication flow with protected routes. Remember, the authentication logic here is simulated; a real application would involve API calls to a backend.', NULL, '"2025-12-16T08:26:52.823Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('1756279c-9510-400c-ba65-c7aa1d0c073f', '91ee6bd2-53a4-45e3-bafd-48a672f94803', 'user', 'i want to create login page for user', NULL, '"2025-12-16T10:08:39.172Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('90293955-89e4-42e1-ae6e-82a0296712d7', '91ee6bd2-53a4-45e3-bafd-48a672f94803', 'assistant', 'Okay, I will add user authentication (registration, login, JWT-based protection) to your full-stack application.

Here''s a summary of the changes:

**Server-side:**
*   New dependencies: `bcryptjs` (for password hashing) and `jsonwebtoken` (for JWTs).
*   `server/types.ts`: Defines `User` and `Todo` interfaces.
*   `server/authMiddleware.ts`: Middleware to verify JWTs and attach the authenticated user to the request.
*   `server/index.ts`:
    *   Adds in-memory `users` array (for demonstration, a real app would use a database).
    *   Implements `/api/register` endpoint to create new users.
    *   Implements `/api/login` endpoint to authenticate users and issue JWTs.
    *   Applies `authMiddleware` to all `/api/todos` routes.
    *   Modifies todo operations to be user-specific (each user sees and manages only their own todos).

**Client-side:**
*   `client/src/context/AuthContext.tsx`: Manages user authentication state, stores/retrieves JWT from `localStorage`, and provides login/register/logout functions.
*   `client/src/hooks/useAuth.ts`: A custom hook to easily consume the `AuthContext`.
*   `client/src/components/AuthForm.tsx`: A new component for the login/registration UI.
*   `client/src/components/TodoList.tsx`: The original todo list logic, extracted into its own component.
*   `client/src/App.tsx`: Now acts as a wrapper, using `AuthContext` to conditionally render either the `AuthForm` or the `TodoList` component. All `fetch` requests are updated to include the `Authorization` header.

---

### package.json

```json
{
  "name": "fullstack-app",
  "version": "1.0.0",
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:server": "tsx watch server/index.ts",
    "dev:client": "cd client && npm run dev"
  },
  "dependencies": {
    "bcryptjs": "^2.4.3",
    "express": "^4.18.2",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.2",
    "@types/express": "^4.17.17",
    "@types/jsonwebtoken": "^9.0.2",
    "@types/node": "^20.4.2",
    "concurrently": "^8.2.0",
    "tsx": "^3.12.7",
    "typescript": "^5.1.6"
  }
}
```

### server/types.ts

```typescript
// server/types.ts

export interface User {
  id: number;
  username: string;
  passwordHash: string;
}

export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  userId: number; // Link todo to a user
}

// Extend the Express Request type to include the user property
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
      };
    }
  }
}
```

### server/authMiddleware.ts

```typescript
// server/authMiddleware.ts
import { Request, Response, NextFunction } from ''express'';
import jwt from ''jsonwebtoken'';

const JWT_SECRET = process.env.JWT_SECRET || ''supersecretjwtkey''; // Use environment variable in production!

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: ''No token provided'' });
  }

  const token = authHeader.split('' '')[1]; // Expects "Bearer TOKEN"

  if (!token) {
    return res.status(401).json({ message: ''Token format is "Bearer TOKEN"'' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { id: number; username: string };
    req.user = decoded; // Attach user info to the request
    next();
  } catch (error) {
    console.error(''JWT verification error:'', error);
    return res.status(403).json({ message: ''Invalid or expired token'' });
  }
};
```

### server/index.ts

```typescript
import express from ''express'';
import bcrypt from ''bcryptjs'';
import jwt from ''jsonwebtoken'';
import { User, Todo } from ''./types'';
import { authMiddleware } from ''./authMiddleware'';

const app = express();
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || ''supersecretjwtkey''; // Use environment variable in production!

// In-memory "database" for users and todos
let users: User[] = [];
let todos: Todo[] = [
  { id: 1, title: ''Learn TypeScript'', completed: true, userId: 0 }, // userId 0 for a default user if needed, or remove
  { id: 2, title: ''Build a full-stack app'', completed: false, userId: 0 }
];
let nextTodoId = todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1;
let nextUserId = users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1;


// --- Authentication Routes ---

app.post(''/api/register'', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: ''Username and password are required'' });
  }

  if (users.some(u => u.username === username)) {
    return res.status(409).json({ message: ''Username already exists'' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser: User = {
    id: nextUserId++,
    username,
    passwordHash
  };
  users.push(newUser);

  res.status(201).json({ message: ''User registered successfully'', user: { id: newUser.id, username: newUser.username } });
});

app.post(''/api/login'', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: ''Username and password are required'' });
  }

  const user = users.find(u => u.username === username);
  if (!user) {
    return res.status(401).json({ message: ''Invalid credentials'' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return res.status(401).json({ message: ''Invalid credentials'' });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: ''1h'' });
  res.json({ message: ''Logged in successfully'', token, user: { id: user.id, username: user.username } });
});


// --- Protected Todo Routes ---
// All routes below this point will require authentication

app.get(''/api/todos'', authMiddleware, (req, res) => {
  // Return todos only for the authenticated user
  const userTodos = todos.filter(t => t.userId === req.user?.id);
  res.json(userTodos);
});

app.post(''/api/todos'', authMiddleware, (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ message: ''Title is required'' });
  }
  const todo: Todo = {
    id: nextTodoId++,
    title,
    completed: false,
    userId: req.user!.id // Assign todo to the authenticated user
  };
  todos.push(todo);
  res.status(201).json(todo);
});

app.patch(''/api/todos/:id'', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const todo = todos.find(t => t.id === id && t.userId === req.user?.id); // Ensure user owns the todo
  if (!todo) {
    return res.status(404).json({ error: ''Todo not found or not authorized'' });
  }
  Object.assign(todo, req.body);
  res.json(todo);
});

app.delete(''/api/todos/:id'', authMiddleware, (req, res) => {
  const initialLength = todos.length;
  todos = todos.filter(t => t.id !== parseInt(req.params.id) || t.userId !== req.user?.id); // Filter out only if user owns it
  if (todos.length === initialLength) {
    // If length hasn''t changed, it means the todo wasn''t found or wasn''t owned by the user
    return res.status(404).json({ error: ''Todo not found or not authorized'' });
  }
  res.status(204).send();
});

app.listen(3001, () => console.log(''Server running on port 3001''));
```

### client/src/context/AuthContext.tsx

```typescript
// client/src/context/AuthContext.tsx
import React, { createContext, useState, useEffect, ReactNode } from ''react'';

interface AuthUser {
  id: number;
  username: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isLoading: boolean;
  error: string | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem(''token'');
    const storedUser = localStorage.getItem(''user'');
    if (storedToken && storedUser) {
      try {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse stored user data:", e);
        localStorage.removeItem(''token'');
        localStorage.removeItem(''user'');
      }
    }
    setIsLoading(false);
  }, []);

  const handleAuthResponse = async (response: Response) => {
    const data = await response.json();
    if (response.ok) {
      setError(null);
      if (data.token && data.user) {
        setToken(data.token);
        setUser(data.user);
        localStorage.setItem(''token'', data.token);
        localStorage.setItem(''user'', JSON.stringify(data.user));
      }
      return true;
    } else {
      setError(data.message || ''Authentication failed'');
      return false;
    }
  };

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(''/api/login'', {
        method: ''POST'',
        headers: { ''Content-Type'': ''application/json'' },
        body: JSON.stringify({ username, password })
      });
      return await handleAuthResponse(res);
    } catch (err) {
      setError(''Network error during login'');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (username: string, password: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(''/api/register'', {
        method: ''POST'',
        headers: { ''Content-Type'': ''application/json'' },
        body: JSON.stringify({ username, password })
      });
      // Registration doesn''t return a token, so we need to log in after
      if (res.ok) {
        setError(null);
        alert(''Registration successful! Please log in.'');
        return true;
      } else {
        const data = await res.json();
        setError(data.message || ''Registration failed'');
        return false;
      }
    } catch (err) {
      setError(''Network error during registration'');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem(''token'');
    localStorage.removeItem(''user'');
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### client/src/hooks/useAuth.ts

```typescript
// client/src/hooks/useAuth.ts
import { useContext } from ''react'';
import { AuthContext } from ''../context/AuthContext'';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error(''useAuth must be used within an AuthProvider'');
  }
  return context;
};
```

### client/src/components/AuthForm.tsx

```typescript
// client/src/components/AuthForm.tsx
import React, { useState } from ''react'';
import { useAuth } from ''../hooks/useAuth'';

const AuthForm: React.FC = () => {
  const [username, setUsername] = useState('''');
  const [password, setPassword] = useState('''');
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, register, isLoading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isRegistering) {
      const success = await register(username, password);
      if (success) {
        // After successful registration, switch to login form
        setIsRegistering(false);
      }
    } else {
      await login(username, password);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 p-8 flex items-center justify-center">
      <div className="max-w-md w-full bg-slate-800 rounded-lg shadow-xl p-8">
        <h2 className="text-3xl font-bold text-white mb-6 text-center">
          {isRegistering ? ''Register'' : ''Login''}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 rounded-lg bg-slate-700 text-white border border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          {error && <p className="text-red-400 text-center">{error}</p>}
          <button
            type="submit"
            className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            {isLoading ? ''Processing...'' : (isRegistering ? ''Register'' : ''Login'')}
          </button>
        </form>
        <p className="text-center text-slate-400 mt-6">
          {isRegistering ? ''Already have an account?'' : ''Don\''t have an account?''}
          <button
            onClick={() => {
              setIsRegistering(!isRegistering);
              setUsername('''');
              setPassword('''');
            }}
            className="text-blue-400 hover:underline ml-2"
            disabled={isLoading}
          >
            {isRegistering ? ''Login here'' : ''Register here''}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthForm;
```

### client/src/components/TodoList.tsx

```typescript
// client/src/components/TodoList.tsx
import { useState, useEffect } from ''react'';
import { useAuth } from ''../hooks/useAuth'';

interface Todo {
  id: number;
  title: string;
  completed: boolean;
}

function TodoList() {
  const { token, logout } = useAuth();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('''');
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = async () => {
    if (!token) return;
    try {
      const res = await fetch(''/api/todos'', {
        headers: { ''Authorization'': `Bearer ${token}` }
      });
      if (!res.ok) {
        throw new Error(''Failed to fetch todos'');
      }
      const data = await res.json();
      setTodos(data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || ''Error fetching todos'');
    }
  };

  useEffect(() => {
    fetchTodos();
  }, [token]); // Refetch when token changes (login/logout)

  const addTodo = async () => {
    if (!newTodo.trim()) return;
    if (!token) return;

    try {
      const res = await fetch(''/api/todos'', {
        method: ''POST'',
        headers: {
          ''Content-Type'': ''application/json'',
          ''Authorization'': `Bearer ${token}`
        },
        body: JSON.stringify({ title: newTodo })
      });
      if (!res.ok) {
        throw new Error(''Failed to add todo'');
      }
      const todo = await res.json();
      setTodos([...todos, todo]);
      setNewTodo('''');
      setError(null);
    } catch (errError generating response: got status: UNAVAILABLE. {"error":{"code":503,"message":"The model is overloaded. Please try again later.","status":"UNAVAILABLE"}}', NULL, '"2025-12-16T10:09:10.874Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('f1863699-6f4c-43b5-89f2-3fe34b5d8209', '91ee6bd2-53a4-45e3-bafd-48a672f94803', 'user', 'how to test login page?', NULL, '"2025-12-16T10:09:35.535Z"');
INSERT INTO `chat_messages` (`id`, `session_id`, `role`, `content`, `metadata`, `created_at`) VALUES ('d0970eab-3e6e-4362-b8ed-ebeaaf6b1a47', '91ee6bd2-53a4-45e3-bafd-48a672f94803', 'assistant', 'To test the login page and the entire authentication flow, follow these steps:

### 1. Install Dependencies

First, ensure all dependencies for both the server and client are installed.

**From the project root directory:**

```bash
npm install
cd client
npm install
cd ..
```

### 2. Start the Server and Client

**From the project root directory:**

```bash
npm run dev
```

This command will concurrently start the `server` on `http://localhost:3001` and the `client` (Vite dev server) on `http://localhost:5173` (or another available port).

### 3. Access the Application

Open your web browser and navigate to:
`http://localhost:5173`

You should see the `AuthForm` component, prompting you to either register or log in.

### 4. Test Registration

1.  **Click "Register here"**: If you are on the login form, click the "Register here" link at the bottom. The title should change to "Register".
2.  **Enter a Username and Password**:
    *   **Username**: `testuser`
    *   **Password**: `password123`
3.  **Click "Register"**:
    *   You should see an `alert` message: "Registration successful! Please log in."
    *   After dismissing the alert, the form should automatically switch back to the "Login" view.
    *   The username and password fields will be cleared.
4.  **Test Duplicate Registration (Optional)**: Try registering with the same username again. You should receive an error message like "Username already exists".

### 5. Test Login

1.  **Ensure you are on the "Login" form.**
2.  **Enter the registered credentials**:
    *   **Username**: `testuser`
    *   **Password**: `password123`
3.  **Click "Login"**:
    *   If successful, the login form should disappear, and you should now see the "Todo App" with the todo list.
    *   You might initially see an empty list because this is a new user, and the todos are user-specific.
    *   If you enter incorrect credentials, you should see an error message like "Invalid credentials".

### 6. Test Todo Functionality (Post-Login)

1.  **Add a new todo**: Type something into the input field (e.g., "My first todo") and click "Add". The todo should appear in the list.
2.  **Toggle todo completion**: Click on a todo item. It should toggle its `completed` state (strike-through and color change).
3.  **Delete a todo**: Click the "X" button next to a todo. It should be removed from the list.
4.  **Refresh the page**: Refresh your browser. You should remain logged in, and your todos should still be visible, as the JWT is stored in `localStorage`.

### 7. Test Logout

1.  **Click the "Logout" button** at the top of the Todo App.
2.  You should be redirected back to the `AuthForm` (login/register page).
3.  **Refresh the page**: After logging out, refreshing the page should still show the `AuthForm`, confirming that the session was cleared from `localStorage`.

This comprehensive test plan covers the basic user authentication flow and ensures that protected resources (todos) are only accessible after successful login.', NULL, '"2025-12-16T10:09:42.223Z"');

-- Data for architect_reviews
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('56df8c38-2899-45b2-ba0c-0a05ce5dc679', '1885ef97-c659-4d3d-aac5-d26d0ace9cde', 6, '{"security":{"score":5,"feedback":"Basic input validation for `title` and `completed` is a good starting point to prevent some malformed data. However, the API lacks any authentication or authorization, meaning anyone can create, read, update, or delete todos. There''s no use of security-enhancing middleware like Helmet (for setting various HTTP headers), CORS configuration beyond the default, or rate limiting. While `parseInt` on `req.params.id` is generally safe against injection, a more comprehensive approach to input sanitization and validation (e.g., using a library like Joi or Zod) would be beneficial."},"codeQuality":{"score":7,"feedback":"The code is generally clean, readable, and well-structured for its size. TypeScript interfaces are correctly used, and variable names are descriptive. The use of `express.json()` middleware is appropriate. Basic input validation is present. A minor improvement could be adding the radix (e.g., `parseInt(req.params.id, 10)`) to `parseInt` calls for explicit base conversion, though JavaScript often defaults to base 10 for string-number conversions."},"performance":{"score":7,"feedback":"For an in-memory application, performance is inherently fast for the operations defined. The use of `find`, `findIndex`, and `filter` on the `todos` array performs a linear search, which is efficient enough for small datasets but would become a performance bottleneck with a very large number of todos. Since there are no external database calls or complex computations, the current implementation doesn''t introduce any explicit performance issues beyond the limitations of its in-memory nature and linear data access."},"bestPractices":{"score":6,"feedback":"HTTP status codes are largely used correctly (200 OK, 201 Created, 204 No Content, 400 Bad Request, 404 Not Found). The project setup with `package.json` and `tsconfig.json` is standard for a TypeScript Express project, including dev scripts. However, all application logic is contained within a single `index.ts` file. For larger applications, separating routes, controllers, and services/repositories into distinct modules would be a best practice for better organization and scalability. The use of an in-memory data store is acceptable for a simple example but not for a production application."},"maintainability":{"score":6,"feedback":"The code is straightforward and easy to understand as a standalone example. However, all routing and business logic reside in a single file (`index.ts`), which limits maintainability for a growing application. Extending this API with more features or entities would quickly lead to a monolithic file that is hard to navigate and test. The lack of a separate data access layer also makes it difficult to swap out the in-memory store for a persistent database without significant refactoring of the route handlers."}}', '["Implement a persistent data store (e.g., PostgreSQL, MongoDB, SQLite) instead of an in-memory array to prevent data loss on server restarts.","Abstract data access into a separate ''service'' or ''repository'' layer to decouple storage logic from route handlers.","Introduce a validation library (e.g., Joi, Yup, Zod) for more robust and centralized input validation.","Implement authentication and authorization mechanisms (e.g., JWT, session-based) to secure API endpoints.","Add security middleware such as Helmet to set various HTTP headers for improved security, and consider rate limiting.","Structure the application with separate files for routes, controllers/handlers, and potentially services to improve modularity and maintainability.","Add a global error handling middleware to catch unhandled errors and send consistent error responses.","Consider adding a logging library (e.g., Winston, Morgan) for better operational visibility.","Write unit and integration tests for API endpoints and business logic."]', '["The application uses an in-memory data store, meaning all todo data will be lost every time the server restarts. This is unacceptable for any production-ready application.","Lack of authentication and authorization, making the API completely open and insecure for sensitive data or multi-user environments.","No robust error handling beyond basic 400/404 responses; unhandled exceptions could crash the server or expose sensitive information."]', 'false', '"2025-12-16T06:05:45.224Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('775d98d4-80ec-4ae9-9eb6-9363a6bb3831', 'de5d2d25-28dd-4936-b831-43ebe41e756e', 10, '{"security":{"score":10,"feedback":"The code has no external dependencies, user inputs, or complex logic, making it inherently secure and free from common vulnerabilities."},"codeQuality":{"score":10,"feedback":"The code is exceptionally clean, readable, and directly achieves its intended purpose without any unnecessary complexity."},"performance":{"score":10,"feedback":"Execution is instantaneous and highly efficient for its task. Performance is optimal given the simplicity."},"bestPractices":{"score":10,"feedback":"Follows the best practice for a basic ''Hello World'' program by printing directly to standard output. Minimalist and effective."},"maintainability":{"score":10,"feedback":"Extremely maintainable due to its simplicity, clarity, and lack of complexity. No future maintenance issues are foreseeable."}}', '["While perfect for its current scope, for more substantial scripts, consider using a `if __name__ == ''__main__'':` block to define a clear entry point and allow the script to be importable without immediate execution."]', '[]', 'true', '"2025-12-16T06:25:25.302Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('3ce24610-3be5-4b60-ac9e-63059f03c86b', '90293955-89e4-42e1-ae6e-82a0296712d7', 0, '{}', '[]', '["Review failed: {\"error\":{\"code\":503,\"message\":\"The model is overloaded. Please try again later.\",\"status\":\"UNAVAILABLE\"}}"]', 'false', '"2025-12-16T10:09:12.633Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('8c4c78cf-8b02-484d-912d-bcc1dd58bb3d', 'd0970eab-3e6e-4362-b8ed-ebeaaf6b1a47', 0, '{}', '[]', '["Review failed: {\"error\":{\"code\":503,\"message\":\"The model is overloaded. Please try again later.\",\"status\":\"UNAVAILABLE\"}}"]', 'false', '"2025-12-16T10:09:43.476Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('15109aaa-8dda-44bd-8ff4-98c09e39d3dd', 'e3726d59-41a8-44a4-ab27-00510ade5c7d', 10, '{"security":{"score":10,"feedback":"No security vulnerabilities. The code does not handle user input, interact with external systems, or perform any operations that could introduce risks."},"codeQuality":{"score":10,"feedback":"Excellent. The code is concise, perfectly readable, and achieves its objective without any errors or unnecessary complexity."},"performance":{"score":10,"feedback":"Optimal performance for its trivial operation. Executes instantaneously with minimal resource consumption."},"bestPractices":{"score":10,"feedback":"Adheres to Python''s idiomatic way of printing output. It is simple and straightforward."},"maintainability":{"score":10,"feedback":"Highly maintainable. The code is self-explanatory, easy to understand, and requires no complex maintenance or debugging."}}', '["For a more complex script, consider adding a shebang (e.g., ''#!/usr/bin/env python3'') for direct execution and a docstring to explain the script''s purpose (e.g., ''\"\"\"A simple script to print ''Hello World''.\"\"\"''). However, for this specific, minimal example, these additions are not strictly necessary and could add unnecessary verbosity."]', '[]', 'true', '"2025-12-16T06:28:22.083Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('26fa7fd4-3ae3-4353-9dc9-36f527698e4d', '0b29abaa-58db-49fc-ad1c-e09e56f1cc47', 9, '{"security":{"score":10,"feedback":"There are no security concerns as the script does not handle any user input, external data, file operations, or network communication. It''s a self-contained, simple loop."},"codeQuality":{"score":9,"feedback":"The code is exceptionally clear, readable, and concise. Variable naming (`counter`) is descriptive, and basic error handling for `KeyboardInterrupt` is implemented correctly, allowing for graceful termination. F-strings are used effectively for output."},"performance":{"score":9,"feedback":"Performance is intentionally constrained by `time.sleep(1)`, which is the core functionality of this script. The loop itself is highly efficient, with minimal CPU and memory overhead when not sleeping. For its purpose, it performs exactly as expected."},"bestPractices":{"score":8,"feedback":"The script follows good practices for interactive console applications by handling user interruption (`Ctrl+C`) gracefully with a `try-except KeyboardInterrupt` block. It provides clear messages to the user."},"maintainability":{"score":10,"feedback":"The code is extremely easy to understand and maintain due to its simplicity, clear purpose, and minimal lines of code. No complex logic, external dependencies, or intricate structures are involved."}}', '["Consider wrapping the main logic in an `if __name__ == \"__main__\":` block for better module structure, although for this very simple script it''s not strictly necessary.","If the sleep duration might change, consider defining `SLEEP_DURATION = 1` as a constant at the top of the file for easier modification."]', '[]', 'true', '"2025-12-16T06:30:42.512Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('4bec1186-18b1-4170-b817-7246fe5eb12b', 'e07adc56-ee2a-4f03-b2ec-f532d20bf010', 6, '{"security":{"score":4,"feedback":"A critical security concern exists on the backend: user input (specifically the `title` field) is not sanitized before being stored in memory. While the current frontend renders this using `textContent` (mitigating immediate XSS in the browser), storing unsanitized input is a vulnerability. If this data were ever used in a context that interprets HTML or scripts (e.g., `innerHTML`, database storage, or logging), it could lead to Cross-Site Scripting (XSS) or other injection attacks. For a production application, sanitization is essential. Additionally, there is no authentication or authorization, but this is often outside the scope of a ''small app'' demonstration."},"codeQuality":{"score":8,"feedback":"The code is generally clean, well-structured, and easy to read. TypeScript is used effectively on the backend. The frontend JavaScript uses modern async/await syntax and has a logical flow. HTML is semantic and CSS is well-formatted. Minor points for improvement include the frontend''s aggressive re-fetching for every CRUD operation."},"performance":{"score":6,"feedback":"For a small todo application, the performance is acceptable. The in-memory data store on the backend provides very fast responses for CRUD operations. However, the frontend''s pattern of re-fetching the entire list of todos after every add, update, or delete operation is inefficient. For applications with many items or frequent updates, this would cause unnecessary network traffic and potentially slower perceived responsiveness. A more performant approach would be to update the DOM directly or fetch only the affected item."},"bestPractices":{"score":7,"feedback":"The backend Express API follows good RESTful principles, uses appropriate HTTP status codes, and includes basic input type validation. Static file serving and port configuration are handled correctly. On the frontend, `DOMContentLoaded` and `event.preventDefault()` are used. However, the frontend''s approach of re-fetching all todos after every modification (add, update, delete) is not ideal for larger applications, as it can be inefficient and lead to unnecessary network requests. User feedback through `alert()` can be disruptive; a more subtle notification system would improve UX."},"maintainability":{"score":9,"feedback":"The code is highly maintainable. The separation of concerns between HTML, CSS, and JavaScript is clear. The backend is written in TypeScript, which greatly aids maintainability through type safety. Functions and variables are well-named, and the logic is straightforward. The use of constants for API base URL and modular utility functions in JavaScript contributes to its readability and ease of modification. The in-memory data store simplifies understanding for a small example but would need to be replaced with a persistent solution for a production app."}}', '["Implement input sanitization on the Express.js backend for all user-provided data (e.g., `title`) to prevent injection vulnerabilities, even for in-memory storage.","Refactor the frontend JavaScript to update the DOM directly after successful add/update/delete operations instead of re-fetching the entire list. Alternatively, fetch only the modified or newly created item.","Consider a more user-friendly notification system than `alert()` for conveying success or error messages (e.g., an in-page toast notification).","For persistent data, integrate a simple database (e.g., SQLite with `sequelize` or `prisma`, or a JSON file-based database like `lowdb`) instead of the in-memory array.","Improve the `enableEditMode` in `script.js` to either revert DOM changes on cancel or save without a full `fetchTodos()` if no changes were actually made or canceled."]', '["Lack of input sanitization on the backend for user-provided data, posing a potential injection vulnerability (e.g., XSS if `title` is not always handled safely by `textContent` in all display contexts)."]', 'false', '"2025-12-16T07:58:08.139Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('5908c8b6-39f7-4d6a-a5d1-47c41e75bbab', 'b5abba65-0344-4e85-a205-91f299fd1a5a', 9, '{"security":{"score":8,"feedback":"Given the scope of the provided code (client-side display with mock data, no direct user input processing, or external API calls), there are no apparent security vulnerabilities. For a real-world application, secure API interactions and input validation would be crucial, but are outside this snippet''s scope."},"codeQuality":{"score":9,"feedback":"The code demonstrates high quality with clear, readable syntax, consistent naming, and effective use of TypeScript for type safety. React functional components and hooks are used appropriately. The styling with Tailwind CSS is well-integrated and clean."},"performance":{"score":9,"feedback":"The application is very simple, rendering a single product card. Performance is excellent for this use case. React''s `useState` hook is used efficiently for managing a small piece of state. No performance bottlenecks are visible."},"bestPractices":{"score":9,"feedback":"Excellent adherence to best practices including component-based architecture, separation of concerns (types, data, components, app logic), and proper use of props for data flow and event handling. The removal of the unused `App.css` file is a good cleanup. Accessibility is considered with `alt` attributes for images."},"maintainability":{"score":9,"feedback":"The project structure is highly maintainable, with clear separation of types (`product.ts`), data (`products.ts`), and UI components (`ProductCard.tsx`, `App.tsx`). The code is easy to understand, extend, and debug. Comments indicate future expansion points for more complex cart management."}}', '["To expand the application, consider iterating over `mockProducts` in `App.tsx` to display multiple `ProductCard` components, ensuring to use a `key` prop when rendering lists.","Implement a more robust cart state management system, potentially using an array of product IDs or objects, instead of just a count, to track actual items in the cart.","For a larger application, consider global state management (e.g., React Context, Zustand, Redux) for the cart if its state needs to be accessed by many components."]', '[]', 'true', '"2025-12-16T08:14:23.735Z"');
INSERT INTO `architect_reviews` (`id`, `message_id`, `score`, `feedback`, `suggestions`, `critical_issues`, `approved`, `created_at`) VALUES ('23900043-c603-48a0-b7cc-3f21e9929abe', '20dc2ae7-307e-4e5c-9115-ad9cf2dc708f', 8, '{"security":{"score":4,"feedback":"As explicitly stated, the authentication is entirely simulated on the client-side. This is a critical security flaw for any real-world application, as it offers no actual protection against unauthorized access or manipulation. Passwords are handled in plain text (console logs), which is unacceptable for production. While acceptable for a learning demo, it requires a complete overhaul for production use. The suggestion to store tokens in `localStorage` can also lead to XSS vulnerabilities if not handled carefully."},"codeQuality":{"score":9,"feedback":"The code quality is high. It uses TypeScript effectively for type safety, and components are well-structured. The use of functional components with hooks (useState, useNavigate) is standard and clean. JSX is well-formatted, and Tailwind CSS classes are applied consistently."},"performance":{"score":8,"feedback":"Performance for this scale of application is good. It uses standard React practices and `react-router-dom` efficiently. `useState` is used appropriately. There are no obvious performance bottlenecks. The `setTimeout` for simulating API calls is a minor aspect for a demo but would need to be real async calls in production."},"bestPractices":{"score":8,"feedback":"The implementation adheres to good practices for a React application, including clear component separation, proper use of `react-router-dom` for navigation and protected routes, and basic client-side form validation. Accessibility considerations like `htmlFor` for labels are present. The explicit mention of simulated authentication is crucial and good practice for a demo."},"maintainability":{"score":8,"feedback":"The code is highly maintainable due to its clear file structure (components/pages), consistent styling with Tailwind CSS, and the use of TypeScript interfaces for props. Components are single-responsibility, making them easier to understand and modify. For a larger application, managing authentication state with prop drilling could become cumbersome, suggesting a need for Context API or a dedicated state management solution, but for this size, it''s perfectly fine."}}', '["Replace `alert()` calls with a more user-friendly, non-blocking UI feedback mechanism, such as toast notifications (e.g., `react-hot-toast`, `sonner`) or inline form error/success messages.","For robust form validation in a real application, consider using a form library like `react-hook-form` combined with a schema validation library such as `Zod` or `Yup` to handle complex rules and improve user experience.","For larger applications, consider using React Context API or a dedicated state management library (e.g., Zustand, Jotai) to manage the global `isAuthenticated` state and `onLogout` function, to avoid prop drilling.","Implement proper loading states for asynchronous operations (even simulated ones) to enhance user experience.","Abstract the protected route logic into a reusable `ProtectedRoute` component to keep `App.tsx` cleaner if more protected routes are added.","In a real application, implement comprehensive error handling for API calls, displaying meaningful messages to the user."]', '["The authentication mechanism is entirely client-side simulated, making it fundamentally insecure for protecting sensitive data or routes in a production environment. A secure backend is indispensable for handling user authentication, session management, and authorization securely.","There is no server-side validation for user input (e.g., on registration or login). All validation is performed client-side, which can be easily bypassed. Server-side validation is crucial for data integrity and security."]', 'true', '"2025-12-16T08:27:09.185Z"');

