const express = require("express");
const multer = require("multer");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
const PORT = 3000;

app.use(cors());

const client = new MongoClient("mongodb://127.0.0.1:27017");

let db;

async function startServer() {
    try {
        await client.connect();

        console.log("✅ MongoDB Connected");

        db = client.db("myDatabase");

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });

    } catch (err) {
        console.log(err);
    }
}

startServer();

const upload = multer({
    storage: multer.memoryStorage()
});

app.post("/upload", upload.single("image"), async (req, res) => {

    try {

        if (!req.file) {
            return res.status(400).json({
                message: "No image selected."
            });
        }

        await db.collection("images").insertOne({

            filename: req.file.originalname,

            contentType: req.file.mimetype,

            image: req.file.buffer,

            uploadedAt: new Date()

        });

        res.json({
            message: "Image Uploaded Successfully"
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Upload Failed"
        });

    }

});

app.get("/images", async (req, res) => {

    try {

        const images = await db.collection("images")
            .find({})
            .sort({ uploadedAt: -1 })
            .toArray();

        res.json(
            images.map(img => ({
                id: img._id.toString(),
                filename: img.filename
            }))
        );

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: "Error"
        });

    }

});

app.get("/image/:id", async (req, res) => {

    try {

        const img = await db.collection("images").findOne({
            _id: new ObjectId(req.params.id)
        });

        if (!img) {
            return res.status(404).send("Image Not Found");
        }

        res.setHeader("Content-Type", img.contentType);

        // MongoDB Binary -> Buffer
        if (Buffer.isBuffer(img.image)) {

            return res.end(img.image);

        }

        if (img.image.buffer) {

            return res.end(img.image.buffer);

        }

        if (img.image.value) {

            return res.end(img.image.value(true));

        }

        res.status(500).send("Unknown Binary Format");

    } catch (err) {

        console.log(err);

        res.status(500).send("Server Error");

    }

});

app.get("/", (req, res) => {

    res.send("API Running");

});