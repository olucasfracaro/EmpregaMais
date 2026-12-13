package com.empregamais.api.Integracao;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;
import com.fasterxml.jackson.databind.node.ObjectNode;

@Service
public class IntegracaoEstadoService {

    private static final String ESTADO_ID = "principal";

    private final IntegracaoEstadoRepository repository;

    public IntegracaoEstadoService(IntegracaoEstadoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public JsonNode buscarEstado() {
        return repository.findById(ESTADO_ID)
            .map(IntegracaoEstado::getDados)
            .orElseGet(this::estadoVazio);
    }

    @Transactional
    public JsonNode salvarEstado(JsonNode dados) {
        if (dados == null || !dados.isObject() || !dados.path("emps").isArray()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "O estado deve ser um objeto JSON com uma lista de colaboradores."
            );
        }

        IntegracaoEstado estado = repository.findById(ESTADO_ID).orElseGet(() -> {
            IntegracaoEstado novoEstado = new IntegracaoEstado();
            novoEstado.setId(ESTADO_ID);
            return novoEstado;
        });
        estado.setDados(dados.deepCopy());

        return repository.save(estado).getDados();
    }

    private JsonNode estadoVazio() {
        ObjectNode estado = JsonNodeFactory.instance.objectNode();
        estado.putArray("emps");
        estado.putArray("cargos");
        estado.putObject("done");
        estado.putObject("recs");
        estado.putObject("evals");
        estado.putObject("checks");
        estado.putObject("st");
        return estado;
    }
}
