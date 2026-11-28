import express from "express"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import { response } from "./response"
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

  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email: parsedData.data?.email },
        { name: parsedData.data?.name }
      ]
    }
  })

  if (existingUser) {
    res.status(400).json({
      message: "User already exists"
    })
    return;
  }

  const hashedPassword = await bcrypt.hash(parsedData.data?.password, 10);

  try {
    const result = await prisma.user.create({
      data: {
        name: parsedData.data?.name,
        email: parsedData.data?.email,
        password: hashedPassword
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

  const verifyPassword = async (plainPassword: string, hashedPassword: string) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  try {
    const result = await prisma.user.findFirst({
      where: {
        name: parsedData.data?.name
      }
    })
    if (!result) {
      res.status(404).json({
        message: "User not found"
      })
      return;
    }

    const isPasswordValid = await verifyPassword(parsedData.data.password, result.password);
    if (!isPasswordValid) {
      res.status(401).json({
        message: "Incorrect credentials"
      })
      return;
    }

    const token = jwt.sign({
      userId: result.id
    }, JWT_SECRET, { expiresIn: "1h" })

    res.send({
      message: "User signed in successfully",
      token,
      data: result
    })
  } catch (error) {
    console.error("Error signing in user:", error);
    res.status(500).json({
      message: "Internal server error"
    })
  }
})

app.post("/create-room", middleware, async (req, res) => {

  const parsedData = CreateRoomSchema.safeParse(req.body);
  if (!parsedData.success) {
    res.json({
      message: "Incorrect inputs"
    })
    return;
  }

  const userId = req.userId;
  if (!userId) {
    res.status(403).json({
      message: "Unauthorized"
    })
    return;
  }

  try {
    const result = await prisma.room.create({
    data: {
      slug: "DRA-" + parsedData.data?.name + "-" + Math.floor(Math.random() * 10000),
      adminId: userId
    }
  })

  response(res, 200, "Room created successfully", result)
  } catch (error) {
    console.error("Error creating room:", error);
    res.status(500).json({
      message: "Internal server error"
    })
  }
})


const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})