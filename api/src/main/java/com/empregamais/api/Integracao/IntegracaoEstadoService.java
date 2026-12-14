package com.empregamais.api.Integracao;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class IntegracaoEstadoService {

    private static final List<String> CAMPOS_OPCIONAIS = List.of("done", "st", "recs", "evals", "checks");

    private final IntegracaoEstadoRepository repository;
    private final JdbcTemplate jdbcTemplate;

    public IntegracaoEstadoService(IntegracaoEstadoRepository repository, JdbcTemplate jdbcTemplate) {
        this.repository = repository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> buscarEstado() {
        List<Map<String, Object>> colaboradores = new ArrayList<>();
        Set<String> cargos = new LinkedHashSet<>();
        Map<String, Object> done = new LinkedHashMap<>();
        Map<String, Object> status = new LinkedHashMap<>();
        Map<String, Object> feedbacks = new LinkedHashMap<>();
        Map<String, Object> avaliacoes = new LinkedHashMap<>();
        Map<String, Object> checklist = new LinkedHashMap<>();

        for (IntegracaoEstado registro : repository.findAllByOrderByNomeAscIdAsc()) {
            String id = registro.getId().toString();
            Map<String, Object> colaborador = new LinkedHashMap<>();
            colaborador.put("id", registro.getId());
            colaborador.put("nome", registro.getNome());
            colaborador.put("cargo", registro.getCargo());
            colaborador.put("inicio", registro.getInicio().toString());
            colaboradores.add(colaborador);
            cargos.add(registro.getCargo());

            Map<String, Object> opcionais = registro.getDadosOpcionais() == null
                ? Map.of()
                : registro.getDadosOpcionais();
            done.put(id, opcionais.getOrDefault("done", Map.of()));
            status.put(id, opcionais.getOrDefault("st", Map.of()));
            feedbacks.put(id, opcionais.getOrDefault("recs", List.of()));
            avaliacoes.put(id, opcionais.getOrDefault("evals", Map.of()));
            checklist.put(id, opcionais.getOrDefault("checks", List.of()));
        }

        Map<String, Object> estado = new LinkedHashMap<>();
        estado.put("emps", colaboradores);
        estado.put("cargos", new ArrayList<>(cargos));
        estado.put("done", done);
        estado.put("st", status);
        estado.put("recs", feedbacks);
        estado.put("evals", avaliacoes);
        estado.put("checks", checklist);
        return estado;
    }

    @Transactional
    public Map<String, Object> salvarEstado(Map<String, Object> dados) {
        if (dados == null) {
            throw requisicaoInvalida("O estado deve ser um objeto JSON.");
        }

        List<?> colaboradores = listaObrigatoria(dados.get("emps"), "emps");
        Set<Long> ids = new LinkedHashSet<>();
        Set<Long> submittedIds = new LinkedHashSet<>();
        Map<Long, IntegracaoEstado> novosColaboradores = new LinkedHashMap<>();
        List<IntegracaoEstado> registros = new ArrayList<>();

        for (Object item : colaboradores) {
            Map<?, ?> campos = objetoObrigatorio(item, "colaborador");
            IntegracaoEstado registro = new IntegracaoEstado();
            Long submittedId = idOpcional(campos.get("id"));
            if (submittedId != null && !submittedIds.add(submittedId)) {
                throw requisicaoInvalida("Cada colaborador deve ter um identificador único.");
            }
            Long id = submittedId != null && submittedId > 0 ? submittedId : null;
            if (id != null) {
                ids.add(id);
            }

            registro.setId(id);
            registro.setNome(textoObrigatorio(campos.get("nome"), "nome"));
            registro.setCargo(textoObrigatorio(campos.get("cargo"), "cargo"));
            registro.setInicio(dataObrigatoria(campos.get("inicio"), "inicio"));
            registro.setDadosOpcionais(extrairDadosOpcionais(dados, submittedId));
            if (submittedId != null && submittedId < 0) {
                novosColaboradores.put(submittedId, registro);
            }
            registros.add(registro);
        }

        jdbcTemplate.execute("LOCK TABLE public.integracao_estado IN EXCLUSIVE MODE");
        List<IntegracaoEstado> existentes = repository.findAll();
        Set<Long> idsExistentes = new LinkedHashSet<>();
        existentes.forEach(registro -> idsExistentes.add(registro.getId()));
        if (!idsExistentes.containsAll(ids)) {
            throw requisicaoInvalida("Um ou mais identificadores não existem.");
        }
        List<Long> paraRemover = existentes.stream()
            .map(IntegracaoEstado::getId)
            .filter(id -> !ids.contains(id))
            .toList();
        if (!paraRemover.isEmpty()) {
            repository.deleteAllByIdInBatch(paraRemover);
        }
        repository.saveAll(registros);
        repository.flush();
        Map<String, Object> estado = buscarEstado();
        Map<String, Object> idMappings = new LinkedHashMap<>();
        novosColaboradores.forEach((temporaryId, registro) -> idMappings.put(temporaryId.toString(), registro.getId()));
        estado.put("idMappings", idMappings);
        return estado;
    }

    private Map<String, Object> extrairDadosOpcionais(Map<String, Object> dados, Long id) {
        Map<String, Object> opcionais = new LinkedHashMap<>();
        if (id == null) {
            return opcionais;
        }
        String colaboradorId = id.toString();
        for (String campo : CAMPOS_OPCIONAIS) {
            Object valor = objetoOpcional(dados.get(campo), campo).get(colaboradorId);
            if (valor == null) {
                continue;
            }
            if (campo.equals("recs") || campo.equals("checks")) {
                List<?> lista = listaObrigatoria(valor, campo + "." + colaboradorId);
                if (!lista.isEmpty()) {
                    opcionais.put(campo, lista);
                }
            } else {
                Map<?, ?> mapa = objetoObrigatorio(valor, campo + "." + colaboradorId);
                if (!mapa.isEmpty()) {
                    opcionais.put(campo, mapa);
                }
            }
        }
        return opcionais;
    }

    private Long idOpcional(Object valor) {
        if (valor == null) {
            return null;
        }
        try {
            long id = new java.math.BigDecimal(String.valueOf(valor)).longValueExact();
            if (id == 0) {
                throw requisicaoInvalida("O identificador do colaborador não pode ser zero.");
            }
            return id;
        } catch (NumberFormatException | ArithmeticException exception) {
            throw requisicaoInvalida("O identificador do colaborador deve ser numérico.");
        }
    }

    private Map<?, ?> objetoObrigatorio(Object valor, String campo) {
        if (valor instanceof Map<?, ?> mapa) {
            return mapa;
        }
        throw requisicaoInvalida(campo + " deve ser um objeto.");
    }

    private Map<?, ?> objetoOpcional(Object valor, String campo) {
        return valor == null ? Map.of() : objetoObrigatorio(valor, campo);
    }

    private List<?> listaObrigatoria(Object valor, String campo) {
        if (valor instanceof List<?> lista) {
            return lista;
        }
        throw requisicaoInvalida(campo + " deve ser uma lista.");
    }

    private String textoObrigatorio(Object valor, String campo) {
        if (valor instanceof String texto && !texto.isBlank()) {
            return texto.trim();
        }
        throw requisicaoInvalida(campo + " é obrigatório.");
    }

    private LocalDate dataObrigatoria(Object valor, String campo) {
        try {
            return LocalDate.parse(textoObrigatorio(valor, campo));
        } catch (DateTimeParseException exception) {
            throw requisicaoInvalida(campo + " deve estar no formato AAAA-MM-DD.");
        }
    }

    private ResponseStatusException requisicaoInvalida(String mensagem) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, mensagem);
    }
}
