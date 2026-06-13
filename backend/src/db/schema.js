import {
  pgTable,
  serial,
  text,
  date,
  timestamp,
  integer,
  jsonb,
} from "drizzle-orm/pg-core";

export const favoritesTable = pgTable("favorites", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  recipeId: integer("recipe_id").notNull(),
  title: text("title").notNull(),
  image: text("image"),
  cookTime: text("cook_time"),
  servings: text("servings"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(), // Clerk user id
  firstName: text("first_name"),
  lastName: text("last_name"),
  email: text("email").notNull(),
  phone: text("phone"),
  image: text("image"),
  bio: text("bio"),
  dateOfBirth: date("date_of_birth"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userRecipesTable = pgTable("user_recipes", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  image: text("image").notNull(),
  cookTime: text("cook_time"),
  servings: text("servings"),
  category: text("category"),
  area: text("area"),
  ingredients: jsonb("ingredients").notNull(),
  instructions: jsonb("instructions").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});
