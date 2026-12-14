package com.empregamais.api.Integracao;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/integracao/estado")
public class IntegracaoEstadoController {

    private final IntegracaoEstadoService service;

    public IntegracaoEstadoController(IntegracaoEstadoService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> buscarEstado() {
        return ResponseEntity.ok(service.buscarEstado());
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> salvarEstado(@RequestBody Map<String, Object> dados) {
        return ResponseEntity.ok(service.salvarEstado(dados));
    }
}
