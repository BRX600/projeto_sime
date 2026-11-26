// Texto da Política de Privacidade — fonte única para o app e o dashboard
// (servido por GET /auth/politica). Não editar sem aprovação.

export const POLITICA_PRIVACIDADE = [
  'Política de Privacidade — SIME',
  'O SIME é um sistema de monitoramento postural voltado à prevenção de riscos ergonômicos no trabalho. Ao usar o serviço, tratamos estes dados: dados da conta (nome, e-mail e setor), leituras de ângulo de postura registradas durante as sessões de monitoramento, eventos de alerta e laudos emitidos pelo médico.',
  'Quem acessa os dados: o trabalhador acessa os próprios dados. O médico acessa os dados individuais apenas dos trabalhadores vinculados a ele e emite os laudos. O gestor acessa os dados de postura apenas de forma agregada por setor; para realizar os vínculos, vê o nome e o setor dos trabalhadores; e, ao pré-cadastrar pessoas e consultar a lista de cadastros, vê o nome, o e-mail, o perfil, o setor (dos trabalhadores) e a situação do cadastro (pendente ou ativo) dos médicos e trabalhadores cadastrados. O gestor não tem acesso a leituras de postura, sessões ou laudos individuais.',
  'Finalidade: esses dados são usados apenas para monitorar a postura, emitir alertas, elaborar laudos e gerar indicadores agregados por setor.',
  'Seus direitos como titular de dados estão previstos na Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
  'Ao marcar a caixa "Li e concordo com a Política de Privacidade", você autoriza o tratamento descrito. Sem esse aceite, não é possível criar conta nem entrar no sistema.',
].join('\n\n')
