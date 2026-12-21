// Dados da Silvia. Valores com "estimado: true" aparecem com ~ no painel.
// Como editar:
//   valor + inicio + fim  -> valor fixo por mês, dentro do período (fim é opcional)
//   porMes                -> valores diferentes por mês. Aceita "2027-03" ou faixa "2027-03:2027-11"
window.FINANCAS_DADOS = window.FINANCAS_DADOS || [];
window.FINANCAS_DADOS.push({
  "pessoa": "Silvia",
  "entradas": [
    { "descricao": "Recebimento mensal (Kobana)", "valor": 9000, "inicio": "2027-01" }
  ],
  "gastos": [
    { "categoria": "Casa", "descricao": "Internet", "valor": 85, "inicio": "2027-01" },
    { "categoria": "Casa", "descricao": "Celular", "valor": 60, "inicio": "2027-01" },
    { "categoria": "Casa", "descricao": "Mercado e comida", "valor": 400, "inicio": "2027-01" },

    { "categoria": "Lara", "descricao": "Escola", "valor": 1021.07, "inicio": "2027-02" },
    { "categoria": "Lara", "descricao": "Natação (com desconto)", "valor": 193.5, "inicio": "2027-01", "estimado": true },
    { "categoria": "Lara", "descricao": "Atividade extra (ballet ou futebol)", "valor": 150, "inicio": "2027-01" },
    { "categoria": "Lara", "descricao": "Nutricionista", "valor": 70, "inicio": "2027-01", "estimado": true },
    { "categoria": "Lara", "descricao": "Fraldas (média de 300 a 400)", "valor": 350, "inicio": "2027-01", "estimado": true },

    { "categoria": "Empresa", "descricao": "Contabilidade", "valor": 280, "inicio": "2027-01", "estimado": true },
    { "categoria": "Empresa", "descricao": "Imposto 6% da NF", "valor": 594, "inicio": "2027-01" },
    { "categoria": "Empresa", "descricao": "INSS", "valor": 179, "inicio": "2027-01" },

    { "categoria": "Claudia", "descricao": "Salário (com descontos)", "valor": 1600, "inicio": "2027-01", "estimado": true },
    { "categoria": "Claudia", "descricao": "Passagem (média de 380 a 440)", "valor": 410, "inicio": "2027-01", "estimado": true },
    { "categoria": "Claudia", "descricao": "Imposto (média)", "valor": 400, "inicio": "2027-01" },

    { "categoria": "Cartões", "descricao": "Nubank Empresa",
      "porMes": { "2027-01": 1572.64, "2027-02": 1373.88, "2027-03:2027-11": 984.47 } },
    { "categoria": "Cartões", "descricao": "Nubank pessoal",
      "porMes": { "2027-01": 1773.75, "2027-02": 1058.30, "2027-03:2027-05": 776.60 } },
    { "categoria": "Cartões", "descricao": "Inter",
      "porMes": { "2027-01": 4605.52, "2027-02": 2181.63, "2027-03": 2121.43, "2027-04": 776.52,
                  "2027-05": 132.02, "2027-06": 71.25, "2027-07:2027-09": 9.99 } },
    { "categoria": "Cartões", "descricao": "Ponte do imposto de dez (Pix no crédito, sem taxa)",
      "porMes": { "2027-01": 394 }, "estimado": true },

    { "categoria": "Empréstimos", "descricao": "Empréstimo 1 (11 parcelas restantes)", "valor": 429.61, "inicio": "2027-01", "fim": "2027-11" },
    { "categoria": "Empréstimos", "descricao": "Empréstimo 2 (10 parcelas restantes)", "valor": 695.68, "inicio": "2027-01", "fim": "2027-10" }
  ]
});
