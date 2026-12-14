import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { X, Printer, Plus, Trash2, Edit2, Check, Save, Send, Eye } from 'lucide-react';
// @ts-ignore
import html2pdf from 'html2pdf.js';
import { toast } from 'sonner';
import { useReactToPrint } from 'react-to-print';

interface GeradorContratoProps {
  aluno: any;
  isOpen: boolean;
  onClose: () => void;
}

const CLAUSULAS_FALLBACK = [
  "REPOSIÇÕES E REAGENDAMENTOS: A reposição de faltas será concedida exclusivamente mediante apresentação de atestado ou receita médica. Fica permitido o reagendamento de aulas no limite de apenas 1 (uma) vez ao mês.",
  "DA ADESÃO: A assinatura implica ciência e aceitação integral das condições vigentes. Solicitação de cancelamento posterior não afasta as obrigações assumidas.",
  "DA INADIMPLÊNCIA: Atrasos geram multa de 2% e juros de 1% a.m. Após 30 dias inadimplente, as aulas poderão ser suspensas até regularização, sem direito à reposição.",
  "FALTAS PELA ESCOLA: Cancelamentos motivados pela escola ou professor terão reposição integral em data a combinar.",
  "FERIADOS: As aulas que coincidirem com feriados não serão realizadas na data e serão remarcadas para a semana seguinte, prorrogando-se o término do contrato, de forma que o(a) CONTRATANTE receba a totalidade das aulas contratadas.",
  "PORTAL DO ALUNO: Acesso pessoal, intransferível e gratuito a materiais complementares. Sujeito a manutenções técnicas.",
  "CERTIFICADO: A emissão exige conclusão do curso, adimplência financeira e realização das atividades no Portal.",
  "ABANDONO: A ausência injustificada não cancela o contrato. As parcelas seguem devidas até a solicitação formal de cancelamento.",
  "TOLERÂNCIA: Limite de 15 minutos de atraso, sem reposição do tempo perdido, encerrando-se a aula no horário previsto original.",
  "DADOS E IMAGEM: Os dados pessoais são tratados conforme a LGPD (Lei nº 13.709/2018). O uso da imagem e voz do aluno para fins institucionais e de divulgação da escola depende da opção do(a) CONTRATANTE registrada no Termo de Uso de Imagem ao final deste contrato, podendo ser revogada a qualquer tempo por escrito.",
  "EQUIPAMENTOS: O contratante responsabiliza-se pelo ressarcimento de danos aos equipamentos da escola causados por mau uso. Exclui-se o desgaste natural.",
  "RESCISÃO PELO ALUNO: Vigência pelo período contratado. O cancelamento antecipado gera multa rescisória de 20% sobre o saldo das mensalidades restantes, pagável em até 3 dias úteis.",
  "NORMAS E RESCISÃO PELA ESCOLA: Exige-se respeito às normas. Inadimplência, mau comportamento ou danos ao patrimônio podem gerar advertência ou rescisão imediata do contrato pela escola.",
  "PROFESSORES: A escola reserva-se o direito de substituir professores, horários ou alterar metodologias, não justificando cancelamento isento de multa.",
  "FORO: Eleito o foro da Comarca de Cuiabá-MT para dirimir controvérsias judiciais decorrentes deste contrato."
];

