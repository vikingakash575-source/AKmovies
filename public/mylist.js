const movieList = document.getElementById("movie-list");
const movieCount = document.getElementById("movieCount");

// LOAD MY LIST

async function loadMyList() {

    try {

        movieList.textContent = "Loading your movies...";

        // GET WATCHLIST

        const response = await fetch("/api/watchlist/1");

        if (!response.ok) {
            throw new Error("Unable to fetch watchlist");
        }

        const watchlist = await response.json();

        // GET ALL MOVIES

        const movieResponse = await fetch("/api/movies");

        if (!movieResponse.ok) {
            throw new Error("Unable to fetch movies");
        }

        const movies = await movieResponse.json();

        movieList.innerHTML = "";

        let savedCount = 0;

        // CHECK EMPTY LIST

        if (watchlist.length === 0) {

            movieList.innerHTML =
                '<p class="empty-message">Your list is empty. Add some movies!</p>';

            movieCount.textContent = "0 movies saved";

            return;
        }

        // DISPLAY SAVED MOVIES

        for (const item of watchlist) {

            const movie = movies.find(
                m => Number(m.id) === Number(item.movie_id)
            );

            if (!movie) continue;

            savedCount++;

            const card = document.createElement("div");

            card.className = "movie";

            const image = document.createElement("img");
            image.src = movie.poster;
            image.alt = movie.title;

            const title = document.createElement("h3");
            title.textContent = movie.title;

            const genre = document.createElement("p");
            genre.textContent = movie.genre;

            // REMOVE BUTTON

            const removeButton = document.createElement("button");

            removeButton.textContent = "Remove from My List";

            removeButton.onclick = () => {
                removeFromMyList(movie.id);
            };

            card.append(
                image,
                title,
                genre,
                removeButton
            );

            movieList.appendChild(card);

        }

        movieCount.textContent =
            `${savedCount} movies saved`;

        if (savedCount === 0) {
            movieList.innerHTML =
                '<p class="empty-message">No saved movies found.</p>';
        }

    } catch (error) {

        console.error(error);

        movieList.textContent = "Unable to load My List.";

    }

}

// REMOVE MOVIE FROM MY LIST

async function removeFromMyList(movieId) {

    const confirmRemove = confirm(
        "Are you sure you want to remove this movie?"
    );

    if (!confirmRemove) return;

    try {

        const response = await fetch(
            `/api/watchlist/1/${movieId}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to remove movie");
        }

        alert("Movie removed from My List!");

        loadMyList();

    } catch (error) {

        console.error(error);

        alert("Unable to remove movie. Check your API.");

    }

}

// INITIAL LOAD

loadMyList();