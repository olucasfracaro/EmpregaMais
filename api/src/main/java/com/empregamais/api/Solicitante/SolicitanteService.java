package com.empregamais.api.Solicitante;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SolicitanteService {

    @Autowired
    private SolicitanteRepository repository;
    
    /**
     * Usado pelo fluxo de solicitação de orçamento: o e-mail é único, então quem já
     * é solicitante volta a ser o mesmo registro e apenas o orçamento novo é criado.
     * Os dados do solicitante existente NÃO são sobrescritos (o formulário é público).
     */
    public Solicitante criarSolicitante(Solicitante solicitante) {
        String email = normalizarEmail(solicitante.getEmail());
        solicitante.setEmail(email);

        return repository.findByEmailIgnoreCase(email)
                .orElseGet(() -> salvarOuRecuperar(solicitante));
    }

    /** Cadastro manual (POST /comercial/solicitantes): e-mail repetido continua sendo erro. */
    public Solicitante cadastrarNovo(Solicitante solicitante) {
        String email = normalizarEmail(solicitante.getEmail());
        solicitante.setEmail(email);

        if (repository.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "E-mail já cadastrado");
        }
        return repository.save(solicitante);
    }

    // Duas solicitações simultâneas com o mesmo e-mail: a segunda bate no UNIQUE do banco
    // e passa a usar o registro que a primeira acabou de criar.
    private Solicitante salvarOuRecuperar(Solicitante solicitante) {
        try {
            return repository.saveAndFlush(solicitante);
        } catch (DataIntegrityViolationException e) {
            return repository.findByEmailIgnoreCase(solicitante.getEmail()).orElseThrow(() -> e);
        }
    }

    private String normalizarEmail(String email) {
        return email == null ? null : email.trim().toLowerCase();
    }

    public Solicitante atualizarSolicitante(Solicitante solicitante) {
        return repository.save(solicitante);
    }

    public boolean deletarSolicitante(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
            return true;
        }
        return false;
    }

    public Optional<Solicitante> buscarSolicitantePorId(Long id) {
        return repository.findById(id);
    }

    public List<Solicitante> buscarSolicitantes() {
        return repository.findAll();
    }
}
