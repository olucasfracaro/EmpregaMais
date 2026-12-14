package com.empregamais.api.Integracao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IntegracaoEstadoRepository extends JpaRepository<IntegracaoEstado, Long> {
    List<IntegracaoEstado> findAllByOrderByNomeAscIdAsc();
}
