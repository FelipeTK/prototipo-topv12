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
            <li>Especialidade: Especialidade do Guia Médico, Tipo de Estabelecimento x Especialidade, Vinculação da Especialidade, Tipo Prestador x Tipo de Busca e Tipo Prestador x Grupo de Serviço</li>
            <li>Vinculação: Regimes de Atendimento</li>
            <li>Observação: Cadastro de Observação, Título e Vinculação Obs. x Rede x Endereço</li>
            <li>Geração PDF de Rede</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
