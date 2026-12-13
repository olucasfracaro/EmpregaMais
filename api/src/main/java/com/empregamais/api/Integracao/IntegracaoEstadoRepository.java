package com.empregamais.api.Integracao;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IntegracaoEstadoRepository extends JpaRepository<IntegracaoEstado, String> {}
