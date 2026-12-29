# Backend API Users Registration

A REST API for registering, listing, updating, and deleting users in MongoDB.

## Overview

The API is built with Express and uses the official MongoDB Node.js driver. It
connects to the `Registers_users_API` database and stores records in the
`users` collection.

## Technology Stack

| Technology          | Purpose                                        |
| --------------------|------------------------------------------------|
| Node.js             | JavaScript runtime                             |
| Express 5           | HTTP server and routing                        |
| MongoDB             | User data storage                              |
| MongoDB Node Driver | Database connection and CRUD operations        |
| dotenv              | Loads database configuration from `Login.env`  |
| CORS                | Enables cross-origin HTTP requests             |

## Project Structure

| Path            | Description                                        |
|-----------------|----------------------------------------------------|
| `server.js`     | Express application and API routes                 |
| `db.js`         | Loads environment settings and connects to MongoDB |
| `Login.env`     | Local database connection configuration            |
| `package.json`  | Dependencies and npm scripts                       |
| `tsconfig.json` | TypeScript compiler settings                       |

## Prerequisites

| Requirement | Version / Notes                           |
|-------------|-------------------------------------------|
| Node.js     | A current LTS release is recommended      |
| npm         | Included with Node.js                     |
| MongoDB     | A reachable MongoDB instance or cluster   |

## Configuration

Create a `Login.env` file in the project root and set the MongoDB connection
string:

```env
DATABASE_URL=mongodb://localhost:27017
```

| Variable       | Required | Description               |
|----------------|----------|---------------------------|
| `DATABASE_URL` | Yes      | MongoDB connection string |

> Keep `Login.env` private and never commit real credentials.

## Installation

```bash
npm install
```

The `postinstall` script attempts to synchronize Prisma skills, but it is
configured not to fail the installation when that command is unavailable.

## Running the API

```bash
npm start
```

The server listens on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint          | Description                                   |
|--------| ------------------| ----------------------------------------------|
| GET    | `/users`          | Returns active users                          |
| GET    | `/users?all=true` | Returns all users, including inactive users   |
| POST   | `/users`          | Creates a user                                |
| PATCH  | `/users/:id`      | Updates a user by MongoDB ObjectId            |
| DELETE | `/users/:id`      | Deletes a user by MongoDB ObjectId            |

### Profile Image

The optional `profileImage` field accepts a base64 string or a data URL:

```json
{
  "profileImage": "data:image/png;base64,iVBORw0KGgo..."
}
```

For raw base64, also send `profileImageContentType`:

```json
{
  "profileImage": "iVBORw0KGgo...",
  "profileImageContentType": "image/png"
}
```

Supported types are PNG, JPEG, GIF, and WebP. The decoded image must be smaller
than 16KB. The server validates the declared type and the file signature, stores
the bytes as BSON `Binary` (BinData), and returns `profileImage` as a data URL
from `GET /users`.

To remove a profile image, send `profileImage: null` in a PATCH request.

### Create a User

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","email":"jane@example.com"}'
```

The API adds `active: true` to a new user automatically.

### List Users

```bash
curl http://localhost:3000/users
```

To return every user:

```bash
curl "http://localhost:3000/users?all=true"
```

### Update a User

```bash
curl -X PATCH http://localhost:3000/users/<object-id> \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Smith"}'
```

To update a profile image:

```bash
curl -X PATCH http://localhost:3000/users/<object-id> \
  -H "Content-Type: application/json" \
  -d '{"profileImage":"data:image/png;base64,iVBORw0KGgo..."}'
```

### Delete a User

```bash
curl -X DELETE http://localhost:3000/users/<object-id>
```

## Response Format

| Operation | Success response                               |
| --------- | ---------------------------------------------- |
| List      | JSON array of user documents                   |
| Create    | JSON message and the inserted MongoDB `userId` |
| Update    | JSON success message                           |
| Delete    | JSON success message                           |

Errors are returned as JSON with an `error` property and an HTTP `500` status.

## Development Notes

- The database name is `Registers_users_API`.
- The collection name is `users`.
- New users receive `active: true`.
- User IDs must be valid MongoDB ObjectIds for PATCH and DELETE requests.