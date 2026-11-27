import express from "express"
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "@repo/backend-common/config"
import { middleware } from "./middleware"
import { CreateUserSchema, SigninSchema, CreateRoomSchema } from "@repo/common/types"
const app = express()

app.use(express.json())

app.get("/", (req, res) => {
  res.send("Hello, World!")
})

app.post("/signup", (req, res) => {

  const parsedData = CreateUserSchema.safeParse(req.body);
  if (!parsedData.success) {
    console.log(parsedData.error);
    res.json({
      message: "Incorrect inputs"
    })
    return;
  }
  res.send({
    userId: 1234
  })
})

app.post("/signin", (req, res) => {

   const parsedData = SigninSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.json({
            message: "Incorrect inputs"
        })
        return;
    }
  const userID = 1;
  const token = jwt.sign({
    userID
  }, JWT_SECRET, { expiresIn: "1h" })

  res.send(token)
})

app.post("/create-room", middleware, (req, res) => {

   const parsedData = CreateRoomSchema.safeParse(req.body);
    if (!parsedData.success) {
        res.json({
            message: "Incorrect inputs"
        })
        return;
    }
  // db call

  res.send({
    roomId: 1234
  })
})

const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})