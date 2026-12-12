import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";

// With no arguments, Pool reads PGHOST, PGDATABASE, PGUSER, PGPASSWORD and PGSSLMODE from the environment.
export const pool = new Pool();

// On Vercel, close idle connections before the function is paused. Anywhere else this does nothing.
attachDatabasePool(pool);