import prisma from './prisma.js'

// Janela de tempo e score de postura — fonte única para GET /setores/resumo e GET /pacientes.
//
// Score = % das leituras com o ângulo dentro da faixa da regra da sessão (0 a 100).
// Os alertas (evento_feedback) são contados à parte: um alerta = um ciclo de vibração
// (fora da faixa por 30 s seguidos), poucos por sessão, então não servem de base para o score.

export const DIAS_POR_PERIODO = { semana: 7, mes: 30 }

// Início da janela: `dias` dias antes de agora.
export function inicioDaJanela(dias) {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000)
}

// Leituras dentro da faixa, por sessão. `sessoes`: [{ id, versao_regra: { angulo_minimo,
// angulo_maximo } }]; `desde`: início da janela ou null (todo o histórico).
// Uma consulta por faixa distinta (na prática, uma só: a regra é fixa).
export async function contarLeiturasNaFaixa(sessoes, desde) {
  const porFaixa = new Map()
  for (const { id, versao_regra: regra } of sessoes) {
    const chave = `${regra.angulo_minimo}|${regra.angulo_maximo}`
    if (!porFaixa.has(chave)) {
      porFaixa.set(chave, { min: regra.angulo_minimo, max: regra.angulo_maximo, ids: [] })
    }
    porFaixa.get(chave).ids.push(id)
  }

  const naFaixa = new Map()
  for (const { min, max, ids } of porFaixa.values()) {
    const grupos = await prisma.leitura.groupBy({
      by: ['sessao_id'],
      where: {
        sessao_id: { in: ids },
        angulo: { gte: min, lte: max },
        ...(desde ? { timestamp: { gte: desde } } : {}),
      },
      _count: { _all: true },
    })
    for (const g of grupos) {
      naFaixa.set(g.sessao_id, g._count._all)
    }
  }
  return naFaixa
}

// Score de um trabalhador a partir das contagens do período; null se não houver leituras.
export function calcularScore(leituras, leiturasNaFaixa) {
  if (leituras === 0) {
    return null
  }
  return Math.round((leiturasNaFaixa / leituras) * 100)
}
