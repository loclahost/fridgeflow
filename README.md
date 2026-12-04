# Simple TODO application

This is a simple TODO application meant for running in a MongoDB and NodeJS environment of choice. Meant for keeping track of your grocery shopping and such.

# Features

- Login with Google
- As many lists as you'd like
- Private lists

# Configuration

## Server

.env containing

- PRODUCTION_HOST The production host
- DEV_HOST The dev host or http://localhost:5173 if not set
- DB_CONNECTION The connection string for your MongoDB instance
- GOOGLE_CLIENT_ID The client id of your google application
- JWT_SECRET The secret to sign your jwt tokens with
- REFRESH_SECRET The secret used to sign the refresh cookie

## Client

.env containing

- VITE_GOOGLE_CLIENT_ID The client id of your google application
