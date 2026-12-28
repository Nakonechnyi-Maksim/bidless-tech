import { eq } from "drizzle-orm";
import { db } from "../db/index";
import { users, type Users, type NewUsers } from "../db/schema";

export const userRepo = {
  async findAll(): Promise<Users[]> {
    return db.select().from(users).orderBy(users.id);
  },

  async findById(id: number): Promise<Users | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return user;
  },

  async findByLogin(login: string): Promise<Users | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.login, login))
      .limit(1);
    return user;
  },

  async findByEmail(email: string): Promise<Users | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return user;
  },

  async create(data: NewUsers): Promise<Users> {
    const [user] = await db.insert(users).values(data).returning();
    return user;
  },

  async update(
    id: number,
    data: Partial<NewUsers>,
  ): Promise<Users | undefined> {
    const [user] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning();
    return user;
  },

  async remove(id: number): Promise<boolean> {
    const [deleted] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning({ id: users.id });
    return Boolean(deleted);
  },
};
