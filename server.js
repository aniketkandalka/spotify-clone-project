import express from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3000;
const __dirname = path.resolve();

app.use(express.static("public"));
app.use("/songs", express.static("songs"));

app.get("/api/songs/:folder", (req, res) => {
    const folderPath = path.join(__dirname, "songs", req.params.folder);

    fs.readdir(folderPath, (err, files) => {
        if (err) return res.json([]);
        res.json(files.filter(f => f.endsWith(".mp3")));
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://127.0.0.1:${PORT}`);
});

 

// 🔹 list all album folders
app.get("/api/albums", (req, res) => {
    const songsDir = path.join(__dirname, "songs");

    fs.readdir(songsDir, { withFileTypes: true }, (err, files) => {
        if (err) return res.json([]);

        const folders = files
            .filter(f => f.isDirectory())
            .map(f => f.name);

        res.json(folders);
    });
});

// node server.js
// http://127.0.0.1:3000


