import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useAuth } from '../contexts/AuthContext.jsx'
import { apiFetch } from '../api.js'
import { useApi } from '../hooks/useApi.js'

// Regra de postura vigente (a ativa) e histórico de versões.
// MEDICO edita a vigente (PATCH cria nova versão) ou cria uma se não houver ativa;
// GESTOR só lê.

const AVISO_VERSAO = 'Salvar cria uma nova versão da regra; a anterior fica no histórico.'

const CAMPOS = [
  { nome: 'angulo_minimo', rotulo: 'Ângulo mínimo (°)', passo: 'any' },
  { nome: 'angulo_maximo', rotulo: 'Ângulo máximo (°)', passo: 'any' },
  { nome: 'tempo_minimo_segundos', rotulo: 'Tempo (segundos)', passo: 1 },
]

function numero(valor) {
  return valor.toLocaleString('pt-BR')
}

// Faixa completa: "0° a 20° · 30 s"
function formatarFaixa(regra) {
  return `${numero(regra.angulo_minimo)}° a ${numero(regra.angulo_maximo)}° · ${numero(regra.tempo_minimo_segundos)} s`
}

function formatarDataHora(iso) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

function Carregando() {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
      <CircularProgress />
    </Box>
  )
}

// ── Formulário (MEDICO) ────────────────────────────────
// regra = vigente → edição (PATCH /regras/:id); regra = null → criação (POST /regras)

function FormularioRegra({ regra, onSalvo, onCancelar }) {
  const [valores, setValores] = useState(() =>
    Object.fromEntries(CAMPOS.map(({ nome }) => [nome, regra ? String(regra[nome]) : ''])),
  )
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  const preenchidos = CAMPOS.every(({ nome }) => valores[nome].trim() !== '')
  // Edição: só salva se algum valor difere da vigente (evita versão idêntica)
  const alterado = regra
    ? CAMPOS.some(({ nome }) => Number(valores[nome]) !== regra[nome])
    : true
  const podeSalvar = preenchidos && alterado && !salvando

  async function handleSubmit(event) {
    event.preventDefault()
    setErro('')
    setSalvando(true)

    const corpo = Object.fromEntries(CAMPOS.map(({ nome }) => [nome, Number(valores[nome])]))

    try {
      await apiFetch(regra ? `/regras/${regra.id}` : '/regras', {
        method: regra ? 'PATCH' : 'POST',
        body: JSON.stringify(corpo),
      })
      // A página recarrega a vigente e o histórico (este formulário é desmontado)
      onSalvo()
    } catch (err) {
      // fetch lança TypeError quando não alcança o servidor (API ou proxy fora do ar)
      setErro(err instanceof TypeError ? 'Erro de conexão com o servidor' : err.message)
      setSalvando(false)
    }
  }

  return (
    <Paper component="form" onSubmit={handleSubmit} sx={{ p: 3 }}>
      <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2 }}>
        {regra ? 'Editar regra vigente' : 'Criar regra'}
      </Typography>

      {regra && (
        <Alert severity="info" sx={{ mb: 2 }}>
          {AVISO_VERSAO}
        </Alert>
      )}

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} sx={{ mb: 2 }}>
        {CAMPOS.map(({ nome, rotulo, passo }) => (
          <TextField
            key={nome}
            label={rotulo}
            type="number"
            value={valores[nome]}
            onChange={(e) => setValores((v) => ({ ...v, [nome]: e.target.value }))}
            disabled={salvando}
            required
            slotProps={{ htmlInput: { step: passo } }}
          />
        ))}
      </Stack>

      {erro && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {erro}
        </Alert>
      )}

      <Stack direction="row" spacing={2}>
        <Button type="submit" variant="contained" disabled={!podeSalvar}>
          {salvando ? <CircularProgress size={24} color="inherit" /> : 'Salvar'}
        </Button>
        {onCancelar && (
          <Button variant="outlined" onClick={onCancelar} disabled={salvando}>
            Cancelar
          </Button>
        )}
      </Stack>
    </Paper>
  )
}

// ── Regra vigente ──────────────────────────────────────

function RegraVigente({ ehMedico, onSalvo }) {
  // A API devolve as ativas da mais recente para a mais antiga; vale a primeira
  const { dados: ativas, erro, carregando } = useApi('/regras?ativo=true')
  const [editando, setEditando] = useState(false)

  if (carregando) return <Carregando />
  if (erro) return <Alert severity="error">{erro}</Alert>

  const regra = ativas?.[0] ?? null

  if (!regra) {
    return (
      <>
        <Typography color="text.secondary" sx={{ mb: 2 }}>
          Nenhuma regra ativa.
        </Typography>
        {ehMedico && <FormularioRegra regra={null} onSalvo={onSalvo} />}
      </>
    )
  }

  if (editando) {
    return <FormularioRegra regra={regra} onSalvo={onSalvo} onCancelar={() => setEditando(false)} />
  }

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="subtitle2" color="text.secondary">
        Regra vigente
      </Typography>
      <Typography variant="h4" sx={{ mb: 2 }}>
        {formatarFaixa(regra)}
      </Typography>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={{ xs: 1, md: 4 }}>
        <Typography>
          <strong>Ângulo mínimo:</strong> {numero(regra.angulo_minimo)}°
        </Typography>
        <Typography>
          <strong>Ângulo máximo:</strong> {numero(regra.angulo_maximo)}°
        </Typography>
        <Typography>
          <strong>Tempo:</strong> {numero(regra.tempo_minimo_segundos)} s
        </Typography>
      </Stack>

      {ehMedico && (
        <Button variant="contained" sx={{ mt: 3 }} onClick={() => setEditando(true)}>
          Editar regra
        </Button>
      )}
    </Paper>
  )
}

// ── Histórico ──────────────────────────────────────────

function HistoricoRegras() {
  const { dados: regras, erro, carregando } = useApi('/regras')

  if (carregando) return <Carregando />
  if (erro) return <Alert severity="error">{erro}</Alert>
  if (!regras || regras.length === 0) {
    return <Typography color="text.secondary">Nenhuma regra cadastrada.</Typography>
  }

  return (
    <TableContainer component={Paper}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Criada em</TableCell>
            <TableCell>Faixa</TableCell>
            <TableCell>Situação</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {regras.map((r) => (
            <TableRow key={r.id}>
              <TableCell>{formatarDataHora(r.criado_em)}</TableCell>
              <TableCell>{formatarFaixa(r)}</TableCell>
              <TableCell>
                <Chip
                  size="small"
                  label={r.ativo ? 'Ativa' : 'Inativa'}
                  color={r.ativo ? 'success' : 'default'}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

// ── Página ─────────────────────────────────────────────

export default function RegrasPage() {
  const { user } = useAuth()
  const ehMedico = user.role === 'MEDICO'
  const [mostrarHistorico, setMostrarHistorico] = useState(false)
  // Muda a cada gravação: remonta vigente e histórico, que buscam de novo na API
  const [versao, setVersao] = useState(0)

  return (
    <>
      <RegraVigente key={versao} ehMedico={ehMedico} onSalvo={() => setVersao((v) => v + 1)} />

      <Box sx={{ mt: 4 }}>
        <Button variant="outlined" onClick={() => setMostrarHistorico((m) => !m)} sx={{ mb: 2 }}>
          {mostrarHistorico ? 'Ocultar histórico' : 'Ver histórico'}
        </Button>
        {mostrarHistorico && <HistoricoRegras key={versao} />}
      </Box>
    </>
  )
}
