import { Injectable, NestMiddleware } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

@Injectable()
export class FetchSiteMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    if (!MUTATING.has(req.method.toUpperCase())) {
      next();
      return;
    }
    const site = req.header("sec-fetch-site");
    if (site && site !== "same-origin" && site !== "none") {
      res.status(403).json({
        error: "cross_site_rejected",
        message: "This action must come from Socion itself.",
      });
      return;
    }
    if (!site) {
      const origin = req.header("origin");
      if (!origin || origin === "null") {
        res.status(403).json({
          error: "origin_required",
          message: "This action must come from Socion itself.",
        });
        return;
      }
    }
    next();
  }
}
