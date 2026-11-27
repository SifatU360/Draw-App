import express from "express"
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "./config"
import { middleware } from "./middleware"

const app = express()

app.use(express.json())

app.get("/", (req, res) => {
  res.send("Hello, World!")
})

app.post("/signup", (req, res) => {
  res.send({
    userId: 1234
  })
})

app.post("/signin", (req, res) => {
  const userID = 1;
  const token = jwt.sign({
    userID
  }, JWT_SECRET, { expiresIn: "1h" })

  res.send(token)
})

app.post("/create-room", middleware, (req, res) => {
  // db call

  res.send({
    roomId: 1234
  })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})