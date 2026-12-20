import "server-only";
import { getAdmin } from "./auth";
import { fail } from "./http";

/** Wrap an admin route handler: 401 unless the caller is a logged-in admin. */
export function adminRoute<C>(handler: (req: Request, ctx: C, admin: { id: string; name: string }) => Promise<Response>) {
  return async (req: Request, ctx: C) => {
    const admin = await getAdmin();
    if (!admin) return fail("Silakan login sebagai admin.", 401);
    return handler(req, ctx, admin);
  };
}
