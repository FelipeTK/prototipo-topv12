import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { Download, Eraser, History, Save } from "lucide-react";
import {
  GmBtn,
  GmHelp,
  GmHistoricoModal,
  GmPage,
  GmSection,
  GmToolbar,
  formatarDataHora,
  gravarHistorico,
  lerHistorico,
  type HistoricoItem,
} from "../components/gm/GmPrimitives";

const HIST_KEY = "historico-regimes-atendimento";
const DADOS_KEY = "regimes-atendimento-vinculos";

type ColunaKey =
  | "ambulatorial"
  | "intEletiva"
  | "intUrgencia"
  | "emergencia"
  | "hospitalDia"
  | "domiciliar"
  | "telesaude";

type Linha = {
  id: string;
  regimeProcedimento: string;
} & Record<ColunaKey, boolean>;

const COLUNAS: { key: ColunaKey; label: string }[] = [
  { key: "ambulatorial", label: "Ambulatorial" },
  { key: "intEletiva", label: "Int.Eletiva" },
  { key: "intUrgencia", label: "Int.Urgência" },
  { key: "emergencia", label: "Emergência" },
  { key: "hospitalDia", label: "Hospital dia" },
  { key: "domiciliar", label: "Domiciliar" },
  { key: "telesaude", label: "Telesaúde" },
];

const REGIMES_PROCEDIMENTO = [
  "Consultório",
  "Ambulatorial",
  "Internação hospitalar",
  "Hospital dia",
  "Pronto socorro",
  "Remoção",
  "Domiciliar",
  "Centro cirúrgico",
  "Urgência/Emergência",
  "Telesaude",
];

function linhaVazia(nome: string, indice: number): Linha {
  return {
    id: String(indice + 1),
    regimeProcedimento: nome,
    ambulatorial: false,
    intEletiva: false,
    intUrgencia: false,
    emergencia: false,
    hospitalDia: false,
    domiciliar: false,
    telesaude: false,
  };
}

const DADOS_INICIAIS: Linha[] = REGIMES_PROCEDIMENTO.map(linhaVazia);

function clonar(linhas: Linha[]): Linha[] {
  return linhas.map((linha) => ({ ...linha }));
}

function lerDados(): Linha[] {
  try {
    const raw = JSON.parse(localStorage.getItem(DADOS_KEY) || "null");
    if (!Array.isArray(raw) || raw.length !== DADOS_INICIAIS.length) return clonar(DADOS_INICIAIS);
    return DADOS_INICIAIS.map((base, i) => {
      const salvo = raw[i] as Partial<Linha> | undefined;
      const next = { ...base };
      COLUNAS.forEach((coluna) => {
        next[coluna.key] = Boolean(salvo?.[coluna.key]);
      });
      return next;
    });
  } catch {
    return clonar(DADOS_INICIAIS);
  }
}

function linhaTodaMarcada(linha: Linha): boolean {
  return COLUNAS.every((coluna) => linha[coluna.key]);
}

function colunaTodaMarcada(linhas: Linha[], key: ColunaKey): boolean {
  return linhas.length > 0 && linhas.every((linha) => linha[key]);
}

function resumir(linhas: Linha[]): string {
  const marcados = linhas.reduce(
    (total, linha) => total + COLUNAS.filter((coluna) => linha[coluna.key]).length,
    0,
  );
  return `${marcados} vínculo(s) marcado(s)`;
}

const thStyle: CSSProperties = {
  padding: "7px 10px",
  textAlign: "center",
  fontWeight: 600,
  fontSize: 12,
  color: "#007f87",
  background: "#f5f9f9",
  borderBottom: "2px solid #007f87",
  whiteSpace: "nowrap",
};
const thLeft: CSSProperties = { ...thStyle, textAlign: "left" };
const thClick: CSSProperties = { ...thStyle, cursor: "pointer", userSelect: "none" };
const tdStyle: CSSProperties = {
  padding: "7px 10px",
  borderTop: "1px solid #eee",
  fontSize: 12,
  verticalAlign: "middle",
};
const tdCenter: CSSProperties = { ...tdStyle, textAlign: "center" };
const checkStyle: CSSProperties = {
  width: 15,
  height: 15,
  cursor: "pointer",
  accentColor: "#007f87",
};

