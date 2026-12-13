package com.empregamais.api.Integracao;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.fasterxml.jackson.databind.JsonNode;

@RestController
@RequestMapping("/integracao/estado")
public class IntegracaoEstadoController {

    private final IntegracaoEstadoService service;

    public IntegracaoEstadoController(IntegracaoEstadoService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<JsonNode> buscarEstado() {
        return ResponseEntity.ok(service.buscarEstado());
    }

    @PutMapping
    public ResponseEntity<JsonNode> salvarEstado(@RequestBody JsonNode dados) {
        return ResponseEntity.ok(service.salvarEstado(dados));
    }
}
