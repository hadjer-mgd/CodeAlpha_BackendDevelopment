const button = document.getElementById("shortenBtn");
const input = document.getElementById("urlInput");
const result = document.getElementById("result");

button.addEventListener("click", async () => {

    const url = input.value.trim();

    if (!url) {

        alert("Please enter a URL");

        return;

    }

    const response = await fetch("/shorten", {

        method: "POST",

        headers: {

            "Content-Type": "application/json"

        },

        body: JSON.stringify({

            url

        })

    });

    const data = await response.json();

    result.innerHTML = `

        <p>Short URL :</p>

        <a href="${data.shortUrl}" target="_blank">

            ${data.shortUrl}

        </a>

    `;

});