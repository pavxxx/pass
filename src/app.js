require("dotenv").config();
const express = require("express");
const connectDB = require("./config/db");



const app = express();
app.use(express.json());

connectDB();

app.use("/auth", require("./routes/auth.routes"));
app.use("/passwords", require("./routes/password.routes"));

app.listen(process.env.PORT, () =>
  console.log("Server running")
);
