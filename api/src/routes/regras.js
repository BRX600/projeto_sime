import { Router } from 'express'
import prisma from '../lib/prisma.js'

const router = Router()

// Mesmo valor do @default(30.0) de angulo_maximo no schema.prisma.
// Usado só para validar angulo_minimo < angulo_maximo quando o corpo não traz o máximo.
const ANGULO_MAXIMO_PADRAO = 30.0

function ehNumero(valor) {
  return typeof valor === 'number' && !Number.isNaN(valor)
}

// POST /api/v1/regras — cria a regra vigente (só se não houver regra ativa)
router.post('/', async (req, res) => {
  const { angulo_minimo, angulo_maximo, tempo_minimo_segundos } = req.body
  // O médico vem do token; medico_id do corpo é ignorado
  const medico_id = req.usuario.id

  // --- Validação ---
  const erros = []

  if (angulo_minimo == null) {
    erros.push('angulo_minimo é obrigatório.')
  } else if (!ehNumero(angulo_minimo)) {
    erros.push('angulo_minimo deve ser numérico.')
  }

  if (angulo_maximo != null && !ehNumero(angulo_maximo)) {
    erros.push('angulo_maximo deve ser numérico.')
  }

  if (tempo_minimo_segundos == null) {
    erros.push('tempo_minimo_segundos é obrigatório.')
  } else if (!Number.isInteger(tempo_minimo_segundos) || tempo_minimo_segundos <= 0) {
    erros.push('tempo_minimo_segundos deve ser um inteiro maior que zero.')
  }

  if (erros.length === 0) {
    const maximoFinal = angulo_maximo ?? ANGULO_MAXIMO_PADRAO
    if (!(angulo_minimo < maximoFinal)) {
      erros.push('angulo_minimo deve ser menor que angulo_maximo.')
    }
  }

  if (erros.length > 0) {
    return res.status(400).json({ erros })
  }

  // Só pode existir uma regra vigente
  try {
    const vigente = await prisma.regraParametrizacao.findFirst({ where: { ativo: true } })
    if (vigente) {
      return res.status(409).json({
        erros: ['Já existe uma regra vigente. Edite a regra vigente para criar uma nova versão.'],
      })
    }
  } catch (err) {
    return res.status(500).json({ erros: ['Erro ao verificar regra vigente.', err.message] })
  }

  // Criar regra (sem angulo_maximo no corpo, vale o padrão do schema)
  try {
    const regra = await prisma.regraParametrizacao.create({
      data: {
        medico_id,
        angulo_minimo,
        ...(angulo_maximo != null && { angulo_maximo }),
        tempo_minimo_segundos,
        ativo: true,
      },
    })
    return res.status(201).json(regra)
  } catch (err) {
    return res.status(500).json({ erros: ['Erro ao criar regra.', err.message] })
  }
})

// GET /api/v1/regras — lista as regras; ?ativo=true|false filtra
router.get('/', async (req, res) => {
  const { ativo } = req.query
  const where = {}

  if (ativo !== undefined) {
    if (ativo !== 'true' && ativo !== 'false') {
      return res.status(400).json({ erros: ['ativo deve ser true ou false.'] })
    }
    where.ativo = ativo === 'true'
  }

  try {
    const regras = await prisma.regraParametrizacao.findMany({
      where,
      orderBy: { criado_em: 'desc' },
    })
    return res.json(regras)
  } catch (err) {
    return res.status(500).json({ erros: ['Erro ao listar regras.', err.message] })
  }
})

// GET /api/v1/regras/:id — busca uma regra por id
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ erros: ['id deve ser um inteiro positivo.'] })
  }

  try {
    const regra = await prisma.regraParametrizacao.findUnique({ where: { id } })
    if (!regra) {
      return res.status(404).json({ erros: ['Regra não encontrada.'] })
    }
    return res.json(regra)
  } catch (err) {
    return res.status(500).json({ erros: ['Erro ao buscar regra.', err.message] })
  }
})

// PATCH /api/v1/regras/:id — versiona uma regra (cria nova, desativa antiga)
router.patch('/:id', async (req, res) => {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ erros: ['id deve ser um inteiro positivo.'] })
  }

  // Buscar regra existente
  let regraAntiga
  try {
    regraAntiga = await prisma.regraParametrizacao.findUnique({ where: { id } })
  } catch (err) {
    return res.status(500).json({ erros: ['Erro ao buscar regra.', err.message] })
  }

  if (!regraAntiga) {
    return res.status(404).json({ erros: ['Regra não encontrada.'] })
  }

  if (!regraAntiga.ativo) {
    return res.status(409).json({
      erros: ['Esta regra já está inativa. Não é possível versionar uma regra inativa.'],
    })
  }

  // Montar dados da nova versão: campos do body sobrescrevem os da antiga
  const { angulo_minimo, angulo_maximo, tempo_minimo_segundos } = req.body
  const erros = []

  const novoAngulo = angulo_minimo ?? regraAntiga.angulo_minimo
  const novoMaximo = angulo_maximo ?? regraAntiga.angulo_maximo
  const novoTempo = tempo_minimo_segundos ?? regraAntiga.tempo_minimo_segundos

  if (!ehNumero(novoAngulo)) {
    erros.push('angulo_minimo deve ser numérico.')
  }
  if (!ehNumero(novoMaximo)) {
    erros.push('angulo_maximo deve ser numérico.')
  }
  if (!Number.isInteger(novoTempo) || novoTempo <= 0) {
    erros.push('tempo_minimo_segundos deve ser um inteiro maior que zero.')
  }
  if (erros.length === 0 && !(novoAngulo < novoMaximo)) {
    erros.push('angulo_minimo deve ser menor que angulo_maximo.')
  }

  if (erros.length > 0) {
    return res.status(400).json({ erros })
  }

  // Transação: criar nova versão + desativar antiga
  try {
    const novaRegra = await prisma.$transaction(async (tx) => {
      // Desativar a regra antiga
      await tx.regraParametrizacao.update({
        where: { id },
        data: { ativo: false },
      })

      // Criar nova versão apontando para a antiga
      return tx.regraParametrizacao.create({
        data: {
          medico_id: regraAntiga.medico_id,
          angulo_minimo: novoAngulo,
          angulo_maximo: novoMaximo,
          tempo_minimo_segundos: novoTempo,
          ativo: true,
          substitui_id: id,
        },
      })
    })

    return res.status(201).json(novaRegra)
  } catch (err) {
    return res.status(500).json({ erros: ['Erro ao versionar regra.', err.message] })
  }
})

export default router
