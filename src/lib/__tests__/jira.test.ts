import { describe, it, expect } from 'vitest';
import { buildJql } from '../jira';

describe('Jira JQL Builder', () => {
  it('should build basic JQL with project keys', () => {
    const jql = buildJql(['ABC', 'DEF']);
    expect(jql).toBe('project in (ABC,DEF) AND created >= startOfDay(-365d) ORDER BY created DESC');
  });

  it('should build JQL with extra clauses', () => {
    const jql = buildJql(['ABC', 'DEF'], 'AND issuetype != Epic');
    expect(jql).toBe('project in (ABC,DEF) AND created >= startOfDay(-365d) AND issuetype != Epic ORDER BY created DESC');
  });

  it('should handle empty extra clauses', () => {
    const jql = buildJql(['ABC'], '');
    expect(jql).toBe('project in (ABC) AND created >= startOfDay(-365d) ORDER BY created DESC');
  });

  it('should handle extra clauses that start with AND', () => {
    const jql = buildJql(['ABC'], 'AND status != Closed');
    expect(jql).toBe('project in (ABC) AND created >= startOfDay(-365d) AND status != Closed ORDER BY created DESC');
  });
});
