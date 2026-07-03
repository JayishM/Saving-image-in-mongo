const form = document.getElementById("uploadForm");
const gallery = document.getElementById("gallery");

// ================= Upload Image =================
form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const formData = new FormData(form);

    try {

        const response = await fetch("http://localhost:3000/upload", {
            method: "POST",
            body: formData
        });

        const result = await response.json();

        alert(result.message);

        form.reset();

        // Reload gallery after upload
        loadImages();

    }
    catch (err) {

        console.error(err);

        alert("Upload Failed");

    }

});

// ================= Load All Images =================
async function loadImages() {

    try {

        const response = await fetch("http://localhost:3000/images");

        const images = await response.json();

        // Clear gallery before adding images
        gallery.innerHTML = "";

        images.forEach(img => {

            // Create card
            const card = document.createElement("div");
            card.className = "card";

            // Create image
            const image = document.createElement("img");

            image.src = `http://localhost:3000/image/${img.id}`;

            image.alt = img.filename;

            image.className = "photo";

            // Optional filename
            const title = document.createElement("p");
            title.innerText = img.filename;

            card.appendChild(image);
            card.appendChild(title);

            gallery.appendChild(card);

        });

    }
    catch (err) {

        console.error(err);

    }

}

// ================= Initial Load =================
loadImages();