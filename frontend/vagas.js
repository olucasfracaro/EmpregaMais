export const VAGAS = [
  { id: "op", area: "fabril", titulo: "Operador(a) de Produção", local: "Fábrica", req: { exp: 0, nrs: ["NR-12"], hab: ["Ferramentas manuais e elétricas"], turno: true }, desc: "Operação de máquinas e montagem de peças metálicas." },
  { id: "sol", area: "fabril", titulo: "Soldador(a)", local: "Fábrica", req: { exp: 2, nrs: ["NR-12"], hab: ["Solda MIG/MAG", "Leitura de desenho técnico"], turno: true }, desc: "Soldagem de estruturas metálicas conforme desenho técnico." },
  { id: "mon", area: "fabril", titulo: "Montador(a) de Proteção", local: "Obras", req: { exp: 1, nrs: ["NR-18", "NR-35"], hab: ["Montagem em obra"], campo: true }, desc: "Instalação de guarda-corpos, redes e linhas de vida." },
  { id: "alm", area: "fabril", titulo: "Auxiliar de Logística", local: "Fábrica", req: { exp: 0, nrs: ["NR-11"], hab: ["Empilhadeira"], turno: true }, desc: "Separação e movimentação de materiais." },
  { id: "adm", area: "administrativo", titulo: "Assistente Administrativo", local: "Escritório", req: { exp: 1, esc: 1, ferr: ["Excel"] }, desc: "Rotinas de cadastro, documentos e suporte." },
  { id: "rh", area: "administrativo", titulo: "Analista de RH", local: "Escritório", req: { exp: 2, esc: 4, ferr: ["Excel", "ATS"] }, desc: "Recrutamento fabril e administrativo, integração." },
  { id: "com", area: "administrativo", titulo: "Consultor Técnico Comercial", local: "Escritório + Visitas", req: { exp: 1, esc: 3, ferr: ["CRM", "Excel"] }, desc: "Atendimento a construtoras e propostas técnicas." },
  { id: "fin", area: "administrativo", titulo: "Assistente Financeiro", local: "Escritório", req: { exp: 1, esc: 3, ferr: ["Excel", "ERP"] }, desc: "Contas a pagar/receber e conciliação." }
];
