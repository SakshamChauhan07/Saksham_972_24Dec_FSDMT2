# Student CRUD API (Set A – Implementation and Testing)

A RESTful CRUD API built with **Node.js**, **Express**, and **Mongoose** backed by MongoDB.

- **Database:** `studentDB`
- **Collection:** `students`

## Student Schema

| Field    | Type   | Required | Validation                  |
| -------- | ------ | -------- | --------------------------- |
| `name`   | String | Yes      | Trimmed                     |
| `age`    | Number | Yes      | Minimum value of `1`        |
| `course` | String | Yes      | Trimmed                     |
| `branch` | String | Yes      | Trimmed                     |

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later recommended)
- MongoDB running locally on `mongodb://127.0.0.1:27017` **or** a MongoDB Atlas connection string

## Setup & Run

1. Install dependencies:
   ```bash
   npm install
   ```

2. (Optional) Configure environment variables:
   - `PORT` – Defaults to `3000`
   - `MONGO_URI` – Defaults to `mongodb://127.0.0.1:27017/studentDB` (the database name `studentDB` is always enforced via Mongoose's `dbName` option)

   Example in PowerShell (if using MongoDB Atlas):
   ```powershell
   $env:MONGO_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/studentDB"
   npm start
   ```

3. Start the server:
   ```bash
   npm start
   ```

   The server connects to MongoDB first and then listens on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint        | Description                         | Success Status | Error Statuses   |
| ------ | --------------- | ----------------------------------- | -------------- | ---------------- |
| GET    | `/`             | Health check                        | `200 OK`       | —                |
| POST   | `/students`     | Create a new student record         | `201 Created`  | `400`, `500`     |
| GET    | `/students`     | Retrieve all student records        | `200 OK`       | `500`            |
| PUT    | `/students/:id` | Update a student using `$set`       | `200 OK`       | `400`, `404`, `500` |
| DELETE | `/students/:id` | Delete a student by MongoDB `_id`   | `200 OK`       | `400`, `404`, `500` |

## Testing Guide (Postman / Thunder Client)

### 1. Create at least three records (`POST /students`)

Set header `Content-Type: application/json`.

**Record 1:**
```json
{
  "name": "Aarav Sharma",
  "age": 20,
  "course": "B.Tech",
  "branch": "CSE"
}
```

**Record 2:**
```json
{
  "name": "Diya Patel",
  "age": 19,
  "course": "B.Tech",
  "branch": "ECE"
}
```

**Record 3:**
```json
{
  "name": "Rohan Verma",
  "age": 21,
  "course": "B.Tech",
  "branch": "IT"
}
```

- Expected status: **`201 Created`**
- Copy the returned `_id` values for testing PUT and DELETE.

### 2. Get all records (`GET /students`)

- Send `GET http://localhost:3000/students`
- Expected status: **`200 OK`**
- Response contains a JSON array with all inserted student documents.

### 3. Update an existing record (`PUT /students/<_id>`)

```json
{
  "age": 21,
  "branch": "CSE-AI"
}
```

- Expected status: **`200 OK`**
- Response returns the updated student document (`new: true`, `runValidators: true`).

### 4. Delete an existing record (`DELETE /students/<_id>`)

- Send `DELETE http://localhost:3000/students/<_id>`
- Expected status: **`200 OK`**
- Response confirms deletion with `{ "message": "Student deleted successfully", "student": { ... } }`.

### 5. Test invalid and non-existing IDs

- **Invalid ID format** (e.g., `PUT` or `DELETE` `/students/invalid-id-123`):
  - Expected status: **`400 Bad Request`**
  - Response: `{ "error": "Invalid student ID format" }`
- **Valid ObjectId that does not exist** (e.g., `PUT` or `DELETE` `/students/000000000000000000000000`):
  - Expected status: **`404 Not Found`**
  - Response: `{ "error": "Student not found" }`

### 6. Validation error check

- Send `POST /students` with missing required fields or `age: -5`:
  - Expected status: **`400 Bad Request`**
  - Response includes `{ "error": "Validation failed", "details": [...] }`

## GitHub Submission Checklist

Ensure the following files are pushed (and `node_modules/` is **excluded** via `.gitignore`):

- `server.js`
- `package.json`
- `package-lock.json`
- `README.md`
- `.gitignore`
