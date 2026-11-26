import { PrismaClient } from '../../generated/prisma/client.ts'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'

const adapter = new PrismaMariaDb({
  host: 'localhost',
  port: 3306,
  user: 'root',
  database: 'sime',
})

const prisma = new PrismaClient({ adapter })

export default prisma
