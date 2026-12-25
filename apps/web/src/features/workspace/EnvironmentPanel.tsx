import { useState } from 'react';
import { Check, Eye, EyeOff, Lock, Plus, Trash2 } from 'lucide-react';
import { useCollectionsStore } from '../../stores/useCollectionsStore';
import { useWorkspaceStore } from '../../stores/useWorkspaceStore';
import { ConfirmDialog } from '../../components/ConfirmDialog';

export function EnvironmentPanel() {
  const {
    environments,
    createEnvironment,
    deleteEnvironment,
    addEnvVariable,
    updateEnvVariable,
    deleteEnvVariable,
  } = useCollectionsStore();
  const { activeEnvironmentId, setActiveEnvironmentId } = useWorkspaceStore();

  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [deleteEnvTarget, setDeleteEnvTarget] = useState<{ id: string; name: string } | null>(null);

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <>
      <div className="flex items-center justify-between px-4 pt-5 pb-3">
        <span className="text-[14px] font-semibold" style={{ color: 'var(--text-primary)' }}>
          Environments
        </span>
        <button
          type="button"
          onClick={() => {
            const id = createEnvironment(`Environment ${environments.length + 1}`);
            setActiveEnvironmentId(id);
          }}
          title="Create environment"
          aria-label="Create environment"
          className="reqo-transition inline-flex h-7 w-7 items-center justify-center rounded opacity-75 hover:opacity-100"
          style={{ color: 'var(--text-secondary)' }}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
        {environments.map((env) => {
          const isActive = activeEnvironmentId === env.id;
          return (
            <div
              key={env.id}
              className="rounded-[5px] border p-3"
              style={{
                borderColor: isActive ? 'var(--accent)' : 'var(--border)',
                backgroundColor: 'var(--bg)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveEnvironmentId(isActive ? null : env.id)}
                  className="flex items-center gap-1.5 text-left text-[13px] font-medium"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {isActive && <Check className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />}
                  <span className="truncate">{env.name}</span>
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => addEnvVariable(env.id)}
                    title="Add variable"
                    aria-label={`Add variable to ${env.name}`}
                    className="reqo-hover inline-flex h-6 w-6 items-center justify-center rounded"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteEnvTarget({ id: env.id, name: env.name })}
                    title="Delete environment"
                    aria-label={`Delete ${env.name}`}
                    className="reqo-hover inline-flex h-6 w-6 items-center justify-center rounded"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 space-y-2">
                {env.variables.length === 0 ? (
                  <p className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
                    No variables defined.
                  </p>
                ) : (
                  env.variables.map((v) => {
                    const revealed = revealedIds.has(v.id);
                    return (
                      <div key={v.id} className="space-y-1 rounded border p-2" style={{ borderColor: 'var(--border)' }}>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={v.enabled}
                            onChange={(e) =>
                              updateEnvVariable(env.id, v.id, { enabled: e.target.checked })
                            }
                            aria-label={`Toggle ${v.key || 'variable'}`}
                            className="h-3.5 w-3.5 cursor-pointer accent-[#A78BFA]"
                          />
                          <input
                            type="text"
                            value={v.key}
                            onChange={(e) =>
                              updateEnvVariable(env.id, v.id, { key: e.target.value })
                            }
                            placeholder="KEY"
                            className="font-mono min-w-0 flex-1 bg-transparent text-[12px] font-medium focus:outline-none"
                            style={{ color: 'var(--accent)' }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateEnvVariable(env.id, v.id, { isSecret: !v.isSecret })
                            }
                            title={v.isSecret ? 'Mark as plain variable' : 'Mark as secret'}
                            aria-label="Toggle secret"
                            className="inline-flex h-5 w-5 items-center justify-center rounded"
                            style={{ color: v.isSecret ? 'var(--warning)' : 'var(--text-muted)' }}
                          >
                            <Lock className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEnvVariable(env.id, v.id)}
                            aria-label="Delete variable"
                            className="inline-flex h-5 w-5 items-center justify-center rounded opacity-60 hover:opacity-100"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1">
                          <input
                            type={v.isSecret && !revealed ? 'password' : 'text'}
                            value={v.value}
                            onChange={(e) =>
                              updateEnvVariable(env.id, v.id, { value: e.target.value })
                            }
                            placeholder="Value"
                            className="font-mono min-w-0 flex-1 bg-transparent pl-5 text-[12px] focus:outline-none"
                            style={{ color: 'var(--text-secondary)' }}
                          />
                          {v.isSecret && (
                            <button
                              type="button"
                              onClick={() => toggleReveal(v.id)}
                              aria-label={revealed ? 'Hide value' : 'Reveal value'}
                              className="inline-flex h-5 w-5 items-center justify-center rounded"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {revealed ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}

        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Guest mode saves environments locally in this browser (<code className="font-mono">localStorage</code>).
          Reference variables using <code className="font-mono">{'{{BASE_URL}}'}</code>.
        </p>
      </div>

      <ConfirmDialog
        open={deleteEnvTarget !== null}
        title={deleteEnvTarget ? `Delete "${deleteEnvTarget.name}"?` : ''}
        description="All variables in this environment will be removed."
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (deleteEnvTarget) {
            deleteEnvironment(deleteEnvTarget.id);
            if (activeEnvironmentId === deleteEnvTarget.id) {
              setActiveEnvironmentId(null);
            }
          }
          setDeleteEnvTarget(null);
        }}
        onCancel={() => setDeleteEnvTarget(null)}
      />
    </>
  );
}