export default function GeradorContrato({ aluno, isOpen, onClose }: GeradorContratoProps) {
  if (!isOpen || !aluno) return null;

  const matricula = aluno.matriculas?.[0];
  const numeroContrato = (aluno.contratos?.length || 0) + 1;
  
  const [clausulas, setClausulas] = useState<string[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  
  const [novoResponsavel, setNovoResponsavel] = useState(aluno.responsavel_nome || "");
  const [novoCpf, setNovoCpf] = useState(aluno.responsavel_cpf || aluno.cpf || "");
  
  const [novoEndereco, setNovoEndereco] = useState(aluno.endereco || "");
  const [novoEmail, setNovoEmail] = useState(aluno.email || "");
  
  const [valorPlano, setValorPlano] = useState(matricula?.valor_parcela?.toString() || "370");
  const [qtdParcelas, setQtdParcelas] = useState(matricula?.total_parcelas?.toString() || "6");
  const [diaVencimento, setDiaVencimento] = useState(matricula?.dia_vencimento?.toString() || "10");
  const [cursoNome, setCursoNome] = useState(matricula?.cursos?.nome || "Música");
  const duracaoInicial = (m: any) => `${m?.duracao_aula_minutos || m?.pacotes?.duracao_aula_minutos || 50} minutos`;
  const qtdAulasInicial = (m: any) => m?.tipo_contrato === 'avulso' && Number(m?.intervalo_dias) > 0 && Number(m.intervalo_dias) !== 7 ? `1 aula a cada ${m.intervalo_dias} dias` : '1 aula por semana';
  const [duracaoAula, setDuracaoAula] = useState(duracaoInicial(matricula));
  const [qtdAulas, setQtdAulas] = useState(qtdAulasInicial(matricula));
  const [observacoes, setObservacoes] = useState<string>(matricula?.observacoes_contrato || "");
  const [formaPagamento, setFormaPagamento] = useState<string>(matricula?.forma_pagamento || "mensal");
  const [parcelasCartao, setParcelasCartao] = useState(matricula?.parcelas_cartao?.toString() || "12");
  const [vigenciaMeses, setVigenciaMeses] = useState(matricula?.vigencia_meses?.toString() || (matricula?.forma_pagamento && matricula.forma_pagamento !== 'mensal' ? "12" : (matricula?.total_parcelas?.toString() || "6")));
  const [totalAulas, setTotalAulas] = useState((matricula?.aulas_total_contrato || matricula?.pacotes?.total_aulas || "").toString());
  const [vigenciaManual, setVigenciaManual] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewError, setPreviewError] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const aVista = formaPagamento !== 'mensal';

  const [loading, setLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTemplate();
  }, []);

  useEffect(() => {
    if (isOpen && aluno) {
      setNovoResponsavel(aluno.responsavel_nome || "");
      setNovoCpf(aluno.responsavel_cpf || aluno.cpf || "");
      setNovoEndereco(aluno.endereco || "");
      setNovoEmail(aluno.email || "");
      
      const matricula = aluno.matriculas?.[0];
      setValorPlano(matricula?.valor_parcela?.toString() || "370");
      setQtdParcelas(matricula?.total_parcelas?.toString() || "6");
      setDiaVencimento(matricula?.dia_vencimento?.toString() || "10");
      setCursoNome(matricula?.cursos?.nome || "Música");
      setDuracaoAula(duracaoInicial(matricula));
      setQtdAulas(qtdAulasInicial(matricula));
      setObservacoes(matricula?.observacoes_contrato || "");
      setFormaPagamento(matricula?.forma_pagamento || "mensal");
      setParcelasCartao(matricula?.parcelas_cartao?.toString() || "12");
      setVigenciaMeses(matricula?.vigencia_meses?.toString() || (matricula?.forma_pagamento && matricula.forma_pagamento !== 'mensal' ? "12" : (matricula?.total_parcelas?.toString() || "6")));
      setTotalAulas((matricula?.aulas_total_contrato || matricula?.pacotes?.total_aulas || "").toString());
    }
  }, [isOpen, aluno]);

  // No contrato mensal o prazo é o número de parcelas (6 parcelas = 6 meses), até a pessoa editar o prazo manualmente
  useEffect(() => {
    if (!vigenciaManual && !aVista && Number(qtdParcelas) > 0) setVigenciaMeses(String(qtdParcelas));
  }, [qtdParcelas, aVista, vigenciaManual]);

  // Texto do contrato vem do servidor (mesmo gerador usado na Área do Aluno), evitando divergências
  const fetchPreview = async (): Promise<string> => {
    const res = await fetch('/api/contratos/preview', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`
      },
      body: JSON.stringify({
        alunoNome: aluno.nome,
        responsavelNome: novoResponsavel,
        cpf: novoCpf,
        endereco: novoEndereco,
        cursoNome,
        duracaoAula,
        qtdAulas,
        valorPlano,
        diaVencimento,
        qtdParcelas: aVista ? 1 : qtdParcelas,
        formaPagamento,
        parcelasCartao,
        totalAulas,
        vigenciaMeses,
        observacoes,
        clausulas: clausulas.length > 0 ? clausulas : CLAUSULAS_FALLBACK
      })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.html) {
      throw new Error(data.error || (res.status === 404 ? 'Servidor desatualizado (rota de prévia não encontrada).' : `Erro ${res.status} ao gerar o contrato.`));
    }
    return data.html;
  };

  useEffect(() => {
    if (clausulas.length === 0) return;
    const timer = setTimeout(async () => {
      try {
        setPreviewHtml(await fetchPreview());
        setPreviewError("");
      } catch (e: any) {
        console.warn('[GeradorContrato] Erro ao gerar prévia:', e);
        setPreviewError(e?.message || 'Erro ao gerar o contrato.');
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [clausulas, novoResponsavel, novoCpf, novoEndereco, cursoNome, duracaoAula, qtdAulas, valorPlano, diaVencimento, qtdParcelas, formaPagamento, parcelasCartao, totalAulas, vigenciaMeses, observacoes]);

  // Garante o texto atualizado antes de imprimir/visualizar/enviar
  const ensurePreview = async (): Promise<string | null> => {
    try {
      const html = await fetchPreview();
      flushSync(() => {
        setPreviewHtml(html);
        setPreviewError("");
      });
      return html;
    } catch (e: any) {
      const msg = e?.message || 'Erro ao gerar o contrato.';
      setPreviewError(msg);
      toast.error(`Não foi possível gerar o contrato: ${msg}`);
      return null;
    }
  };

  const fetchTemplate = async () => {
    try {
      const res = await fetch('/api/contratos/template', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.clausulas && data.clausulas.length > 0) {
          setClausulas(data.clausulas);
          return;
        }
      }
      setClausulas(CLAUSULAS_FALLBACK);
    } catch (error) {
      setClausulas(CLAUSULAS_FALLBACK);
    }
  };

  const saveTemplate = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/contratos/template', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`
        },
        body: JSON.stringify({ clausulas })
      });
      if (res.ok) toast.success("Template de contrato salvo com sucesso!");
      else toast.error("Erro ao salvar template");
    } catch (e) {
      toast.error("Erro de conexão");
    } finally {
      setLoading(false);
    }
  };

  const generateHtml = () => {
    if (!printRef.current) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = printRef.current.innerHTML;
    // Forçar exibição para capturar o HTML
    tempDiv.style.display = 'block';
    return tempDiv.innerHTML;
  };

  const printContrato = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Contrato_${aluno.nome.replace(/\s+/g, '_')}`,
    pageStyle: `@page { size: A4; margin: 12mm; } @media print { body { visibility: visible !important; background: #fff !important; } .print-area { position: static !important; width: 100% !important; } }`,
  });

  const handlePrintPdf = async () => {
    const html = await ensurePreview();
    if (html) printContrato();
  };

  const handleVerContrato = async () => {
    const html = await ensurePreview();
    if (html) setShowPreview(true);
  };

  const handleSendEmail = async () => {
    if (!novoEmail) return toast.error("Preencha o e-mail do aluno para enviar.");
    
    const conteudo_html = await ensurePreview();
    if (!conteudo_html) return;

    // Confere o que o aluno vai ver antes de enviar
    const resumoPagamento = aVista
      ? `R$ ${valorPlano} À VISTA (${formaPagamento === 'cartao_credito' ? `cartão${Number(parcelasCartao) > 1 ? ` em ${parcelasCartao}x` : ''}` : formaPagamento})`
      : `${qtdParcelas} parcela(s) de R$ ${valorPlano}, vencimento dia ${diaVencimento}`;
    const confirmou = window.confirm(
      `Confira antes de enviar para ${novoEmail}:\n\n` +
      `• Prazo: ${vigenciaMeses} mês(es)\n` +
      `• Aulas: ${totalAulas || 'não informado'}\n` +
      `• Pagamento: ${resumoPagamento}\n\n` +
      `Enviar o contrato assim?`
    );
    if (!confirmou) return;

    const dados_dinamicos = {
      responsavel: novoResponsavel,
      cpf: novoCpf,
      endereco: novoEndereco,
      cursoNome,
      valorPlano,
      qtdParcelas: aVista ? 1 : qtdParcelas,
      diaVencimento,
      duracaoAula,
      qtdAulas,
      formaPagamento,
      parcelasCartao: formaPagamento === 'cartao_credito' ? parcelasCartao : null,
      totalAulas,
      vigenciaMeses,
      observacoes
    };

    try {
      setIsSending(true);
      const res = await fetch('/api/contratos/enviar', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('acorde_token')}`
        },
        body: JSON.stringify({
          aluno_id: aluno.id,
          email_aluno: novoEmail,
          dados_dinamicos,
          conteudo_html
        })
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Contrato enviado por e-mail com sucesso!");
        onClose();
      } else {
        toast.error("Erro ao enviar: " + (data.error || "Desconhecido"));
      }
    } catch (e) {
      toast.error("Erro de conexão ao enviar contrato.");
    } finally {
      setIsSending(false);
    }
  };

  const handleSalvar = async () => {
    const conteudo_html = await ensurePreview();
    if (!conteudo_html) return;
    try {
      setIsSaving(true);
      const res = await fetch('/api/contratos/salvar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${localStorage.getItem('acorde_token')}` },
        body: JSON.stringify({
          aluno_id: aluno.id,
          matricula_id: matricula?.id,
          conteudo_html,
          dados_dinamicos: {
            responsavel: novoResponsavel, cpf: novoCpf, endereco: novoEndereco, cursoNome, valorPlano,
            qtdParcelas: aVista ? 1 : qtdParcelas, diaVencimento, duracaoAula, qtdAulas, formaPagamento,
            parcelasCartao: formaPagamento === 'cartao_credito' ? parcelasCartao : null,
            totalAulas, vigenciaMeses, observacoes
          }
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return toast.error('Erro ao salvar: ' + (data.error || res.status));
      if (matricula) Object.assign(matricula, { aulas_total_contrato: Number(totalAulas) || matricula.aulas_total_contrato, vigencia_meses: Number(vigenciaMeses) || matricula.vigencia_meses, observacoes_contrato: observacoes });
      toast.success(data.havia_assinado
        ? 'Contrato salvo! Como o anterior já estava assinado, foi criado um novo para o aluno assinar.'
        : 'Contrato salvo!');
    } catch {
      toast.error('Erro de conexão ao salvar.');
    } finally {
      setIsSaving(false);
    }
  };

  const saveEdit = (index: number) => {
    const novas = [...clausulas];
    novas[index] = editText;
    setClausulas(novas);
    setEditingIndex(null);
  };

  const removeClause = (index: number) => {
    setClausulas(clausulas.filter((_, i) => i !== index));
  };

  const addClause = () => {
    setClausulas([...clausulas, "Nova cláusula (clique para editar)"]);
  };

  // Tablet/PC (visual novo): campo com rótulo. Função simples (não é componente) para não perder o foco ao digitar.
  const campoNovo = (rotulo: string, campo: React.ReactNode, className?: string) => (
    <div className={className}>
      <label className="crm-label">{rotulo}</label>
      {campo}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm md:bg-[rgb(26_19_14/55%)] md:backdrop-blur-[3px]">
      
      {/* ===== Celular: visual antigo (não mexer) ===== */}
      <div className="bg-[#fff8f6] w-[95%] max-w-6xl max-h-[90vh] border-4 border-black shadow-[8px_8px_0_#000] overflow-hidden flex flex-col md:hidden">
        <div className="p-4 md:p-6 border-b-4 border-black flex flex-wrap items-center justify-between shrink-0 bg-[#feccba] gap-4">
          <div>
            <h2 className="text-xl font-black text-black uppercase italic tracking-tighter">Gerador de Contrato</h2>
            <p className="text-[10px] font-black text-[#8e7164] uppercase tracking-widest">Personalize e emita o contrato para {aluno.nome}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={handleVerContrato}
              className="bg-white text-black px-4 py-2 border-2 border-black font-black uppercase text-[10px] shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none flex items-center gap-2"
            >
              <Eye className="w-3 h-3" /> VER CONTRATO
            </button>
            <button 
              onClick={handlePrintPdf}
              className="bg-[#261812] text-white px-4 py-2 border-2 border-black font-black uppercase text-[10px] shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none flex items-center gap-2"
            >
              <Printer className="w-3 h-3" /> GERAR PDF
            </button>
            <button 
              onClick={handleSalvar} disabled={isSaving}
              className="bg-emerald-500 text-white px-4 py-2 border-2 border-black font-black uppercase text-[10px] shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-3 h-3" /> {isSaving ? 'SALVANDO...' : 'SALVAR'}
            </button>
            <button 
              onClick={handleSendEmail} disabled={isSending}
              className="bg-[#ff6b00] text-white px-4 py-2 border-2 border-black font-black uppercase text-[10px] shadow-[4px_4px_0_#000] active:translate-y-1 active:shadow-none flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-3 h-3" /> {isSending ? 'ENVIANDO...' : 'ENVIAR POR E-MAIL'}
            </button>
            <button onClick={onClose} className="bg-white border-2 border-black p-1.5 shadow-[2px_2px_0_#000] active:translate-y-0.5 active:shadow-none">
              <X className="w-4 h-4 text-black" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-4 md:p-8 bg-[#1a0f0a] flex flex-col md:flex-row gap-6 custom-scrollbar">
          
          <div className="w-full md:w-1/3 flex flex-col gap-6">
            <div className="bg-[#fff8f6] p-4 border-4 border-black shadow-[4px_4px_0_#000]">
              <h3 className="text-[10px] font-black text-black uppercase tracking-widest mb-4 border-b-2 border-black pb-2">DADOS DO ALUNO / RESPONSÁVEL</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Responsável Legal</label>
                  <input type="text" value={novoResponsavel} onChange={e => setNovoResponsavel(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                </div>
                <div className="w-full">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">CPF</label>
                    <input type="text" value={novoCpf} onChange={e => setNovoCpf(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                <div>
                  <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">E-mail (Para Envio do Contrato)</label>
                  <input type="email" value={novoEmail} onChange={e => setNovoEmail(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                </div>
                <div>
                  <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Endereço</label>
                  <input type="text" value={novoEndereco} onChange={e => setNovoEndereco(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                </div>
              </div>
            </div>

            <div className="bg-[#fff8f6] p-4 border-4 border-black shadow-[4px_4px_0_#000]">
              <h3 className="text-[10px] font-black text-black uppercase tracking-widest mb-4 border-b-2 border-black pb-2">CURSO E FINANCEIRO</h3>
              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Curso Matriculado</label>
                  <input type="text" value={cursoNome} onChange={e => setCursoNome(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Duração da Aula</label>
                    <input type="text" value={duracaoAula} onChange={e => setDuracaoAula(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Qtd na Semana</label>
                    <input type="text" value={qtdAulas} onChange={e => setQtdAulas(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Total de Aulas</label>
                    <input type="number" value={totalAulas} onChange={e => setTotalAulas(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Vigência (Meses)</label>
                    <input type="number" value={vigenciaMeses} onChange={e => { setVigenciaManual(true); setVigenciaMeses(e.target.value); }} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Forma de Pagamento</label>
                  <select value={formaPagamento} onChange={e => setFormaPagamento(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]">
                    <option value="mensal">Mensalidades</option>
                    <option value="cartao_credito">À vista – Cartão de crédito (parcelado na fatura)</option>
                    <option value="pix">À vista – PIX</option>
                    <option value="dinheiro">À vista – Dinheiro</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Observações específicas (entram no contrato)</label>
                  <textarea rows={3} value={observacoes} onChange={e => setObservacoes(e.target.value)} placeholder="Ex.: Aulas combinadas às quintas, 18h." className="w-full px-2 py-1.5 bg-white border-2 border-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                </div>
                {aVista ? (
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Valor Total</label>
                    <input type="text" value={valorPlano} onChange={e => setValorPlano(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                  {formaPagamento === 'cartao_credito' && (
                    <div className="flex-1">
                      <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Parcelas no Cartão</label>
                      <input type="number" min={1} value={parcelasCartao} onChange={e => setParcelasCartao(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                    </div>
                  )}
                </div>
                ) : (
                <div className="flex gap-2">
                  <div className="w-1/3">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Mensalidade</label>
                    <input type="text" value={valorPlano} onChange={e => setValorPlano(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                  <div className="w-1/3">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Parcelas</label>
                    <input type="text" value={qtdParcelas} onChange={e => setQtdParcelas(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                  <div className="w-1/3">
                    <label className="text-[10px] font-black text-[#8e7164] uppercase block mb-1">Dia Venc.</label>
                    <input type="text" value={diaVencimento} onChange={e => setDiaVencimento(e.target.value)} className="w-full px-2 py-1.5 bg-white border-2 border-black font-black text-xs text-black outline-none focus:bg-[#ffeae1]" />
                  </div>
                </div>
                )}
              </div>
            </div>
          </div>

          <div className="w-full md:w-2/3 bg-[#fff8f6] p-4 md:p-6 border-4 border-black shadow-[4px_4px_0_#000] flex flex-col">
            <div className="flex items-center justify-between mb-4 border-b-2 border-black pb-2">
              <h3 className="text-[10px] font-black text-black uppercase tracking-widest">Cláusulas Contratuais</h3>
              <div className="flex gap-3">
                <button onClick={addClause} className="text-[9px] font-black text-[#ff6b00] flex items-center gap-1 hover:underline">
                  <Plus className="w-3 h-3" /> ADD_ITEM
                </button>
                <button onClick={saveTemplate} disabled={loading} className="text-[9px] font-black text-black flex items-center gap-1 hover:underline">
                  <Save className="w-3 h-3" /> SALVAR_PADRÃO
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto pr-2 space-y-3 custom-scrollbar">
              {clausulas.map((clausula, idx) => (
                <div key={idx} className="group relative border-2 border-black p-3 bg-white shadow-[2px_2px_0_#000]">
                  <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                    <button onClick={() => { setEditingIndex(idx); setEditText(clausula); }} className="p-1 bg-black text-white border border-black"><Edit2 className="w-3 h-3" /></button>
                    <button onClick={() => removeClause(idx)} className="p-1 bg-red-500 text-white border border-black"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  <div className="flex gap-2">
                    <span className="text-[10px] font-black text-[#ff6b00] pt-0.5">{idx + 1}.</span>
                    {editingIndex === idx ? (
                      <div className="flex-1 flex flex-col gap-2">
                        <textarea 
                          value={editText} 
                          onChange={e => setEditText(e.target.value)} 
                          className="w-full text-xs font-black p-2 border-2 border-black outline-none bg-[#ffeae1]"
                          rows={4}
                        />
                        <button onClick={() => saveEdit(idx)} className="self-end px-3 py-1 bg-black text-white text-[9px] font-black uppercase flex items-center gap-1">
                          <Check className="w-3 h-3" /> OK
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] font-black text-black leading-relaxed uppercase">{clausula}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ===== Tablet/PC: visual novo ===== */}
      <div className="crm-modal hidden md:flex flex-col !overflow-hidden" style={{ width: 'min(96vw, 1360px)', height: 'min(92dvh, 900px)', maxHeight: '92dvh' }} role="dialog" aria-modal="true">
        <div className="crm-modal-head flex-wrap shrink-0">
          <div className="min-w-0">
            <div className="crm-kicker !mb-1">Gerador de contrato</div>
            <h2 className="crm-card-title !text-xl truncate">{aluno.nome}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleVerContrato} className="crm-btn crm-btn-ghost">
              <Eye size={18} /> Ver contrato
            </button>
            <button type="button" onClick={handlePrintPdf} className="crm-btn crm-btn-ghost">
              <Printer size={18} /> Gerar PDF
            </button>
            <button type="button" onClick={handleSalvar} disabled={isSaving} className="crm-btn crm-btn-soft">
              <Save size={18} /> {isSaving ? 'Salvando...' : 'Salvar'}
            </button>
            <button type="button" onClick={handleSendEmail} disabled={isSending} className="crm-btn">
              <Send size={18} /> {isSending ? 'Enviando...' : 'Enviar por e-mail'}
            </button>
            <button type="button" onClick={onClose} className="crm-btn crm-btn-ghost crm-btn-icon" aria-label="Fechar">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex-1 min-h-0 grid" style={{ gridTemplateColumns: 'minmax(360px, 5fr) 7fr' }}>
          {/* Dados do contrato */}
          <div className="overflow-y-auto p-5 flex flex-col gap-5 border-r" style={{ borderColor: 'var(--crm-line)', background: 'var(--crm-bg)' }}>
            <section className="flex flex-col gap-3">
              <h3 className="crm-stat-label">Aluno / responsável</h3>
              {campoNovo('Responsável legal', <input type="text" value={novoResponsavel} onChange={e => setNovoResponsavel(e.target.value)} className="crm-input" />)}
              <div className="grid grid-cols-2 gap-3">
                {campoNovo('CPF', <input type="text" value={novoCpf} onChange={e => setNovoCpf(e.target.value)} className="crm-input" />)}
                {campoNovo('E-mail (para enviar)', <input type="email" value={novoEmail} onChange={e => setNovoEmail(e.target.value)} className="crm-input" />)}
              </div>
              {campoNovo('Endereço', <input type="text" value={novoEndereco} onChange={e => setNovoEndereco(e.target.value)} className="crm-input" />)}
            </section>

            <hr className="crm-divider" />

            <section className="flex flex-col gap-3">
              <h3 className="crm-stat-label">Curso</h3>
              {campoNovo('Curso matriculado', <input type="text" value={cursoNome} onChange={e => setCursoNome(e.target.value)} className="crm-input" />)}
              <div className="grid grid-cols-2 gap-3">
                {campoNovo('Duração da aula', <input type="text" value={duracaoAula} onChange={e => setDuracaoAula(e.target.value)} className="crm-input" />)}
                {campoNovo('Aulas na semana', <input type="text" value={qtdAulas} onChange={e => setQtdAulas(e.target.value)} className="crm-input" />)}
                {campoNovo('Total de aulas', <input type="number" value={totalAulas} onChange={e => setTotalAulas(e.target.value)} className="crm-input" />)}
                {campoNovo('Prazo (meses)', <input type="number" value={vigenciaMeses} onChange={e => { setVigenciaManual(true); setVigenciaMeses(e.target.value); }} className="crm-input" />)}
              </div>
            </section>

            <hr className="crm-divider" />

            <section className="flex flex-col gap-3">
              <h3 className="crm-stat-label">Pagamento</h3>
              {campoNovo('Forma de pagamento', (
                <select value={formaPagamento} onChange={e => setFormaPagamento(e.target.value)} className="crm-select">
                  <option value="mensal">Mensalidades</option>
                  <option value="cartao_credito">À vista – Cartão de crédito (parcelado na fatura)</option>
                  <option value="pix">À vista – PIX</option>
                  <option value="dinheiro">À vista – Dinheiro</option>
                </select>
              ))}
              {aVista ? (
                <div className="grid grid-cols-2 gap-3">
                  {campoNovo('Valor total (R$)', <input type="text" value={valorPlano} onChange={e => setValorPlano(e.target.value)} className="crm-input" />)}
                  {formaPagamento === 'cartao_credito' && campoNovo('Parcelas no cartão', <input type="number" min={1} value={parcelasCartao} onChange={e => setParcelasCartao(e.target.value)} className="crm-input" />)}
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-3">
                  {campoNovo('Mensalidade (R$)', <input type="text" value={valorPlano} onChange={e => setValorPlano(e.target.value)} className="crm-input" />)}
                  {campoNovo('Parcelas', <input type="text" value={qtdParcelas} onChange={e => setQtdParcelas(e.target.value)} className="crm-input" />)}
                  {campoNovo('Dia do vencimento', <input type="text" value={diaVencimento} onChange={e => setDiaVencimento(e.target.value)} className="crm-input" />)}
                </div>
              )}
              {campoNovo('Observações (entram no contrato)', <textarea rows={3} value={observacoes} onChange={e => setObservacoes(e.target.value)} placeholder="Ex.: Aulas combinadas às quintas, 18h." className="crm-textarea" />)}
            </section>
          </div>

          {/* Cláusulas */}
          <div className="flex flex-col min-h-0">
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b shrink-0" style={{ borderColor: 'var(--crm-line)' }}>
              <h3 className="crm-card-title">Cláusulas do contrato <span className="crm-pill">{clausulas.length}</span></h3>
              <div className="flex gap-2">
                <button type="button" onClick={addClause} className="crm-btn crm-btn-soft crm-btn-sm !min-h-[44px]">
                  <Plus size={16} /> Adicionar
                </button>
                <button type="button" onClick={saveTemplate} disabled={loading} className="crm-btn crm-btn-ghost crm-btn-sm !min-h-[44px]" title="Usar estas cláusulas como padrão nos próximos contratos">
                  <Save size={16} /> Salvar como padrão
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-5 crm-list">
              {clausulas.map((clausula, idx) => (
                <div key={idx} className="crm-row !items-start !py-3">
                  <span className="crm-pill crm-pill-orange shrink-0 mt-0.5">{idx + 1}</span>
                  {editingIndex === idx ? (
                    <div className="flex-1 flex flex-col gap-2">
                      <textarea
                        value={editText}
                        onChange={e => setEditText(e.target.value)}
                        className="crm-textarea"
                        rows={4}
                      />
                      <button type="button" onClick={() => saveEdit(idx)} className="crm-btn crm-btn-sm !min-h-[44px] self-end">
                        <Check size={16} /> Pronto
                      </button>
                    </div>
                  ) : (
                    <p className="flex-1 text-sm leading-relaxed">{clausula}</p>
                  )}
                  {editingIndex !== idx && (
                    <div className="flex gap-1.5 shrink-0">
                      <button type="button" onClick={() => { setEditingIndex(idx); setEditText(clausula); }} className="crm-btn crm-btn-ghost crm-btn-sm !w-11 !min-h-[44px] !p-0" aria-label="Editar cláusula" title="Editar">
                        <Edit2 size={16} />
                      </button>
                      <button type="button" onClick={() => removeClause(idx)} className="crm-btn crm-btn-danger crm-btn-sm !w-11 !min-h-[44px] !p-0" aria-label="Remover cláusula" title="Remover">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {previewError && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-red-600 text-white border-2 border-black px-4 py-2 text-[10px] font-black uppercase shadow-[4px_4px_0_#000] z-[101] md:border-0 md:rounded-full md:normal-case md:text-sm md:font-semibold md:px-5 md:py-3 md:shadow-lg">
          Erro ao gerar contrato: {previewError}
        </div>
      )}

      {/* Visualização do contrato completo */}
      {showPreview && (
        <div className="fixed inset-0 z-[110] bg-black/80 flex items-center justify-center p-4" onClick={() => setShowPreview(false)}>
          <div className="bg-white w-full max-w-4xl max-h-[90vh] border-4 border-black shadow-[8px_8px_0_#000] flex flex-col md:border-0 md:rounded-[22px] md:overflow-hidden md:shadow-[0_30px_80px_-20px_rgb(0_0_0/45%)]" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-3 border-b-4 border-black bg-[#feccba] shrink-0 md:px-5 md:py-3 md:border-b md:border-[var(--crm-line)] md:bg-[var(--crm-surface)]">
              <h3 className="text-sm font-black text-black uppercase md:normal-case md:text-base md:font-extrabold md:text-[var(--crm-ink)]">Contrato completo – {aluno.nome}</h3>
              <div className="flex gap-2">
                <button onClick={handlePrintPdf} className="bg-[#261812] text-white px-3 py-1.5 border-2 border-black font-black uppercase text-[10px] flex items-center gap-1 md:hidden">
                  <Printer className="w-3 h-3" /> GERAR PDF
                </button>
                <button onClick={() => setShowPreview(false)} className="bg-white border-2 border-black p-1.5 md:hidden">
                  <X className="w-4 h-4 text-black" />
                </button>
                <span className="hidden md:flex gap-2">
                  <button type="button" onClick={handlePrintPdf} className="crm-btn">
                    <Printer size={18} /> Gerar PDF
                  </button>
                  <button type="button" onClick={() => setShowPreview(false)} className="crm-btn crm-btn-ghost crm-btn-icon" aria-label="Fechar">
                    <X size={20} />
                  </button>
                </span>
              </div>
            </div>
            <div className="overflow-auto custom-scrollbar" dangerouslySetInnerHTML={{ __html: previewHtml }} />
          </div>
        </div>
      )}

      {/* Conteúdo Oculto para Geração de PDF e Captura HTML */}
      <div className="fixed opacity-0 pointer-events-none z-[-1]">
        {/* print-area: o CSS global de impressão (index.css) esconde tudo que não tiver essa classe */}
        <div ref={printRef} className="print-area bg-white" style={{ width: '800px', color: '#000', backgroundColor: '#fff' }} dangerouslySetInnerHTML={{ __html: previewHtml }} />
      </div>

    </div>
  );
}
