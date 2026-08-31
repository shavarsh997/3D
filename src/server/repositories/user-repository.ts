import { prisma } from "@/db/prisma";

/** Temporary local owner until authentication is introduced. */
export const LOCAL_OWNER_EMAIL = "local@apartment-projects.test";

export class UserRepository {
  async ensureLocalOwner(): Promise<string> {
    const user = await prisma.user.upsert({
      where: { email: LOCAL_OWNER_EMAIL },
      update: {},
      create: { email: LOCAL_OWNER_EMAIL, name: "Local owner" },
      select: { id: true },
    });
    return user.id;
  }
}
