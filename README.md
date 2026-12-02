# CodTech Internship – Social Media Feed Build

A basic but functional MERN social feed.

## Features

* Create posts
* View posts (newest first)
* Like / unlike posts
* Add comments
* Delete posts

## Requirements

* Node.js 18+
* npm
* MongoDB local installation or MongoDB Atlas

## Setup

1. Copy `server/.env.example` to `server/.env`.
2. Set `MONGO\_URI` in `server/.env`. For local MongoDB:
`mongodb://127.0.0.1:27017/codtech\_social\_feed`
3. From this project folder, run:

```bash
npm install
npm run install:all
npm run dev
```

4. Open http://localhost:5173

Frontend: Vite on port 5173. Backend: Express on port 5000.

## API

|Method|Route|Description|
|-|-|-|
|GET|`/api/posts`|List posts|
|POST|`/api/posts`|Create a post|
|POST|`/api/posts/:id/like`|Like/unlike|
|POST|`/api/posts/:id/comments`|Add comment|
|DELETE|`/api/posts/:id`|Delete post|
|GET|`/api/health`|API health check|

## Test checklist

* Create a post and refresh the page; it should remain.
* Like/unlike the post.
* Add a comment.
* Delete the post.

## GitHub submission

Create a repository named `codtech-social-media-feed`, upload this folder's contents, and replace `\[YOUR INTERNSHIP ID]` with the ID CodTech assigned to you.

**Internship ID:** CITS9670

## Scope

This is an internship-level demonstration. Authentication, image uploads, moderation, payment, and production security are not included. Likes are tracked using a browser-generated visitor ID, not user accounts. Never commit your `.env` file or database credentials.

