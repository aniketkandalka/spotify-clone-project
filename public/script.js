console.log('Lets write javaScript');

let currentSong = new Audio();
let songs;
let currFolder;


function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}

async function getSongs(folder) {
    currFolder = folder;

    // "songs/ncs" → "ncs"
    let folderName = folder.split("/")[1];

    //  backend api call
    let res = await fetch(`/api/songs/${folderName}`);
    songs = await res.json();

    // ui song 
    let songUL = document.querySelector(".songList ul");
    songUL.innerHTML = "";

    for (const song of songs) {
        songUL.innerHTML += `
        <li>
            <img class="invert" src="music.svg">
            <div class="info">
                <div>${song}</div>
                <div>Aniket</div>
            </div>
            <div class="playnow">
                <span>Play Now</span>
                <img class="invert" src="play.svg">
            </div>
        </li>`;
    }

    // click event
    Array.from(songUL.getElementsByTagName("li")).forEach(e => {
        e.addEventListener("click", () => {
            playMusic(e.querySelector(".info").firstElementChild.innerHTML);
        });
    });
}


const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/"+ track)
    // currentSong.src = `/${currFolder}/` + track
    currentSong.src = `/${currFolder}/` + encodeURIComponent(track)

    if (!pause) {
        currentSong.play()
        play.src = "pause.svg"
    }
    document.querySelector(".songinfo").innerHTML = decodeURI(track)
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00"
}


async function displayAlbums() {


    let res = await fetch("/api/albums");
    let albums = await res.json();

    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    for (const folder of albums) {

        // album metadata (optional)
        let title = folder;
        let description = "Playlist";

        // if info.json is present then read
        try {
            let infoRes = await fetch(`/songs/${folder}/info.json`);
            if (infoRes.ok) {
                let info = await infoRes.json();
                title = info.title || folder;
                description = info.description || "Playlist";
            }
        } catch (err) {
            console.log("No info.json for", folder);
        }

        cardContainer.innerHTML += `
        <div data-folder="${folder}" class="card">
            <div class="play">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M5 3L19 12L5 21V3Z" fill="#1db954"/>
                </svg>
            </div>

            <img src="/songs/${folder}/cover.jpg"
                 onerror="this.src='music.svg'">

            <h2>${title}</h2>
            <p>${description}</p>
        </div>`;
    }

    //  card click → load songs
    Array.from(document.getElementsByClassName("card")).forEach(card => {
        card.addEventListener("click", async () => {
            await getSongs(`songs/${card.dataset.folder}`);
            playMusic(songs[0]);
        });
    });
}



async function main() {

    //get the list of all the songs
    await getSongs("songs/ncs")
    playMusic(songs[0], true)

    //display all the albums on the page
    displayAlbums()

    //Attach an event listener to play, next and previous
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "pause.svg"
        }
        else {
            currentSong.pause()
            play.src = "play.svg"
        }


    })

    //listen for timeupdate event
    currentSong.addEventListener("timeupdate", () => {
        currentSong.currentTime, currentSong.duration;
        document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)}/${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
    })

    // Add an event listener to seekbar
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent) / 100
    })

    // Add an event listener for hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0"
    })

    // Add an event listener for close button
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%"
    })

    // Add an event listener to previous and next
    previous.addEventListener("click", () => {
        currentSong.pause()
        console.log("previous clicked")
        let currentTrack = decodeURIComponent(currentSong.src.split("/").pop());
        let index = songs.indexOf(currentTrack);

        if ((index - 1) >= 0) {
            playMusic(songs[index - 1])
        }
    })
    next.addEventListener("click", () => {
        currentSong.pause()
        console.log("next clicked")

        let currentTrack = decodeURIComponent(currentSong.src.split("/").pop());
        let index = songs.indexOf(currentTrack);

        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
    })

    // Add an event to volume 
    document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
        console.log("setting volume to", e.target.value, "/ 100")
        currentSong.volume = parseInt(e.target.value) / 100
    })

    //Load the playlist whenever card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {
        e.addEventListener("click", async item => {
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`)
        })
    })

    // Add event listener to mute the track
    document.querySelector(".volume>img").addEventListener("click", e=>{
        if(e.target.src.includes("volume.svg")){
            e.target.src = e.target.src.replace("volume.svg", "mute.svg") 
            currentSong.volume = 0;
            document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
        }
        else{
            e.target.src = e.target.src.replace("mute.svg","volume.svg")
             currentSong.volume = .1;
             document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
        }
    })
    //Add an event listener auto Play the next song when current end
currentSong.addEventListener("ended", () => {

    let currentTrack = decodeURIComponent(currentSong.src.split("/").pop());
    let index = songs.indexOf(currentTrack);

    //if second song is present the play
    if (index !== -1 && index < songs.length - 1) {
        playMusic(songs[index + 1]);
    }
    // first song play when last song end
    else {
        playMusic(songs[0]);
    }
});


}
main()
