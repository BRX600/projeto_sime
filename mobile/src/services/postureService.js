export function classificarPostura(angulo, regra) {
  if (angulo >= regra.angulo_minimo && angulo <= regra.angulo_maximo) {
    return 'CORRETA'
  }
  return 'INCORRETA'
}

export function deveVibrar(angulo, regra) {
  return classificarPostura(angulo, regra) === 'INCORRETA'
}

export function criarEvento(t_ms, regraId, vibrou) {
  return { t_ms, regra_id: regraId, vibrou }
}
