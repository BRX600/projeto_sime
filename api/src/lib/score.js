// Janela de tempo e fórmula do score de postura — fonte única para
// GET /setores/resumo e GET /pacientes.

export const DIAS_POR_PERIODO = { semana: 7, mes: 30 }

// Início da janela: `dias` dias antes de agora.
export function inicioDaJanela(dias) {
  return new Date(Date.now() - dias * 24 * 60 * 60 * 1000)
}

// Score de um trabalhador a partir das contagens do período; null se não houver leituras.
export function calcularScore(leituras, eventos) {
  if (leituras === 0) {
    return null
  }
  return Math.max(0, Math.round((1 - eventos / leituras) * 100))
}
