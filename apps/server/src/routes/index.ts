import express, { Router } from "express";
import * as linkController from "../controllers/linkController";
import type { LinkNameParams, LinkIdParams, UpdateLinkBody } from "../controllers/linkController";
import { authenticate, authorize } from "../middleware/auth";
import type { ILink } from "../models/Link";

const router: express.Router = Router();

// Public routes (capture nested paths after name using (*) so :name can include slashes and spaces)
router.get<LinkNameParams>("/go/:name(*)", linkController.redirectLink);

// Protected API routes
router.get("/api/links", authenticate, linkController.getAllLinks);
router.post("/api/links", authenticate, linkController.createLink);
router.get<LinkNameParams>(
  "/api/links/:name",
  authenticate,
  linkController.getLink
);
router.put<LinkIdParams, ILink | { error: string }, UpdateLinkBody>(
  "/api/links/:id",
  authenticate,
  linkController.updateLink
);
router.delete<LinkIdParams>(
  "/api/links/:id",
  authenticate,
  linkController.deleteLink
);

export default router;
