import express from "express";
import { config } from "dotenv";

config();

const port = process.env.PORT || 10000;
const app = express();


app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.get("/", (req, res) => {
    res.send("wellcome to krickbuzz live server");
})

app.listen(port, () => {
    console.log(`Server running on port http://localhost:${port}`);
})