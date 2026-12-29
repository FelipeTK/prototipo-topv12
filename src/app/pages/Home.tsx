export function Home() {
  return (
    <div className="gm-page">
      <div className="gm-section">
        <div className="gm-section-title">Guia Médico</div>
        <div className="gm-section-body">
          <p style={{ margin: 0, color: "#555" }}>
            Protótipo alinhado às telas atuais do módulo Guia Médico (TS_000008). Selecione uma
            opção no menu lateral.
          </p>
          <ul style={{ marginTop: 12, color: "#555", lineHeight: 1.7 }}>
            <li>Ordenação e Raio: Ordenação do Guia Médico e Definição do Raio de Abrangência</li>
            <li>Especialidade Guia Médico</li>
            <li>Vinculações: Tipo de Estabelecimento x Especialidade, Especialidade Guia Médico, Tipo Prestador, Tipo Prestador x Grupo de Serviço e Regimes de Atendimento</li>
            <li>Observação: Cadastro de Observação, Título e Vinculação Obs. x Rede x Endereço</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
