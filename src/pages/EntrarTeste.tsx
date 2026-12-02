import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

// Entrada direta como "Aluno Teste" (conta arquivada que não conta em nada), para o dono ver as telas do aluno
export default function EntrarTeste() {
  const { chave } = useParams();
  const [erro, setErro] = useState('');

  useEffect(() => {
    fetch('/api/auth/aluno-teste', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chave })
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.token) throw new Error(data.error || 'Não foi possível entrar.');
        localStorage.setItem('acorde_token', data.token);
        localStorage.setItem('acorde_user', JSON.stringify(data.user));
        window.location.replace('/area-aluno');
      })
      .catch((e) => setErro(e.message));
  }, [chave]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#261812] text-[#fff8f6] p-6 text-center">
      <p className="text-lg font-bold">{erro || 'Entrando como aluno de teste...'}</p>
    </div>
  );
}
