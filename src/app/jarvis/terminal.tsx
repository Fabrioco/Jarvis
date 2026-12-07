import React from 'react';

import { TerminalWindow } from '@/components/jarvis/terminal-window';
import { Screen } from '@/components/jarvis/screen';
import { MOCK_TERMINAL_LINES, type TerminalLine } from '@/lib/mock-data';

export default function TerminalScreen() {
  const [lines, setLines] = React.useState<TerminalLine[]>(MOCK_TERMINAL_LINES);

  const handleSend = (text: string) => {
    const stamp = Date.now();
    setLines((prev) => [
      ...prev,
      { id: `cmd-${stamp}`, kind: 'command', text },
      {
        id: `out-${stamp}`,
        kind: 'muted',
        text: 'mock: comando registrado na sessão local (sem execução real)',
      },
    ]);
  };

  return (
    <Screen className="bg-bg">
      <TerminalWindow lines={lines} onSend={handleSend} />
    </Screen>
  );
}
