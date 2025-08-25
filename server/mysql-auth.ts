import { users } from "../shared/mysql-schema";
import { mysqlDb } from "./mysql-db";
import { eq } from "drizzle-orm";
import bcrypt from "bcrypt";

export class MySQLAuth {
  async createUser(userData: {
    username: string;
    email: string;
    password: string;
    fullName: string;
    role?: string;
    redmineUserId?: number;
  }) {
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const [result] = await mysqlDb.insert(users).values({
      ...userData,
      password: hashedPassword,
      role: userData.role || "manager",
      isActive: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return result;
  }

  async getUserByEmail(email: string) {
    const result = await mysqlDb.select().from(users)
      .where(eq(users.email, email))
      .limit(1);
    
    return result[0];
  }

  async getUserById(id: number) {
    const result = await mysqlDb.select().from(users)
      .where(eq(users.id, id))
      .limit(1);
    
    return result[0];
  }

  async verifyPassword(plainPassword: string, hashedPassword: string) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  async updateUser(id: number, updates: Partial<typeof users.$inferInsert>) {
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    
    await mysqlDb.update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id));
  }
}

export const mysqlAuth = new MySQLAuth();