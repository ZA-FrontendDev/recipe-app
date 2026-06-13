import express from "express";
import { ENV } from "./config/env.js";
import { db } from "./config/db.js";
import { favoritesTable, usersTable } from "./db/schema.js";
import { and, eq } from "drizzle-orm";
import job from "./config/cron.js";

const app = express();
const PORT = ENV.PORT || 5001;

if (ENV.NODE_ENV === "production") job.start();

app.use(express.json({ limit: "10mb" }));

const normalizeOptionalText = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const normalizedValue = String(value).trim();
  return normalizedValue ? normalizedValue : null;
};

const normalizeRequiredText = (value) => {
  if (value === undefined || value === null) return undefined;

  const normalizedValue = String(value).trim();
  return normalizedValue ? normalizedValue : null;
};

const normalizeDate = (value) => {
  if (value === undefined) return undefined;
  if (value === null) return null;

  const normalizedValue = String(value).trim();

  if (!normalizedValue) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedValue)) return "INVALID_DATE";

  return normalizedValue;
};

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true });
});

app.post("/api/favorites", async (req, res) => {
  try {
    const { userId, recipeId, title, image, cookTime, servings } = req.body;

    if (!userId || !recipeId || !title) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const newFavorite = await db
      .insert(favoritesTable)
      .values({
        userId,
        recipeId,
        title,
        image,
        cookTime,
        servings,
      })
      .returning();

    res.status(201).json(newFavorite[0]);
  } catch (error) {
    console.log("Error adding favorite", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.get("/api/favorites/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const userFavorites = await db
      .select()
      .from(favoritesTable)
      .where(eq(favoritesTable.userId, userId));

    res.status(200).json(userFavorites);
  } catch (error) {
    console.log("Error fetching the favorites", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.delete("/api/favorites/:userId/:recipeId", async (req, res) => {
  try {
    const { userId, recipeId } = req.params;

    await db
      .delete(favoritesTable)
      .where(
        and(
          eq(favoritesTable.userId, userId),
          eq(favoritesTable.recipeId, parseInt(recipeId)),
        ),
      );

    res.status(200).json({ message: "Favorite removed successfully" });
  } catch (error) {
    console.log("Error removing a favorite", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// ------------------------------------ user routes ----------------------------------

app.post("/api/users/add", async (req, res) => {
  try {
    const { id, email, firstName, lastName, image, phone } = req.body;

    if (!id || !email) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existing = await db.query.usersTable.findFirst({
      where: (u, { eq }) => eq(u.id, id),
    });

    if (!existing) {
      await db.insert(usersTable).values({
        id,
        email,
        firstName,
        lastName,
        image,
        phone,
      });
    }

    res.json({ success: true });
  } catch (error) {
    console.log("Error adding user", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.get("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const user = await db.query.usersTable.findFirst({
      where: (u, { eq }) => eq(u.id, id),
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (error) {
    console.log("Error fetching user", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.put("/api/users/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, email, phone, image, bio, dateOfBirth } =
      req.body;

    const existing = await db.query.usersTable.findFirst({
      where: (u, { eq }) => eq(u.id, id),
    });

    if (!existing) {
      return res.status(404).json({ error: "User not found" });
    }

    const normalizedDateOfBirth = normalizeDate(dateOfBirth);

    if (normalizedDateOfBirth === "INVALID_DATE") {
      return res
        .status(400)
        .json({ error: "Date of birth must be in YYYY-MM-DD format" });
    }

    const updatedFields = {
      firstName: normalizeOptionalText(firstName),
      lastName: normalizeOptionalText(lastName),
      email: normalizeRequiredText(email),
      phone: normalizeOptionalText(phone),
      image: normalizeOptionalText(image),
      bio: normalizeOptionalText(bio),
      dateOfBirth: normalizedDateOfBirth,
    };

    Object.keys(updatedFields).forEach((key) => {
      if (updatedFields[key] === undefined) {
        delete updatedFields[key];
      }
    });

    if ("email" in updatedFields && !updatedFields.email) {
      return res.status(400).json({ error: "Email is required" });
    }

    const updatedUser = await db
      .update(usersTable)
      .set(updatedFields)
      .where(eq(usersTable.id, id))
      .returning();

    res.json(updatedUser[0]);
  } catch (error) {
    console.log("Error updating user", error);
    res.status(500).json({ error: "Something went wrong" });
  }
});

app.listen(PORT, () => {
  console.log("Server is running on PORT:", PORT);
});