export function RegimesAtendimento() {
  const [salvos, setSalvos] = useState<Linha[]>(() => lerDados());
  const [linhas, setLinhas] = useState<Linha[]>(() => clonar(lerDados()));
  const [histOpen, setHistOpen] = useState(false);
  const [historico, setHistorico] = useState<HistoricoItem[]>([]);

  const alterado = useMemo(() => JSON.stringify(linhas) !== JSON.stringify(salvos), [linhas, salvos]);

  const toggleCampo = (id: string, key: ColunaKey, valor: boolean) => {
    setLinhas((prev) => prev.map((linha) => (linha.id === id ? { ...linha, [key]: valor } : linha)));
  };

  const toggleLinha = (id: string, valor: boolean) => {
    setLinhas((prev) =>
      prev.map((linha) => {
        if (linha.id !== id) return linha;
        const next = { ...linha };
        COLUNAS.forEach((coluna) => {
          next[coluna.key] = valor;
        });
        return next;
      }),
    );
  };

  const toggleColuna = (key: ColunaKey) => {
    const marcar = !colunaTodaMarcada(linhas, key);
    setLinhas((prev) => prev.map((linha) => ({ ...linha, [key]: marcar })));
  };

  const limpar = useCallback(() => {
    setLinhas(clonar(salvos));
  }, [salvos]);

  const salvar = () => {
    localStorage.setItem(DADOS_KEY, JSON.stringify(linhas));
    setSalvos(clonar(linhas));
    gravarHistorico(HIST_KEY, [
      {
        id: `${Date.now()}-save`,
        dataHora: formatarDataHora(),
        usuario: "Administrador do Sistema",
        campo: "Regimes de Atendimento",
        valorAnterior: resumir(salvos),
        valorAtual: resumir(linhas),
      },
    ]);
    toast.success("Regimes de atendimento salvos com sucesso!");
  };

  const extrairCsv = () => {
    const cabecalho = ["Regime do procedimento", ...COLUNAS.map((coluna) => coluna.label), "Todos"];
    const corpo = linhas.map((linha) => [
      linha.regimeProcedimento,
      ...COLUNAS.map((coluna) => (linha[coluna.key] ? "S" : "N")),
      linhaTodaMarcada(linha) ? "S" : "N",
    ]);
    const csv = [cabecalho, ...corpo]
      .map((cols) => cols.map((valor) => `"${String(valor).replace(/"/g, '""')}"`).join(";"))
      .join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "regimes-atendimento.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Arquivo CSV gerado.");
  };

  return (
    <GmPage>
      <div style={{ marginBottom: 8, fontSize: 12, color: "#777" }}>
        TOP Saúde V12 &gt; Gestão Prestador &gt; Guia Médico &gt; Vinculação &gt;{" "}
        <strong style={{ color: "#333" }}>Regimes de Atendimento</strong>
      </div>

      <GmToolbar
        left={
          <>
            <GmBtn onClick={limpar} title="Limpar" disabled={!alterado}>
              <Eraser size={13} />
              Limpar
            </GmBtn>
            <GmBtn onClick={salvar} title="Salvar">
              <Save size={13} />
              Salvar
            </GmBtn>
          </>
        }
        right={
          <>
            <GmBtn onClick={extrairCsv} title="Baixar CSV dos regimes de atendimento">
              <Download size={13} />
              Extrair CSV
            </GmBtn>
            <GmBtn
              onClick={() => {
                setHistorico(lerHistorico(HIST_KEY));
                setHistOpen(true);
              }}
              title="Histórico"
            >
              <History size={13} />
              Histórico
            </GmBtn>
          </>
        }
      />

      <div style={{ fontWeight: 600, fontSize: 15, color: "#007f87", margin: "8px 0 4px" }}>
        Regimes de Atendimento
      </div>

      <GmSection title="Regime do procedimento x Regime de atendimento">
        <div className="gm-table-wrap">
          <table className="gm-table">
            <thead>
              <tr>
                <th style={thLeft}>Regime do procedimento</th>
                {COLUNAS.map((coluna) => (
                  <th
                    key={coluna.key}
                    style={thClick}
                    title="Marcar/desmarcar todos"
                    onClick={() => toggleColuna(coluna.key)}
                  >
                    {coluna.label}
                  </th>
                ))}
                <th style={thStyle} title="Marcar/desmarcar linha inteira">
                  Todos
                </th>
              </tr>
            </thead>
            <tbody>
              {linhas.map((linha, idx) => (
                <tr key={linha.id} style={{ background: idx % 2 === 0 ? "#fff" : "#fafafa" }}>
                  <td style={tdStyle}>{linha.regimeProcedimento}</td>
                  {COLUNAS.map((coluna) => (
                    <td key={coluna.key} style={tdCenter}>
                      <input
                        type="checkbox"
                        checked={linha[coluna.key]}
                        onChange={(e) => toggleCampo(linha.id, coluna.key, e.target.checked)}
                        style={checkStyle}
                        aria-label={`${linha.regimeProcedimento} - ${coluna.label}`}
                      />
                    </td>
                  ))}
                  <td style={tdCenter}>
                    <input
                      type="checkbox"
                      title="Marcar/desmarcar todos os regimes desta linha"
                      checked={linhaTodaMarcada(linha)}
                      onChange={(e) => toggleLinha(linha.id, e.target.checked)}
                      style={checkStyle}
                      aria-label={`${linha.regimeProcedimento} - Todos`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <GmHelp>
          Marque os regimes de atendimento vinculados a cada regime do procedimento. A coluna Todos marca ou
          desmarca a linha inteira.
        </GmHelp>
      </GmSection>

      <GmHistoricoModal open={histOpen} onClose={() => setHistOpen(false)} itens={historico} />
    </GmPage>
  );
}
