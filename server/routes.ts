import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Authentication routes
  const users = {
    "demop": "demopwd007",
    "admin": "rxadmin"
  };

  app.post("/api/auth/login", async (req, res) => {
    try {
      console.log("Login attempt:", req.body);
      const { username, password } = req.body;

      if (!username || !password) {
        console.log("Missing credentials");
        return res.status(400).json({ message: "Username and password are required" });
      }

      if (users[username as keyof typeof users] === password) {
        console.log("Valid credentials for:", username);
        console.log("Session before:", req.session);
        (req.session as any).user = { username };
        console.log("Session after:", req.session);
        res.json({ success: true, user: { username } });
      } else {
        console.log("Invalid credentials for:", username);
        res.status(401).json({ message: "Invalid credentials" });
      }
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post("/api/auth/logout", async (req, res) => {
    try {
      req.session.destroy((err) => {
        if (err) {
          return res.status(500).json({ message: "Logout failed" });
        }
        res.clearCookie('connect.sid');
        res.json({ success: true });
      });
    } catch (error) {
      res.status(500).json({ message: "Logout failed" });
    }
  });

  app.get("/api/auth/user", async (req, res) => {
    try {
      console.log("Check user session:", req.session);
      const user = (req.session as any).user;
      if (user) {
        res.json({ user });
      } else {
        res.status(401).json({ message: "Not authenticated" });
      }
    } catch (error) {
      console.error("Get user error:", error);
      res.status(500).json({ message: "Failed to get user" });
    }
  });

  // Authentication middleware for protected routes
  const requireAuth = (req: any, res: any, next: any) => {
    if (req.session && (req.session as any).user) {
      next();
    } else {
      res.status(401).json({ message: "Authentication required" });
    }
  };

  // Capabilities
  app.get("/api/capabilities", requireAuth, async (req, res) => {
    try {
      const capabilities = await storage.getCapabilities();
      res.json(capabilities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch capabilities" });
    }
  });

  app.get("/api/capabilities/:id", requireAuth, async (req, res) => {
    try {
      const capability = await storage.getCapability(req.params.id);
      if (!capability) {
        return res.status(404).json({ message: "Capability not found" });
      }
      res.json(capability);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch capability" });
    }
  });

  // Process Flows
  app.get("/api/process-flows", requireAuth, async (req, res) => {
    try {
      const { capabilityId } = req.query;
      const processFlows = capabilityId 
        ? await storage.getProcessFlowsByCapability(capabilityId as string)
        : await storage.getProcessFlows();
      res.json(processFlows);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch process flows" });
    }
  });

  app.get("/api/process-flows/:id", requireAuth, async (req, res) => {
    try {
      const processFlow = await storage.getProcessFlow(req.params.id);
      if (!processFlow) {
        return res.status(404).json({ message: "Process flow not found" });
      }
      res.json(processFlow);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch process flow" });
    }
  });

  // Stories
  app.get("/api/stories", requireAuth, async (req, res) => {
    try {
      const { processFlowId } = req.query;
      const stories = processFlowId
        ? await storage.getStoriesByProcessFlow(processFlowId as string)
        : await storage.getStories();
      res.json(stories);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stories" });
    }
  });

  app.get("/api/stories/:id", requireAuth, async (req, res) => {
    try {
      const story = await storage.getStory(req.params.id);
      if (!story) {
        return res.status(404).json({ message: "Story not found" });
      }
      res.json(story);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch story" });
    }
  });

  // Entities
  app.get("/api/entities", async (req, res) => {
    try {
      const entities = await storage.getEntities();
      res.json(entities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch entities" });
    }
  });

  app.get("/api/entities/:id", async (req, res) => {
    try {
      const entity = await storage.getEntity(req.params.id);
      if (!entity) {
        return res.status(404).json({ message: "Entity not found" });
      }
      res.json(entity);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch entity" });
    }
  });

  // Traceability Matrix
  app.get("/api/traceability", async (req, res) => {
    try {
      const { storyId } = req.query;
      const traceability = storyId
        ? await storage.getTraceabilityByStory(storyId as string)
        : await storage.getTraceabilityMatrix();
      res.json(traceability);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch traceability matrix" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
