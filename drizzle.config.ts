import type { Config } from "drizzle-kit";

export default {
  schema: "./server/shared/schema.ts", 
  out: "./server/shared/drizzle",
  dialect: "postgresql",               
  dbCredentials: {
    url: process.env.DATABASE_URL!,    
  },
} satisfies Config;