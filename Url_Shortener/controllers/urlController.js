const { nanoid } = require("nanoid");
const db = require("../models/urlModel");

const shortenUrl = (req, res) => {

    const { url } = req.body;

    if (!url) {

        return res.status(400).json({
            message: "URL is required"
        });

    }

    const shortCode = nanoid(6);

    const statement = db.prepare(

        `INSERT INTO urls (original_url, short_code)
         VALUES (?, ?)`

    );

    statement.run(url, shortCode);

    res.json({

        originalUrl: url,

        shortCode: shortCode,

        shortUrl: `http://localhost:3000/${shortCode}`

    });

};

const redirectUrl = (req, res) => {

    const { shortCode } = req.params;

    const statement = db.prepare(

        `SELECT original_url
         FROM urls
         WHERE short_code = ?`

    );

    const result = statement.get(shortCode);

    if (!result) {

        return res.status(404).send("Short URL not found");

    }

    res.redirect(result.original_url);

};

module.exports = {

    shortenUrl,
    redirectUrl

};