import bcrypt from 'bcryptjs'

const CUSTO_BCRYPT = 10

// Regra D6: mínimo 6 caracteres, pelo menos 1 letra e 1 número.
// Devolve a lista de erros (vazia = senha válida). `campo` entra na mensagem.
export function validarSenha(senha, campo) {
  if (typeof senha !== 'string' || senha.length === 0) {
    return [`${campo} é obrigatória.`]
  }

  const erros = []
  if (senha.length < 6) {
    erros.push(`${campo} deve ter no mínimo 6 caracteres.`)
  }
  if (!/\p{L}/u.test(senha)) {
    erros.push(`${campo} deve ter pelo menos 1 letra.`)
  }
  if (!/\d/.test(senha)) {
    erros.push(`${campo} deve ter pelo menos 1 número.`)
  }
  return erros
}

export function gerarHash(senha) {
  return bcrypt.hash(senha, CUSTO_BCRYPT)
}

export function conferirSenha(senha, hash) {
  return bcrypt.compare(senha, hash)
}
