const express = require("express");
const mysql = require("mysql2/promise");
const dotenv = require("dotenv");
const path = require("path");
dotenv.config();

const app = express();

app.use(express.json());

app.use(express.static(
    path.join(__dirname, "../public")
));

const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 4000),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ssl: {
        minVersion: "TLSv1.2"
    }
});
// Test database
app.get("/api/test", async (req, res) => {
    try {
        await db.query("SELECT 1");
        res.json({
            message: "Database connected successfully!"
        });
    } catch (error) {
        res.status(500).json({
            message: "Database connection failed"
        });
    }
});

// Get movies
app.get("/api/movies", async (req, res) => {
    try {
        const [movies] = await db.query(
            "SELECT * FROM movies"
        );

        res.json(movies);
    } catch (error) {
        res.status(500).json({
            message: "Error loading movies"
        });
    }
});
app.get("/api/search", async (req, res) => {
    try {
        const search = `%${req.query.q || ""}%`;

        const [movies] = await db.query(
            "SELECT * FROM movies WHERE title LIKE ? OR genre LIKE ?",
            [search, search]
        );

        res.json(movies);

    } catch (error) {
        res.status(500).json({
            message: "Search failed"
        });
    }
});
// Add movie to Watchlist
app.post("/api/watchlist", async (req, res) => {
    try {
        const { user_id, movie_id } = req.body;

        if (!user_id || !movie_id) {
            return res.status(400).json({
                message: "User ID and Movie ID are required"
            });
        }

       const [existing] = await db.query(
    "SELECT * FROM watchlist WHERE user_id = ? AND movie_id = ?",
    [user_id, movie_id]
);

if (existing.length > 0) {
    return res.json({
        message: "Movie is already in My List!"
    });
}

await db.query(
    "INSERT INTO watchlist (user_id, movie_id) VALUES (?, ?)",
    [user_id, movie_id]
);

        res.status(201).json({
            message: "Movie added to My List successfully!"
        });

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to add movie"
        });
    }
});


// Get user's Watchlist
app.get("/api/watchlist/:userId", async (req, res) => {
    try {
        const userId = req.params.userId;

        const [movies] = await db.query(
            "SELECT * FROM watchlist WHERE user_id = ?",
            [userId]
        );

        res.json(movies);

    } catch (error) {
        console.log(error);

        res.status(500).json({
            message: "Failed to load watchlist"
        });
    }
});
// Remove movie from Watchlist

app.delete("/api/watchlist/:userId/:movieId", async (req, res) => {

    try {

        const userId = req.params.userId;
        const movieId = req.params.movieId;

        const [result] = await db.query(
            "DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?",
            [userId, movieId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Movie not found in My List"
            });
        }

        res.json({
            message: "Movie removed from My List successfully!"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            message: "Failed to remove movie"
        });

    }

});
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`AKMOVIES running on port ${PORT}`);
});
