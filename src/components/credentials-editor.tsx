import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { type StringMap } from "../types";

interface CredentialsEditorProps {
  value: StringMap;
  onChange: (value: StringMap) => void;
}

export function CredentialsEditor({
  value,
  onChange,
}: CredentialsEditorProps) {
  const entries = Object.entries(value);

  const updateEntry = (currentKey: string, nextKey: string, nextValue: string) => {
    const next: StringMap = {};

    entries.forEach(([key, entryValue]) => {
      if (key === currentKey) {
        next[nextKey] = nextValue;
      } else {
        next[key] = entryValue;
      }
    });

    onChange(next);
  };

  const removeEntry = (keyToRemove: string) => {
    const next = Object.fromEntries(entries.filter(([key]) => key !== keyToRemove));
    onChange(next);
  };

  const addEntry = () => {
    const seed = `key${entries.length + 1}`;
    onChange({ ...value, [seed]: "" });
  };

  return (
    <div className="space-y-3">
      {entries.length === 0 ? (
        <div className="rounded-md border border-dashed p-4 text-sm text-slate-500">
          Add provider-specific secrets or connection values.
        </div>
      ) : null}
      {entries.map(([key, entryValue]) => (
        <div key={key} className="grid gap-2 md:grid-cols-[1fr_1fr_auto]">
          <Input
            value={key}
            onChange={(event) => updateEntry(key, event.target.value, entryValue)}
            placeholder="accessKey"
          />
          <Input
            value={entryValue}
            onChange={(event) => updateEntry(key, key, event.target.value)}
            placeholder="secret value"
          />
          <Button type="button" variant="secondary" onClick={() => removeEntry(key)}>
            Remove
          </Button>
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={addEntry}>
        Add credential
      </Button>
    </div>
  );
}
