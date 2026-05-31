import { getDepartments } from '@/actions/documents';

export default async function DepartmentsPage() {
  const depts = await getDepartments();

  const typeIcon: Record<string, string> = { division: '🏛️', department: '🏢', unit: '🔬' };
  const typeLabel: Record<string, string> = { division: 'Division', department: 'Department', unit: 'Unit' };

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div><h1>🏢 Departments & Divisions</h1><p>Forestry Commission of Ghana organizational structure</p></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
        {depts.map((dept) => (
          <div className="card" key={dept.id} style={{ transition: 'all 200ms ease' }}>
            <div className="card-body" style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: 'var(--radius-md)', background: dept.type === 'division' ? 'var(--color-success-bg)' : dept.type === 'unit' ? 'var(--color-info-bg)' : 'var(--color-warning-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>
                {typeIcon[dept.type] || '🏢'}
              </div>
              <div>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, marginBottom: 4 }}>{dept.name}</h3>
                <div className="flex items-center gap-8">
                  <span className="badge badge-neutral">{dept.code}</span>
                  <span className="badge badge-primary">{typeLabel[dept.type] || dept.type}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
