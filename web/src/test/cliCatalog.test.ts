import { describe, expect, it } from 'vitest';

import { parseRoute } from '../components/PathTest';
import { cliCatalog, cliHelp, completeCommand, isDangerousCommand } from '../utils/cliCatalog';

describe('CLI catalog', () => {
  it('has the commands, help and completion', () => {
    expect(cliCatalog().length).toBeGreaterThan(80);
    expect(cliHelp('set radio')).toContain('set radio <freq>,<bw>,<sf>,<cr>');
    expect(cliHelp('nonsense')).toBe('');
    expect(completeCommand('neighb')).toBe('neighbor');
    expect(completeCommand('set radio.rx')).toBe('set radio.rxgain ');
    expect(completeCommand('zzz')).toBe('zzz');
  });

  it('marks commands that need a confirmation', () => {
    expect(isDangerousCommand('reboot')).toBe(true);
    expect(isDangerousCommand('get name')).toBe(false);
  });

  it('checks a custom route', () => {
    expect(parseRoute('A0, c0 a0', 1)).toEqual(['a0', 'c0', 'a0']);
    expect(parseRoute('a0,c0c0', 1)).toContain('c0c0');
  });
});
