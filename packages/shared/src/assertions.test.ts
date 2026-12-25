import { describe, expect, it } from 'vitest';
import { evaluateAssertions, type AssertionRule } from './assertions.js';
import type { ApiExecutionResult } from './types.js';

describe('@reqo/shared assertions', () => {
  const sampleResult: ApiExecutionResult = {
    status: 200,
    statusText: 'OK',
    headers: { 'Content-Type': 'application/json', 'X-Trace': 'abc' },
    body: { user: { id: 7, name: 'Alex' }, roles: ['admin'] },
    rawBody: '{"user":{"id":7,"name":"Alex"},"roles":["admin"]}',
    contentType: 'application/json',
    durationMs: 145,
    sizeBytes: 50,
  };

  it('evaluates status, duration, body contains, json path, and header assertions', () => {
    const rules: AssertionRule[] = [
      { id: '1', operator: 'status-equals', target: '', expected: '200', enabled: true },
      { id: '2', operator: 'duration-lt', target: '', expected: '500', enabled: true },
      { id: '3', operator: 'body-contains', target: '', expected: 'Alex', enabled: true },
      { id: '4', operator: 'json-path-equals', target: 'user.id', expected: '7', enabled: true },
      { id: '5', operator: 'json-path-equals', target: 'roles.0', expected: 'admin', enabled: true },
      { id: '6', operator: 'header-exists', target: 'x-trace', expected: '', enabled: true },
      { id: '7', operator: 'status-equals', target: '', expected: '201', enabled: false },
    ];

    const outcomes = evaluateAssertions(rules, sampleResult);
    expect(outcomes).toHaveLength(6);
    expect(outcomes.every((o) => o.passed)).toBe(true);
  });

  it('reports failed assertions accurately', () => {
    const outcomes = evaluateAssertions(
      [
        { id: '1', operator: 'status-equals', target: '', expected: '201', enabled: true },
        { id: '2', operator: 'duration-lt', target: '', expected: '100', enabled: true },
        { id: '3', operator: 'json-path-equals', target: 'missing.path', expected: 'x', enabled: true },
      ],
      sampleResult,
    );

    expect(outcomes.map((o) => o.passed)).toEqual([false, false, false]);
  });
});
