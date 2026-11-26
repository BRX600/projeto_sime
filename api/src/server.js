import 'dotenv/config'
import express from 'express'
import prisma from './lib/prisma.js'
import regrasRouter from './routes/regras.js'
import sessoesRouter from './routes/sessoes.js'
import laudosRouter from './routes/laudos.js'
import authRouter from './routes/auth.js'
import setoresRouter from './routes/setores.js'
import usuariosRouter from './routes/usuarios.js'
import vinculosRouter from './routes/vinculos.js'
import pacientesRouter from './routes/pacientes.js'
import { autenticar } from './middleware/autenticar.js'
import { exigirRole } from './middleware/exigirRole.js'

const app = express()
const PORT = process.env.PORT || 3000

app.use(express.json())

app.get('/health', async (_req, res) => {
  try {
    const count = await prisma.usuario.count()
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      db: { connected: true, usuarios: count },
    })
  } catch (err) {
    res.status(500).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      db: { connected: false, error: err.message },
    })
  }
})

// ── Rotas ──────────────────────────────────────────────
// Cada grupo exige autenticação em todas as suas rotas (app.use + autenticar);
// restrições de perfil por método ficam em linha antes de montar o router.

app.use('/auth', authRouter) // público: POST /auth/login, POST /auth/primeiro-acesso, GET /auth/politica

app.use('/regras', autenticar) // GET /regras e GET /regras/:id: qualquer perfil
app.post('/regras', exigirRole('MEDICO'))
app.patch('/regras/:id', exigirRole('MEDICO'))
app.use('/regras', regrasRouter)

app.use('/laudos', autenticar) // GESTOR não acessa /laudos (só dados agregados por setor)
app.get('/laudos', exigirRole('MEDICO', 'TRABALHADOR'))
app.get('/laudos/:id', exigirRole('MEDICO', 'TRABALHADOR'))
app.post('/laudos', exigirRole('MEDICO'))
app.patch('/laudos/:id/assinar', exigirRole('MEDICO'))
app.use('/laudos', laudosRouter)

app.use('/sessoes', autenticar)
app.get('/sessoes', exigirRole('TRABALHADOR', 'MEDICO'))
app.post('/sessoes', exigirRole('TRABALHADOR'))
app.post('/sessoes/:id/lotes', exigirRole('TRABALHADOR'))
app.use('/sessoes', sessoesRouter)

app.use('/setores', autenticar, exigirRole('GESTOR'), setoresRouter)

app.use('/usuarios', autenticar, exigirRole('GESTOR'), usuariosRouter)

app.use('/vinculos', autenticar, exigirRole('GESTOR'), vinculosRouter)

app.use('/pacientes', autenticar, exigirRole('MEDICO'), pacientesRouter)

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`SIME API rodando em http://localhost:${PORT}`)
  })
}

export default app
