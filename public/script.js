const movieList = document.getElementById("movie-list");
const searchInput = document.getElementById("search");

let selectedGenre = "All";

// LOAD MOVIES

async function loadMovies(search = "") {

    try {

        const url = search
            ? `/api/search?q=${encodeURIComponent(search)}`
            : "/api/movies";

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Unable to fetch movies");
        }

        const movies = await response.json();

        movieList.innerHTML = "";

        // FILTER BY GENRE

        const filteredMovies = movies.filter(movie => {

            return selectedGenre === "All" ||
                   movie.genre === selectedGenre;

        });

        if (filteredMovies.length === 0) {
            movieList.textContent = "No movies found.";
            return;
        }

        filteredMovies.forEach(movie => {

            const card = document.createElement("div");

            card.className = "movie";

            const image = document.createElement("img");

            image.src = movie.poster;
            image.alt = movie.title;

            const title = document.createElement("h3");

            title.textContent = movie.title;

            const genre = document.createElement("p");

            genre.textContent = movie.genre;

            const button = document.createElement("button");

            button.textContent = "View Details";

            button.onclick = () => {

             openMovieDetails(movie);
                
            };

            card.append(image, title, genre, button);

            movieList.appendChild(card);

        });

    } catch (error) {

        console.error(error);

        movieList.textContent = "Unable to load movies.";

    }

}

// FILTER GENRE

function filterGenre(genre) {

    selectedGenre = genre;

    loadMovies(searchInput.value);

}

// SEARCH MOVIES

searchInput.addEventListener("input", () => {

    loadMovies(searchInput.value);

});


loadMovies();
// INITIAL LOAD
// OPEN MOVIE DETAILS
let currentMovie = null;

function openMovieDetails(movie) {

    currentMovie = movie;

    document.getElementById("modalPoster").src = movie.poster;
    document.getElementById("modalTitle").textContent = movie.title;
    document.getElementById("modalGenre").textContent = movie.genre;
    document.getElementById("modalDescription").textContent = movie.description;

    document.getElementById("movieModal").style.display = "flex";

    document.getElementById("addToListButton").onclick = () => {
        addToMyList(movie.id);
    };

    // WATCH MOVIE BUTTON

    const watchButton = document.getElementById("watchButton");

watchButton.onclick = function () {

    if (!movie.video_url) {
        alert("Video URL is missing!");
        return;
    }

    const player = document.getElementById("moviePlayer");
    const frame = document.getElementById("movieFrame");

    const url = movie.video_url;

    document.getElementById("videoTitle").textContent =
        movie.title;

    // Hide both players first
    player.style.display = "none";
    frame.style.display = "none";

    player.pause();
    player.removeAttribute("src");
    player.load();

    frame.removeAttribute("src");

    // YOUTUBE
    if (url.includes("youtube.com") ||
        url.includes("youtu.be")) {

        let videoId;

        const parsedUrl = new URL(url);

        if (parsedUrl.hostname.includes("youtu.be")) {
            videoId = parsedUrl.pathname.substring(1);
        } else {
            videoId = parsedUrl.searchParams.get("v");

            if (!videoId && parsedUrl.pathname.includes("/shorts/")) {
                videoId = parsedUrl.pathname.split("/shorts/")[1];
            }
        }

        if (!videoId) {
            alert("Invalid YouTube URL!");
            return;
        }

        frame.src =
            "https://www.youtube.com/embed/" + videoId;

        frame.style.display = "block";
    }

    // INSTAGRAM
    else if (url.includes("instagram.com")) {

        const match = url.match(
            /instagram\.com\/(reel|p)\/([^/?]+)/
        );

        if (!match) {
            alert("Invalid Instagram URL!");
            return;
        }

        frame.src =
            "https://www.instagram.com/" +
            match[1] + "/" + match[2] + "/embed";

        frame.style.display = "block";
    }

    // NORMAL MP4 VIDEO
    else {

        player.src = url;
        player.style.display = "block";

        player.play().catch(error => {
            console.log("Playback error:", error);
        });

    }

    document.getElementById("movieModal").style.display = "none";

    document.getElementById("videoModal").style.display = "flex";

};
}
// CLOSE MOVIE DETAILS

function closeMovieDetails() {
    document.getElementById("movieModal").style.display = "none";
}

// CLOSE VIDEO PLAYER

function closeVideoPlayer() {

    const player = document.getElementById("moviePlayer");
    const frame = document.getElementById("movieFrame");

    player.pause();
    player.removeAttribute("src");
    player.load();

    frame.removeAttribute("src");

    document.getElementById("videoModal").style.display = "none";
}
// FULL SCREEN VIDEO

document.getElementById("fullscreenButton").onclick = function () {

    const player = document.getElementById("moviePlayer");
    const frame = document.getElementById("movieFrame");

    const activePlayer =
        frame.style.display === "block" ? frame : player;

    if (activePlayer.requestFullscreen) {
        activePlayer.requestFullscreen();
    }

};
