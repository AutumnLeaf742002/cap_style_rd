import express, { type Express, type Request, type Response } from 'express';
import "dotenv/config"

const app: Express = express();

const port = process.env.PORT

app.use(express.json())

app.listen(4000, () => {
    console.log(`App listening on port ${port}`)
});

// routes

import authRoutes from "./routes/auth.route.ts"
import seedRoutes from "./routes/seed.route.ts"
import { errorHandler } from './middlewares/error-handler.middleware.ts';

app.use("/api/auth", authRoutes)
app.use("/api/", seedRoutes)

app.use(errorHandler)