import { Plus, Trash2 } from 'lucide-react';
import { createEmptyKeyValueRow, type KeyValueRow } from '@reqo/shared';

interface KeyValueEditorProps {
  rows: KeyValueRow[];
  onChange: (rows: KeyValueRow[]) => void;
  keyPlaceholder?: string;
  valuePlaceholder?: string;
  label?: string;
  suggestions?: readonly string[];
  showDescription?: boolean;
  readOnlyHint?: string;
}

export function KeyValueEditor({
  rows,
  onChange,
  keyPlaceholder = 'Key',
  valuePlaceholder = 'Value',
  label,
  suggestions,
  showDescription = true,
  readOnlyHint,
}: KeyValueEditorProps) {
  const listId = suggestions ? `kv-suggestions-${keyPlaceholder.toLowerCase()}` : undefined;

  const updateRow = (id: string, patch: Partial<KeyValueRow>) => {
    const next = rows.map((row) => (row.id === id ? { ...row, ...patch } : row));
    onChange(next);
  };

  const deleteRow = (id: string) => {
    const next = rows.filter((row) => row.id !== id);
    onChange(next.length > 0 ? next : [createEmptyKeyValueRow()]);
  };

  const addRow = () => {
    onChange([...rows, createEmptyKeyValueRow()]);
  };

  return (
    <div className="flex flex-col px-6 py-4">
      {suggestions && listId && (
        <datalist id={listId}>
          {suggestions.map((item) => (
            <option key={item} value={item} />
          ))}
        </datalist>
      )}

      {(label || readOnlyHint) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {label && (
            <span className="text-[12px]" style={{ color: 'var(--text-muted)' }}>
              {label}
            </span>
          )}
          {readOnlyHint && (
            <span className="truncate text-[12px]" style={{ color: 'var(--text-muted)' }} title={readOnlyHint}>
              {readOnlyHint}
            </span>
          )}
        </div>
      )}

      <div
        className="overflow-x-auto rounded-[3px] border"
        style={{ borderColor: 'var(--border)' }}
      >
        <table className="w-full border-collapse text-[13px]">
          <thead>
            <tr
              className="border-b text-left text-[12px]"
              style={{ color: 'var(--text-muted)', borderColor: 'var(--border)' }}
            >
              <th className="w-11 px-3 py-2.5 text-center" aria-label="Enabled" />
              <th
                className="border-l px-4 py-2.5 font-normal"
                style={{ borderColor: 'var(--border)' }}
              >
                {keyPlaceholder}
              </th>
              <th
                className="border-l px-4 py-2.5 font-normal"
                style={{ borderColor: 'var(--border)' }}
              >
                {valuePlaceholder}
              </th>
              {showDescription && (
                <th
                  className="hidden border-l px-4 py-2.5 font-normal md:table-cell"
                  style={{ borderColor: 'var(--border)' }}
                >
                  Description
                </th>
              )}
              <th
                className="w-11 border-l px-3 py-2.5 text-center"
                style={{ borderColor: 'var(--border)' }}
                aria-label="Delete"
              />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={row.id}
                className="reqo-transition group transition-colors"
                style={{
                  borderTop: idx > 0 ? '1px solid var(--border)' : undefined,
                  opacity: row.enabled ? 1 : 0.5,
                }}
              >
                <td className="px-2 py-1 text-center">
                  <input
                    type="checkbox"
                    checked={row.enabled}
                    onChange={(e) => updateRow(row.id, { enabled: e.target.checked })}
                    aria-label={`Toggle ${row.key || keyPlaceholder.toLowerCase()} row`}
                    className="h-3.5 w-3.5 cursor-pointer accent-[#A78BFA]"
                  />
                </td>
                <td className="border-l p-0" style={{ borderColor: 'var(--border)' }}>
                  <input
                    type="text"
                    value={row.key}
                    list={listId}
                    onChange={(e) => updateRow(row.id, { key: e.target.value })}
                    placeholder={keyPlaceholder}
                    className="font-mono w-full bg-transparent px-4 py-2.5 text-[13px] focus:outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                </td>
                <td className="border-l p-0" style={{ borderColor: 'var(--border)' }}>
                  <input
                    type="text"
                    value={row.value}
                    onChange={(e) => updateRow(row.id, { value: e.target.value })}
                    placeholder={valuePlaceholder}
                    className="font-mono w-full bg-transparent px-4 py-2.5 text-[13px] focus:outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                </td>
                {showDescription && (
                  <td
                    className="hidden border-l p-0 md:table-cell"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <input
                      type="text"
                      value={row.description}
                      onChange={(e) => updateRow(row.id, { description: e.target.value })}
                      placeholder="Optional"
                      className="w-full bg-transparent px-3 py-1.5 text-[12px] focus:outline-none"
                      style={{ color: 'var(--text-secondary)' }}
                    />
                  </td>
                )}
                <td className="border-l px-1.5 py-1 text-center" style={{ borderColor: 'var(--border)' }}>
                  <button
                    type="button"
                    onClick={() => deleteRow(row.id)}
                    aria-label={`Delete ${row.key || 'row'}`}
                    className="reqo-transition inline-flex h-6 w-6 items-center justify-center rounded opacity-0 hover:opacity-100 group-hover:opacity-60"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-2">
        <button
          type="button"
          onClick={addRow}
          className="reqo-transition reqo-hover inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px]"
          style={{ color: 'var(--text-muted)' }}
        >
          <Plus className="h-3 w-3" />
          Add row
        </button>
      </div>
    </div>
  );
}
