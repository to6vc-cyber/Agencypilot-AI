import GlassCard from './GlassCard';
import PremiumInput from './PremiumInput';
import AnimatedGenerateButton from './AnimatedGenerateButton';

export default function ClientSelectCard({ clients, selectedClient, onChange, onGenerate, loading }) {
  const recentClients = clients.slice(0, 3);

  return (
    <GlassCard className="p-6">
      <div className="flex flex-col gap-6">
        <div>
          <p className="input-label">Select Client</p>
          <p className="text-sm text-dark-400">Choose a client workspace to generate a premium pitch deck.</p>
        </div>
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <PremiumInput as="select" value={selectedClient} onChange={onChange}>
              <option value="">Choose a client</option>
              {clients.map(client => (
                <option key={client.id} value={client.id}>{client.businessName}</option>
              ))}
            </PremiumInput>
          </div>
          <AnimatedGenerateButton onClick={onGenerate} disabled={!selectedClient || loading} loading={loading} className="lg:w-[220px] w-full" />
        </div>
        {recentClients.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {recentClients.map(client => (
              <button
                key={client.id}
                onClick={() => onChange({ target: { value: client.id } })}
                className="chip border border-white/10 bg-white/5 text-white/80 hover:bg-white/10"
              >
                {client.businessName}
              </button>
            ))}
          </div>
        )}
      </div>
    </GlassCard>
  );
}
