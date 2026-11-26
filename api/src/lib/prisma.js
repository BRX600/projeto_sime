import { PrismaClient } from '../../generated/prisma/client.ts'
import { PrismaPg } from '@prisma/adapter-pg'

// DATABASE_URL: Postgres do Supabase (Session pooler), carregado pelo dotenv em server.js/seed.js.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL })

const prisma = new PrismaClient({ adapter })

export default prisma
