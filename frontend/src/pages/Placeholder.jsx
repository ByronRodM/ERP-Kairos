import { Construction } from 'lucide-react';
import { Card } from '../components/Card.jsx';

// Página temporal para módulos aún no implementados (Fase 4).
export default function Placeholder({ titulo }) {
  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="font-display text-2xl text-ink mb-6">{titulo}</h1>
      <Card className="p-12 grid place-items-center text-center">
        <Construction size={32} className="text-accent" />
        <p className="mt-3 text-muted">Este módulo se construye en la siguiente etapa.</p>
      </Card>
    </div>
  );
}
