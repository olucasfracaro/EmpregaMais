package com.empregamais.api.Integracao;

import java.time.OffsetDateTime;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.annotations.UpdateTimestamp;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.databind.JsonNode;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "integracao_estado")
public class IntegracaoEstado {

    @Id
    @Column(name = "id", nullable = false, length = 32)
    private String id;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "dados", nullable = false, columnDefinition = "jsonb")
    private JsonNode dados;

    @UpdateTimestamp
    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public JsonNode getDados() { return dados; }
    public void setDados(JsonNode dados) { this.dados = dados; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }

    public IntegracaoEstado() {}
}
