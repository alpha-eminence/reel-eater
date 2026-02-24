import { describe, it, expect } from 'vitest';
import { runCommand } from '../utils/subprocess.js';

describe('runCommand', () => {
  it('should execute a simple command and capture stdout', async () => {
    const result = await runCommand('echo', ['hello world']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout.trim()).toBe('hello world');
    expect(result.stderr).toBe('');
  });

  it('should capture stderr', async () => {
    const result = await runCommand('ls', ['/nonexistent-dir-that-does-not-exist']);
    expect(result.exitCode).not.toBe(0);
    expect(result.stderr).not.toBe('');
  });

  it('should return non-zero exit code for failing commands', async () => {
    const result = await runCommand('false', []);
    expect(result.exitCode).not.toBe(0);
  });

  it('should reject for non-existent commands', async () => {
    await expect(
      runCommand('this-command-does-not-exist-abc123', [])
    ).rejects.toThrow();
  });

  it('should handle commands with multiple arguments', async () => {
    const result = await runCommand('printf', ['%s %s', 'hello', 'world']);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toBe('hello world');
  });

  it('should respect cwd option', async () => {
    const result = await runCommand('pwd', [], { cwd: '/tmp' });
    expect(result.exitCode).toBe(0);
    // /tmp might resolve to a symlink on some systems
    expect(result.stdout.trim()).toMatch(/\/tmp/);
  });
});
