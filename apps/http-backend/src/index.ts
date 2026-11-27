import express from "express"
import jwt from "jsonwebtoken"
import { JWT_SECRET } from "@repo/backend-common/config"
import { middleware } from "./middleware"
import { CreateUserSchema, SigninSchema, CreateRoomSchema } from "@repo/common/types"
import { prisma } from "@repo/db/client"
const app = express()

app.use(express.json())

app.get("/", (req, res) => {
  res.send("Hello, World!")
})

app.post("/signup", async (req, res) => {

  const parsedData = CreateUserSchema.safeParse(req.body);
  if (!parsedData.success) {
    console.log(parsedData.error);
    res.json({
      message: "Incorrect inputs"
    })
    return;
  }

  try {
    const result = await prisma.user.create({
      data: {
        name: parsedData.data?.name,
        email: parsedData.data?.email,
        password: parsedData.data?.password
      }
    })

    res.send({
      status: "success",
      user: result
    })
  } catch (error) {
    console.error("Error creating user:", error);

    res.status(500).json({
      message: "Internal server error" 
    })
  }
})

app.post("/signin", async (req, res) => {

  const parsedData = SigninSchema.safeParse(req.body);
  if (!parsedData.success) {
    res.json({
      message: "Incorrect inputs"
    })
    return;
  }
  const userID = req.body
  const token = jwt.sign({
    userID
  }, JWT_SECRET, { expiresIn: "1h" })

  

  res.json({
    token,
    user: 123
  })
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