import type { ApiExecutionResult } from './types.js';

export type AssertionOperator =
  | 'status-equals'
  | 'duration-lt'
  | 'body-contains'
  | 'json-path-equals'
  | 'header-exists';

export interface AssertionRule {
  id: string;
  operator: AssertionOperator;
  target: string; // e.g. JSON path like "user.id" or header name
  expected: string;
  enabled: boolean;
}

export interface AssertionOutcome {
  ruleId: string;
  operator: AssertionOperator;
  passed: boolean;
  label: string;
  actual: string;
  expected: string;
}

function getJsonPath(obj: unknown, path: string): unknown {
  if (obj === null || typeof obj !== 'object' || !path.trim()) return undefined;
  const parts = path.trim().split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (current === null || typeof current !== 'object') return undefined;
    if (Array.isArray(current)) {
      const idx = Number(part);
      if (!Number.isInteger(idx) || idx < 0 || idx >= current.length) return undefined;
      current = current[idx];
    } else {
      current = (current as Record<string, unknown>)[part];
    }
  }
  return current;
}

/**
 * Evaluates a list of safe declarative assertions against an ApiExecutionResult.
 * Never executes arbitrary user JavaScript.
 */
export function evaluateAssertions(
  rules: AssertionRule[],
  result: ApiExecutionResult,
): AssertionOutcome[] {
  const outcomes: AssertionOutcome[] = [];

  for (const rule of rules) {
    if (!rule.enabled) continue;

    switch (rule.operator) {
      case 'status-equals': {
        const expectedNum = Number(rule.expected.trim());
        const passed = Number.isFinite(expectedNum) && result.status === expectedNum;
        outcomes.push({
          ruleId: rule.id,
          operator: rule.operator,
          passed,
          label: `Status equals ${rule.expected}`,
          actual: String(result.status),
          expected: rule.expected.trim(),
        });
        break;
      }

      case 'duration-lt': {
        const maxMs = Number(rule.expected.trim());
        const passed = Number.isFinite(maxMs) && result.durationMs < maxMs;
        outcomes.push({
          ruleId: rule.id,
          operator: rule.operator,
          passed,
          label: `Duration < ${rule.expected} ms`,
          actual: `${Math.round(result.durationMs)} ms`,
          expected: `< ${rule.expected.trim()} ms`,
        });
        break;
      }

      case 'body-contains': {
        const passed = result.rawBody.includes(rule.expected);
        outcomes.push({
          ruleId: rule.id,
          operator: rule.operator,
          passed,
          label: `Body contains "${rule.expected}"`,
          actual: passed ? 'Found' : 'Not found',
          expected: rule.expected,
        });
        break;
      }

      case 'json-path-equals': {
        const actualVal = getJsonPath(result.body, rule.target);
        const actualStr = actualVal === undefined ? 'undefined' : String(actualVal);
        const passed = actualVal !== undefined && actualStr === rule.expected;
        outcomes.push({
          ruleId: rule.id,
          operator: rule.operator,
          passed,
          label: `${rule.target} equals ${rule.expected}`,
          actual: actualStr,
          expected: rule.expected,
        });
        break;
      }

      case 'header-exists': {
        const wanted = rule.target.trim().toLowerCase();
        const found = Object.keys(result.headers).some((k) => k.toLowerCase() === wanted);
        outcomes.push({
          ruleId: rule.id,
          operator: rule.operator,
          passed: found,
          label: `Header "${rule.target}" exists`,
          actual: found ? 'Present' : 'Missing',
          expected: 'Present',
        });
        break;
      }
    }
  }

  return outcomes;
}
