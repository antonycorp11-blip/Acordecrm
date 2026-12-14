// @ts-nocheck
import React, { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { 
  Upload, 
  FileSpreadsheet, 
  UserPlus, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  ArrowLeft,
  Search,
  Users,
  Clock,
  CreditCard,
  Save,
  Loader2,
  Phone,
  Mail,
  MapPin,
  Calendar,
  FileText
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { Pagina, CabecalhoPagina, Botao, Busca, Pilula, Vazio, Avatar } from '../components/crm/ui';

interface ExtractedStudent {
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  endereco: string;
  data_nascimento: string;
  responsavel_nome: string;
  responsavel_telefone: string;
  responsavel_cpf: string;
  // Campos extras que podem vir da planilha
  [key: string]: any;
}

const initialFormData = {
  curso_id: '',
  professor_id: '',
  dia_semana: 'segunda',
  horario: '14:00',
  pacote_id: '',
  aulas_restantes: 4,
  reposicoes: '',
  faturas_pendentes: '',
  fatura_mes_atraso: false,
  valor_parcela: '',
  dia_vencimento: 10,
  valor_desconto: '',
  responsavel_nome: '',
  responsavel_telefone: '',
  responsavel_cpf: '',
  total_parcelas: 12
};

export default function Migracao() {
  const [file, setFile] = useState<File | null>(null);
  const [extractedStudents, setExtractedStudents] = useState<any[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Database options
  const [cursos, setCursos] = useState<any[]>([]);
  const [professores, setProfessores] = useState<any[]>([]);
  const [pacotes, setPacotes] = useState<any[]>([]);

  // Migration form state
  const [formData, setFormData] = useState(initialFormData);

  const calculateAge = (dob: string) => {
    if (!dob) return null;
    try {
      const parts = dob.split('/');
      if (parts.length !== 3) return null;
      const birthDate = new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
      return age;
    } catch { return null; }
  };

  const fetchPending = async () => {
    const token = localStorage.getItem('acorde_token');
    const res = await fetch('/api/migracao/alunos', {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    setExtractedStudents(data);
  };

  useEffect(() => {
    const token = localStorage.getItem('acorde_token');
    const headers = { 'Authorization': `Bearer ${token}` };

    fetch('/api/cursos', { headers }).then(res => res.json()).then(data => setCursos(data));
    fetch('/api/professores', { headers }).then(res => res.json()).then(data => setProfessores(data));
    fetch('/api/pacotes', { headers }).then(res => res.json()).then(data => setPacotes(data));
    
    fetchPending();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws) as any[];

        const students = data.map(row => {
          const findVal = (keys: string[]) => {
            const key = Object.keys(row).find(k => keys.some(s => k.toLowerCase().includes(s.toLowerCase())));
            return key ? row[key] : '';
          };

          return {
            nome: findVal(['aluno', 'nome', 'student', 'name']),
            email: findVal(['email', 'e-mail', 'mail', 'contatos']),
            telefone: findVal(['telefone', 'celular', 'phone', 'mobile', 'tel']),
            cpf: findVal(['cpf', 'documento']),
            endereco: findVal(['endereco', 'address', 'logradouro', 'rua']),
            data_nascimento: findVal(['nascimento', 'data', 'birth']),
            responsavel_nome: findVal(['responsavel', 'pai', 'mae', 'guardian', 'parent']),
            responsavel_telefone: findVal(['tel_resp', 'fone_resp', 'responsavel_tel']),
            responsavel_cpf: findVal(['cpf_resp', 'responsavel_cpf']),
            dados_originais: row
          };
        }).filter(s => s.nome);

        // Enviar para o banco em lote (usando endpoint temporário ou loop)
        const token = localStorage.getItem('acorde_token');
        
        // Criar endpoint para batch insert seria melhor, mas para 1 vez podemos fazer aqui ou criar o endpoint
        // Vamos criar o endpoint batch no server.ts em seguida.
        
        const res = await fetch('/api/migracao/batch', {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ students })
        });

        if (!res.ok) throw new Error('Erro ao salvar no banco');

        toast.success(`${students.length} alunos importados para a Sala de Espera!`);
        fetchPending();
      } catch (err) {
        console.error(err);
        toast.error('Erro ao processar planilha.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleMigrate = async () => {
    if (!selectedStudent || !formData.curso_id || !formData.professor_id || !formData.pacote_id) {
      toast.error('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('acorde_token');
      const payload = {
        ...selectedStudent,
        ...formData,
        migracao_id: selectedStudent.id,
        aulas_restantes: Number(formData.aulas_restantes),
        reposicoes: Number(formData.reposicoes),
        faturas_pendentes: Number(formData.faturas_pendentes),
        valor_parcela: Number(formData.valor_parcela),
        dia_vencimento: Number(formData.dia_vencimento),
        total_parcelas: Number(formData.total_parcelas),
        valor_desconto: Number(formData.valor_desconto) || null
      };

      const res = await fetch('/api/alunos/migracao', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Falha ao migrar aluno');

      toast.success(`Matrícula de ${selectedStudent.nome} finalizada com sucesso!`);
      setSelectedStudent(null);
      setFormData(initialFormData);
      fetchPending();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const selecionarAluno = (student: any) => {
    setSelectedStudent(student);

    // Tentar extrair valor da mensalidade dos dados originais
    const valorOrig = student.dados_originais?.['Mensalidades'];
    let valorNum = 0;
    if (valorOrig) {
        valorNum = parseFloat(valorOrig.toString().replace(',', '.'));
    }

    setFormData({
      ...initialFormData,
      valor_parcela: valorNum || '',
      responsavel_nome: student.responsavel_nome || '',
      responsavel_telefone: student.responsavel_telefone || '',
      responsavel_cpf: student.responsavel_cpf || ''
    });
  };

  const filteredStudents = extractedStudents.filter(s => 
    s.nome.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ===== Tablet/PC: visual novo (lista à esquerda, ficha + formulário à direita) =====
  const idadeSel = selectedStudent ? calculateAge(selectedStudent.data_nascimento) : null;
  const menorSel = (idadeSel ?? 0) < 18;
  const set = (campo: string, valor: any) => setFormData({ ...formData, [campo]: valor });
  const DIAS_MIG = [['segunda', 'Seg'], ['terca', 'Ter'], ['quarta', 'Qua'], ['quinta', 'Qui'], ['sexta', 'Sex'], ['sabado', 'Sáb']];
  const botaoImportar = (
    <label className="crm-btn cursor-pointer">
      <input type="file" className="hidden" onChange={handleFileUpload} accept=".xlsx, .xls, .csv" />
      {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
      {uploading ? 'Processando...' : 'Importar planilha'}
    </label>
  );
  const telaNova = (
    <div className="hidden md:block flex-1 overflow-auto">
      <Pagina>
        <CabecalhoPagina
          kicker="Administração"
          titulo="Sala de espera (migração)"
          subtitulo="Alunos vindos da planilha do Emusys. Escolha um aluno, complete os dados e finalize a matrícula."
          acoes={botaoImportar}
        />

        {extractedStudents.length === 0 && !uploading ? (
          <div className="crm-card">
            <Vazio titulo="Sala de espera vazia" texto="Importe uma planilha (.xlsx, .xls ou .csv) para começar a migração." acao={botaoImportar} />
          </div>
        ) : (
          <div className="grid gap-5 items-start" style={{ gridTemplateColumns: 'minmax(260px, 340px) minmax(0, 1fr)' }}>
            {/* lista */}
            <section className="crm-card !p-0 overflow-hidden lg:sticky lg:top-0">
              <div className="p-4 border-b border-[#e4d8c6] flex flex-col gap-2">
                <Busca valor={searchTerm} onChange={setSearchTerm} placeholder="Buscar nome ou e-mail" />
                <span className="text-[.8rem] text-[#6e5d4f]">{filteredStudents.length} de {extractedStudents.length} na espera</span>
              </div>
              <div className="max-h-[calc(100dvh-260px)] overflow-y-auto p-2">
                {filteredStudents.length === 0 ? (
                  <Vazio titulo="Nenhum aluno encontrado" />
                ) : filteredStudents.map((student, idx) => {
                  const idade = calculateAge(student.data_nascimento);
                  const ativo = selectedStudent === student;
                  return (
                    <button key={student.cpf || student.nome + idx} type="button" onClick={() => selecionarAluno(student)}
                      className={`w-full flex items-center gap-3 p-3 rounded-[12px] text-left min-h-[60px] transition-colors ${ativo ? 'bg-[#21160f] text-[#f9f2e6]' : 'hover:bg-[#f1e8da]'}`}>
                      <Avatar nome={student.nome} tamanho={40} />
                      <span className="flex-1 min-w-0">
                        <span className="block font-bold truncate">{student.nome}</span>
                        <span className={`block text-[.78rem] truncate ${ativo ? 'text-[#f9f2e6aa]' : 'text-[#6e5d4f]'}`}>{student.email || 'Sem e-mail'}</span>
                      </span>
                      {idade !== null && <Pilula cor={idade < 18 ? 'red' : 'green'}>{idade} anos</Pilula>}
                      <ChevronRight size={18} className={ativo ? '' : 'text-[#cdbca5]'} />
                    </button>
                  );
                })}
              </div>
            </section>

            {/* ficha + formulário */}
            {!selectedStudent ? (
              <div className="crm-card"><Vazio titulo="Escolha um aluno na lista" texto="A ficha e os campos da matrícula aparecem aqui." /></div>
            ) : (
              <div className="flex flex-col gap-5 min-w-0">
                <section className="crm-card">
                  <div className="flex items-start gap-4">
                    <Avatar nome={selectedStudent.nome} tamanho={56} />
                    <div className="flex-1 min-w-0">
                      <h2 className="text-[1.4rem] font-extrabold leading-tight">{selectedStudent.nome}</h2>
                      <p className="text-[.84rem] text-[#6e5d4f]">Dados da planilha (só leitura)</p>
                    </div>
                    {idadeSel !== null && <Pilula cor={menorSel ? 'red' : 'green'}>{menorSel ? `Menor de idade · ${idadeSel} anos` : `${idadeSel} anos`}</Pilula>}
                  </div>
                  <dl className="grid grid-cols-2 xl:grid-cols-4 gap-x-6 gap-y-3 mt-4 text-[.9rem]">
                    {[
                      ['E-mail', selectedStudent.email], ['WhatsApp', selectedStudent.telefone], ['CPF', selectedStudent.cpf], ['Nascimento', selectedStudent.data_nascimento],
                      ['Responsável', selectedStudent.responsavel_nome || 'O próprio aluno'], ['Endereço', selectedStudent.endereco]
                    ].map(([r, v]) => (
                      <div key={r} className={`min-w-0 ${r === 'Endereço' ? 'col-span-2 xl:col-span-3' : ''}`}>
                        <dt className="crm-label !mb-0.5">{r}</dt>
                        <dd className="truncate">{v || '—'}</dd>
                      </div>
                    ))}
                  </dl>
                  {menorSel && (
                    <div className="mt-4 rounded-[12px] bg-[#f9dedc] text-[#b3261e] p-3 flex items-center gap-2 text-[.9rem] font-semibold">
                      <AlertCircle size={18} /> Aluno menor de idade: confira e complete os dados do responsável abaixo.
                    </div>
                  )}
                </section>

                <div className="grid gap-5 xl:grid-cols-2 items-start">
                  <section className="crm-card flex flex-col gap-4">
                    <h3 className="crm-card-title"><Calendar size={18} className="text-[#c95800]" /> Aula e professor</h3>
                    {menorSel && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2"><label className="crm-label">Nome do responsável</label><input type="text" className="crm-input" value={formData.responsavel_nome} onChange={e => set('responsavel_nome', e.target.value)} /></div>
                        <div><label className="crm-label">CPF do responsável</label><input type="text" className="crm-input" value={formData.responsavel_cpf} onChange={e => set('responsavel_cpf', e.target.value)} /></div>
                        <div><label className="crm-label">WhatsApp do responsável</label><input type="text" className="crm-input" value={formData.responsavel_telefone} onChange={e => set('responsavel_telefone', e.target.value)} /></div>
                      </div>
                    )}
                    <div>
                      <label className="crm-label">Instrumento / curso *</label>
                      <select className="crm-select" value={formData.curso_id} onChange={e => set('curso_id', e.target.value)}>
                        <option value="">Selecione...</option>
                        {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                      </select>
                    </div>
                    <div>
                      <span className="crm-label">Professor *</span>
                      <div className="flex flex-wrap gap-2">
                        {professores.map(p => {
                          const sel = String(formData.professor_id) === String(p.id);
                          return (
                            <button key={p.id} type="button" onClick={() => set('professor_id', p.id)} aria-pressed={sel} className="crm-filter">
                              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: p.cor_agenda || '#c95800' }} />
                              {p.nome.split(' ')[0]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <span className="crm-label">Dia da semana</span>
                      <div className="flex flex-wrap gap-2">
                        {DIAS_MIG.map(([d, r]) => (
                          <button key={d} type="button" onClick={() => set('dia_semana', d)} aria-pressed={formData.dia_semana === d} className="crm-filter">{r}</button>
                        ))}
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div><label className="crm-label">Horário</label><input type="time" className="crm-input" value={formData.horario} onChange={e => set('horario', e.target.value)} /></div>
                      <div><label className="crm-label">Aulas restantes</label><input type="number" className="crm-input" placeholder="0" value={formData.aulas_restantes} onChange={e => set('aulas_restantes', e.target.value)} /></div>
                      <div><label className="crm-label">Reposições</label><input type="number" className="crm-input" placeholder="0" value={formData.reposicoes} onChange={e => set('reposicoes', e.target.value)} /></div>
                    </div>
                  </section>

                  <section className="crm-card flex flex-col gap-4">
                    <h3 className="crm-card-title"><CreditCard size={18} className="text-[#c95800]" /> Plano e pagamento</h3>
                    <div>
                      <label className="crm-label">Pacote / plano *</label>
                      <select className="crm-select" value={formData.pacote_id} onChange={e => {
                        const p = pacotes.find(x => x.id.toString() === e.target.value);
                        setFormData({ ...formData, pacote_id: e.target.value, valor_parcela: p?.valor_mensal || 0 });
                      }}>
                        <option value="">Selecione...</option>
                        {pacotes.map(p => <option key={p.id} value={p.id}>{p.nome} - R$ {p.valor_mensal}</option>)}
                      </select>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div><label className="crm-label">Valor da parcela (R$)</label><input type="number" className="crm-input" placeholder="0.00" value={formData.valor_parcela} onChange={e => set('valor_parcela', e.target.value)} /></div>
                      <div><label className="crm-label">Com desconto (R$)</label><input type="number" className="crm-input" placeholder="0.00" value={formData.valor_desconto} onChange={e => set('valor_desconto', e.target.value)} /></div>
                      <div><label className="crm-label">Dia do vencimento</label><input type="number" className="crm-input" placeholder="10" value={formData.dia_vencimento} onChange={e => set('dia_vencimento', e.target.value)} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><label className="crm-label">Parcelas restantes</label><input type="number" className="crm-input" placeholder="0" value={formData.faturas_pendentes} onChange={e => set('faturas_pendentes', e.target.value)} /><p className="text-[.75rem] text-[#6e5d4f] mt-1">A partir do mês que vem</p></div>
                      <div><label className="crm-label">Total de parcelas</label><input type="number" className="crm-input" value={formData.total_parcelas} onChange={e => set('total_parcelas', e.target.value)} /><p className="text-[.75rem] text-[#6e5d4f] mt-1">Duração do contrato (ex.: 12)</p></div>
                    </div>
                    <button type="button" onClick={() => set('fatura_mes_atraso', !formData.fatura_mes_atraso)} aria-pressed={formData.fatura_mes_atraso}
                      className={`flex items-center gap-3 p-3 rounded-[12px] border text-left min-h-[56px] transition-colors ${formData.fatura_mes_atraso ? 'bg-[#f9dedc] border-[#b3261e] text-[#b3261e]' : 'bg-white border-[#e4d8c6]'}`}>
                      <span className={`w-6 h-6 rounded-[6px] border-2 flex items-center justify-center shrink-0 ${formData.fatura_mes_atraso ? 'bg-[#b3261e] border-[#b3261e] text-white' : 'border-[#cdbca5]'}`}>
                        {formData.fatura_mes_atraso && <CheckCircle2 size={16} />}
                      </span>
                      <span>
                        <span className="block font-bold">Fatura deste mês em atraso</span>
                        <span className="block text-[.8rem] text-[#6e5d4f]">Marque se a mensalidade deste mês já venceu e não foi paga</span>
                      </span>
                    </button>
                  </section>
                </div>

                <div className="crm-card flex items-center justify-end gap-3 sticky bottom-0">
                  <span className="mr-auto text-[.84rem] text-[#6e5d4f]">* obrigatório: curso, professor e plano</span>
                  <Botao variante="ghost" onClick={() => setSelectedStudent(null)}>Cancelar</Botao>
                  <Botao disabled={loading} onClick={handleMigrate}>
                    {loading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Finalizar matrícula
                  </Botao>
                </div>
              </div>
            )}
          </div>
        )}
      </Pagina>
    </div>
  );

  return (
    <div className="flex flex-col flex-1 h-screen overflow-hidden bg-[#1a0f0a] font-['Space_Mono'] md:bg-transparent md:[font-family:inherit]">
      {telaNova}

      {/* HEADER */}
      <header className="md:hidden h-20 px-8 border-b-4 border-[#3d2d26] flex items-center justify-between shrink-0 bg-[#1a0f0a]">
        <div>
          <h1 className="text-xl font-black text-white tracking-widest uppercase flex items-center gap-2 italic">
            <UserPlus className="w-6 h-6 text-[#ff6b00]" />
            SALA DE ESPERA (MIGRAÇÃO)
          </h1>
          <p className="text-[10px] font-black text-[#8e7164] uppercase tracking-tighter">Importação direta via planilha Emusys</p>
        </div>
        
        <label className="flex items-center gap-3">
            <input type="file" className="hidden" onChange={handleFileUpload} accept=".xlsx, .xls, .csv" />
            <span className="text-[10px] font-black text-white bg-[#ff6b00] px-4 py-2 border-2 border-black shadow-[4px_4px_0_#000] uppercase hover:bg-[#e65a00] transition-all cursor-pointer flex items-center gap-2">
                {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                Importar Nova Planilha
            </span>
        </label>
      </header>

      {/* CONTENT */}
      <div className="md:hidden p-8 flex-1 overflow-auto flex flex-col gap-8">
        
        {extractedStudents.length === 0 && !uploading ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 flex items-center justify-center"
          >
            <div className="w-full max-w-2xl bg-[#feccba] border-8 border-black p-12 shadow-[16px_16px_0_#000] text-center space-y-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-4 bg-black/10"></div>
              <div className="bg-[#ff6b00] w-24 h-24 rounded-full flex items-center justify-center mx-auto border-4 border-black shadow-[6px_6px_0_#000]">
                <FileSpreadsheet className="w-10 h-10 text-white" />
              </div>
              <div>
                <h2 className="text-3xl font-black text-black uppercase italic tracking-tighter">Sala de Espera Vazia</h2>
                <p className="text-sm font-black text-[#8e7164] uppercase tracking-widest mt-2">Importe uma planilha para começar a migração</p>
              </div>
              <label className="inline-block">
                <input type="file" className="hidden" onChange={handleFileUpload} accept=".xlsx, .xls, .csv" />
                <span className="bg-black text-white px-12 py-4 border-4 border-white font-black uppercase text-sm cursor-pointer hover:bg-[#ff6b00] transition-all shadow-[8px_8px_0_#000] active:translate-y-1 active:shadow-none block">
                  {uploading ? 'PROCESSANDO...' : 'SELECIONAR PLANILHA'}
                </span>
              </label>
            </div>
          </motion.div>
        ) : (
          <div className="flex flex-col lg:flex-row gap-8 flex-1 overflow-hidden">
            
            {/* LISTA DE ALUNOS */}
            <div className="w-full lg:w-1/3 flex flex-col gap-4 overflow-hidden">
              <div className="bg-[#feccba] border-4 border-black p-4 shadow-[4px_4px_0_#000]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-black w-4 h-4" />
                  <input 
                    type="text" 
                    placeholder="BUSCAR NA LISTA..."
                    className="w-full pl-10 pr-4 py-3 bg-white border-2 border-black font-black text-xs uppercase focus:outline-none"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
                <AnimatePresence mode="popLayout">
                  {filteredStudents.map((student, idx) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      key={student.cpf || student.nome + idx}
                      onClick={() => selecionarAluno(student)}
                      className={`p-4 border-4 cursor-pointer transition-all flex items-center justify-between group ${
                        selectedStudent === student 
                          ? 'bg-[#ff6b00] border-black text-white shadow-[4px_4px_0_#000] translate-x-1' 
                          : 'bg-[#fff8f6] border-black text-black hover:bg-[#ffeae1]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 border-2 border-black flex items-center justify-center font-black text-lg ${
                          selectedStudent === student ? 'bg-white text-[#ff6b00]' : 'bg-[#feccba] text-black'
                        }`}>
                          {student.nome.charAt(0)}
                        </div>
                        <div>
                          <p className="text-xs font-black uppercase italic tracking-tight truncate max-w-[150px]">{student.nome}</p>
                          <div className="flex items-center gap-2">
                            <p className={`text-[9px] font-black uppercase ${selectedStudent === student ? 'text-white/70' : 'text-[#8e7164]'}`}>
                                {student.email || 'SEM E-MAIL'}
                            </p>
                            {calculateAge(student.data_nascimento) !== null && (
                                <span className={`text-[8px] px-1 border border-black font-black ${
                                    (calculateAge(student.data_nascimento) ?? 0) < 18 ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                                }`}>
                                    {calculateAge(student.data_nascimento)} ANOS
                                </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {(calculateAge(student.data_nascimento) ?? 0) < 18 && (
                            <AlertCircle className="w-4 h-4 text-red-600 animate-pulse" />
                        )}
                        <ChevronRight className={`w-5 h-5 transition-transform ${selectedStudent === student ? 'translate-x-1' : 'opacity-0 group-hover:opacity-100'}`} />
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {filteredStudents.length === 0 && (
                  <div className="p-12 text-center border-4 border-dashed border-[#3d2d26] bg-black/20">
                    <p className="text-[10px] font-black text-[#8e7164] uppercase tracking-widest">Nenhum aluno encontrado</p>
                  </div>
                )}
              </div>
            </div>

            {/* FORMULÁRIO DE FINALIZAÇÃO */}
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              <AnimatePresence mode="wait">
                {!selectedStudent ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-full flex items-center justify-center bg-black/20 border-4 border-dashed border-[#3d2d26]"
                  >
                    <div className="text-center space-y-4">
                      <Users className="w-12 h-12 text-[#8e7164] mx-auto opacity-20" />
                      <p className="text-sm font-black text-[#8e7164] uppercase tracking-widest">Selecione um aluno na lista para finalizar</p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={selectedStudent.nome}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="bg-[#ffeae1] border-8 border-black p-8 shadow-[12px_12px_0_#000] space-y-10"
                  >
                    {/* INFO PESSOAL (READ ONLY) */}
                    <div className="space-y-6">
                      {(calculateAge(selectedStudent.data_nascimento) ?? 0) < 18 && (
                        <div className="bg-red-600 border-4 border-black p-4 flex items-center gap-3 animate-pulse">
                            <AlertCircle className="w-8 h-8 text-white" />
                            <div>
                                <p className="text-sm font-black text-white uppercase italic tracking-tighter">ALUNO MENOR DE IDADE ({calculateAge(selectedStudent.data_nascimento)} ANOS)</p>
                                <p className="text-[10px] font-black text-white/80 uppercase">VERIFIQUE E COMPLETE OS DADOS DO RESPONSÁVEL ABAIXO</p>
                            </div>
                        </div>
                      )}
                      <div className="flex items-center gap-3 border-b-4 border-black pb-4">
                        <div className="bg-[#ff6b00] p-3 border-4 border-black text-white"><Users className="w-6 h-6" /></div>
                        <div>
                          <h2 className="text-2xl font-black text-black uppercase italic tracking-tighter">FICHA DO ALUNO</h2>
                          <p className="text-[10px] font-black text-[#8e7164] uppercase">Dados extraídos da planilha</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 text-xs font-black uppercase">
                            <span className="w-24 text-[#8e7164]">NOME:</span>
                            <span className="text-black italic">{selectedStudent.nome}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-black uppercase">
                            <span className="w-24 text-[#8e7164]">E-MAIL:</span>
                            <span className="text-black">{selectedStudent.email || '---'}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-black uppercase">
                            <span className="w-24 text-[#8e7164]">WHATSAPP:</span>
                            <span className="text-black">{selectedStudent.telefone || '---'}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-black uppercase">
                            <span className="w-24 text-[#8e7164]">CPF:</span>
                            <span className="text-black">{selectedStudent.cpf || '---'}</span>
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="flex items-center gap-3 text-xs font-black uppercase">
                            <span className="w-24 text-[#8e7164]">RESP:</span>
                            <span className="text-black">{selectedStudent.responsavel_nome || 'PRÓPRIO'}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-black uppercase">
                            <span className="w-24 text-[#8e7164]">LOGRAD.:</span>
                            <span className="text-black truncate">{selectedStudent.endereco || '---'}</span>
                          </div>
                          <div className="flex items-center gap-3 text-xs font-black uppercase">
                            <span className="w-24 text-[#8e7164]">NASCIM.:</span>
                            <span className="text-black">{selectedStudent.data_nascimento || '---'}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* CONFIGURAÇÃO DA MATRÍCULA */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 border-b-4 border-black pb-4">
                        <div className="bg-black p-3 border-4 border-black text-white"><Calendar className="w-6 h-6" /></div>
                        <div>
                          <h2 className="text-2xl font-black text-black uppercase italic tracking-tighter">AJUSTES DE MIGRACÃO</h2>
                          <p className="text-[10px] font-black text-[#8e7164] uppercase">Preencha as informações operacionais</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                        {/* COLUNA 1: AGENDA & RESPONSÁVEL */}
                        <div className="space-y-6">
                          <h3 className="text-xs font-black text-[#ff6b00] uppercase tracking-widest border-l-4 border-[#ff6b00] pl-3">AGENDA & RESPONSÁVEL</h3>
                          
                          {(calculateAge(selectedStudent.data_nascimento) ?? 0) < 18 && (
                            <div className="p-4 bg-white border-4 border-black space-y-4 shadow-[4px_4px_0_#000]">
                                <div className="space-y-1">
                                    <label className="text-[9px] font-black text-black uppercase">NOME DO RESPONSÁVEL</label>
                                    <input 
                                        type="text"
                                        className="w-full p-2 bg-gray-50 border-2 border-black font-black text-[10px] uppercase focus:outline-none"
                                        value={formData.responsavel_nome}
                                        onChange={e => setFormData({...formData, responsavel_nome: e.target.value})}
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-black uppercase">CPF RESP.</label>
                                        <input 
                                            type="text"
                                            className="w-full p-2 bg-gray-50 border-2 border-black font-black text-[10px] uppercase focus:outline-none"
                                            value={formData.responsavel_cpf}
                                            onChange={e => setFormData({...formData, responsavel_cpf: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-black text-black uppercase">WHATSAPP RESP.</label>
                                        <input 
                                            type="text"
                                            className="w-full p-2 bg-gray-50 border-2 border-black font-black text-[10px] uppercase focus:outline-none"
                                            value={formData.responsavel_telefone}
                                            onChange={e => setFormData({...formData, responsavel_telefone: e.target.value})}
                                        />
                                    </div>
                                </div>
                            </div>
                          )}

                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-black uppercase tracking-widest block">INSTRUMENTO / CURSO</label>
                            <select 
                              className="w-full p-3 bg-white border-4 border-black font-black text-xs uppercase italic focus:outline-none"
                              value={formData.curso_id}
                              onChange={e => setFormData({...formData, curso_id: e.target.value})}
                            >
                              <option value="">SELECIONE...</option>
                              {cursos.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                            </select>
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-black uppercase tracking-widest block">PROFESSOR</label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                              {professores.map(p => {
                                const isSelected = String(formData.professor_id) === String(p.id);
                                return (
                                  <button
                                    key={p.id}
                                    type="button"
                                    onClick={() => setFormData({...formData, professor_id: p.id})}
                                    className={`p-2 border-4 border-black font-black text-[10px] uppercase transition-all shadow-[3px_3px_0_#000] active:translate-y-0.5 active:shadow-none ${
                                      isSelected ? 'bg-[#ff6b00] text-white shadow-none translate-y-0.5' : 'bg-white text-black hover:bg-[#ffeae1]'
                                    }`}
                                  >
                                    <div className="flex items-center gap-1.5 justify-center">
                                      <div className="w-2.5 h-2.5 border border-black shadow-sm shrink-0" style={{ background: p.cor_agenda || '#ff6b00' }}></div>
                                      <span className="truncate">{p.nome.split(' ')[0]}</span>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-black uppercase tracking-widest block">DIA SEMANA</label>
                              <div className="grid grid-cols-3 gap-1.5">
                                {['segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'].map(d => {
                                  const isSelected = formData.dia_semana === d;
                                  return (
                                    <button
                                      key={d}
                                      type="button"
                                      onClick={() => setFormData({...formData, dia_semana: d})}
                                      className={`py-2 px-1 border-4 border-black font-black text-[9px] uppercase text-center transition-all shadow-[3px_3px_0_#000] active:translate-y-0.5 active:shadow-none ${
                                        isSelected ? 'bg-black text-white shadow-none translate-y-0.5' : 'bg-white text-black hover:bg-[#ffeae1]'
                                      }`}
                                    >
                                      {d === 'terca' ? 'TERÇA' : d.toUpperCase()}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-black uppercase tracking-widest block">HORÁRIO</label>
                              <input 
                                type="time"
                                className="w-full p-2.5 bg-white border-4 border-black font-black text-xs focus:outline-none"
                                value={formData.horario}
                                onChange={e => setFormData({...formData, horario: e.target.value})}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
                              <label className="text-[10px] font-black text-[#ff6b00] uppercase tracking-widest block mb-1">AULAS RESTANTES</label>
                              <div className="flex items-center gap-3">
                                <Clock className="w-5 h-5 text-black" />
                                <input 
                                  type="number"
                                  className="w-full bg-transparent border-none font-black text-lg focus:outline-none"
                                  placeholder="0"
                                  value={formData.aulas_restantes}
                                  onChange={e => setFormData({...formData, aulas_restantes: e.target.value})}
                                />
                              </div>
                            </div>
                            <div className="space-y-2 bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
                              <label className="text-[10px] font-black text-[#8e7164] uppercase tracking-widest block mb-1">REPOSIÇÕES</label>
                              <div className="flex items-center gap-3">
                                <AlertCircle className="w-5 h-5 text-black" />
                                <input 
                                  type="number"
                                  className="w-full bg-transparent border-none font-black text-lg focus:outline-none"
                                  placeholder="0"
                                  value={formData.reposicoes}
                                  onChange={e => setFormData({...formData, reposicoes: e.target.value})}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* COLUNA 2: FINANCEIRO */}
                        <div className="space-y-6">
                          <h3 className="text-xs font-black text-[#ff6b00] uppercase tracking-widest border-l-4 border-[#ff6b00] pl-3">FINANCEIRO & PLANO</h3>
                          
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-black uppercase tracking-widest block">PACOTE / PLANO</label>
                            <select 
                              className="w-full p-3 bg-white border-4 border-black font-black text-xs uppercase italic focus:outline-none"
                              value={formData.pacote_id}
                              onChange={e => {
                                const p = pacotes.find(x => x.id.toString() === e.target.value);
                                setFormData({...formData, pacote_id: e.target.value, valor_parcela: p?.valor_mensal || 0});
                              }}
                            >
                              <option value="">SELECIONE...</option>
                              {pacotes.map(p => <option key={p.id} value={p.id}>{p.nome} - R$ {p.valor_mensal}</option>)}
                            </select>
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-black uppercase tracking-widest block">VALOR PARCELA</label>
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-xs">R$</span>
                                  <input 
                                    type="number"
                                    className="w-full pl-10 pr-4 py-3 bg-white border-4 border-black font-black text-xs focus:outline-none"
                                    placeholder="0.00"
                                    value={formData.valor_parcela}
                                    onChange={e => setFormData({...formData, valor_parcela: e.target.value})}
                                  />
                                </div>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-black text-black uppercase tracking-widest block">VALOR C/ DESCONTO</label>
                                <div className="relative">
                                  <span className="absolute left-3 top-1/2 -translate-y-1/2 font-black text-xs">R$</span>
                                  <input 
                                    type="number"
                                    className="w-full pl-10 pr-4 py-3 bg-white border-4 border-black font-black text-xs focus:outline-none"
                                    placeholder="0.00"
                                    value={formData.valor_desconto}
                                    onChange={e => setFormData({...formData, valor_desconto: e.target.value})}
                                  />
                                </div>
                              </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-black uppercase tracking-widest block">DIA VENC.</label>
                              <input 
                                type="number"
                                className="w-full p-3 bg-white border-4 border-black font-black text-xs focus:outline-none"
                                placeholder="10"
                                value={formData.dia_vencimento}
                                onChange={e => setFormData({...formData, dia_vencimento: e.target.value})}
                              />
                            </div>
                          </div>

                          <div className="space-y-4 pt-4">
                            <div className="flex items-center gap-3 bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
                              <CreditCard className="w-6 h-6 text-[#ff6b00]" />
                              <div className="flex-1">
                              <p className="text-[10px] font-black text-black uppercase tracking-widest">PARCELAS RESTANTES</p>
                              <p className="text-[8px] font-black text-[#8e7164] uppercase tracking-widest">A partir do mês que vem</p>
                            </div>
                            <input 
                              type="number"
                              className="w-12 bg-transparent border-b-2 border-black font-black text-center focus:outline-none"
                              placeholder="0"
                              value={formData.faturas_pendentes}
                              onChange={e => setFormData({...formData, faturas_pendentes: e.target.value})}
                            />
                            </div>

                            <div className="flex items-center gap-3 bg-white border-4 border-black p-4 shadow-[4px_4px_0_#000]">
                              <FileText className="w-6 h-6 text-[#ff6b00]" />
                              <div className="flex-1">
                                <p className="text-[10px] font-black text-black uppercase tracking-widest">TOTAL DE PARCELAS</p>
                                <p className="text-[8px] font-black text-[#8e7164] uppercase tracking-widest">Duração total do contrato (ex: 12 meses)</p>
                              </div>
                              <input 
                                type="number"
                                className="w-12 bg-transparent border-b-2 border-black font-black text-center focus:outline-none"
                                value={formData.total_parcelas}
                                onChange={e => setFormData({...formData, total_parcelas: e.target.value})}
                              />
                            </div>

                            <button 
                              onClick={() => setFormData({...formData, fatura_mes_atraso: !formData.fatura_mes_atraso})}
                              className={`w-full p-4 border-4 flex items-center justify-between transition-all ${
                                formData.fatura_mes_atraso 
                                  ? 'bg-red-600 border-black text-white shadow-[4px_4px_0_#000]' 
                                  : 'bg-white border-black text-black'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <AlertCircle className={`w-6 h-6 ${formData.fatura_mes_atraso ? 'text-white' : 'text-red-600'}`} />
                                <div className="text-left">
                                  <p className="text-[10px] font-black uppercase tracking-widest">FATURA DO MÊS EM ATRASO?</p>
                                  <p className={`text-[8px] font-black uppercase tracking-widest ${formData.fatura_mes_atraso ? 'text-white/70' : 'text-[#8e7164]'}`}>
                                    Marque se a mensalidade deste mês já venceu e não foi paga
                                  </p>
                                </div>
                              </div>
                              <div className={`w-6 h-6 border-2 border-black rounded-sm flex items-center justify-center ${formData.fatura_mes_atraso ? 'bg-white' : 'bg-transparent'}`}>
                                {formData.fatura_mes_atraso && <CheckCircle2 className="w-4 h-4 text-black" />}
                              </div>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* BOTÕES DE AÇÃO */}
                    <div className="pt-10 flex gap-4">
                      <button 
                        onClick={() => setSelectedStudent(null)}
                        className="flex-1 py-4 border-4 border-black font-black uppercase text-xs hover:bg-black/5 transition-all"
                      >
                        Cancelar
                      </button>
                      <button 
                        disabled={loading}
                        onClick={handleMigrate}
                        className="flex-[2] bg-[#ff6b00] text-white py-4 border-4 border-black font-black uppercase text-sm shadow-[8px_8px_0_#000] active:translate-y-1 active:shadow-none transition-all flex items-center justify-center gap-3"
                      >
                        {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        FINALIZAR MATRÍCULA
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
