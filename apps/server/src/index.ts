import express from "express";
import cors from "cors";
import morgan from "morgan";
import * as path from "path";
import * as dotenv from "dotenv";
import router from "./routes";

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 3333;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// API Routes
app.use("/", router);

// Serve the React app built files
app.use(express.static(path.join(__dirname, "../../web/dist")));

// Serve the frontend for all other routes except /api and /go
app.get(
  "*",
  (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Skip API and go/ routes
    if (req.path.startsWith("/api") || req.path.startsWith("/go")) {
      return next();
    }

    // For all other routes, serve the React app
    res.sendFile(path.join(__dirname, "../../web/dist/index.html"));
  }
);

// Error handling middleware
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.error(err.stack);
    res.status(500).json({ error: "Something went wrong!" });
  }
);

// Start the server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
  console.log(
    `Go links are available at http://localhost:${port}/go/your-link-name`
  );
});

// sql.js runs in-process with no native handles to close; nothing to do on SIGINT
