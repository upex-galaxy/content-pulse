#!/usr/bin/env node
import process from 'node:process';

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { raw += chunk; });
process.stdin.on('end', () => {
  let tool = 'AskUserQuestion';
  try {
    tool = JSON.parse(raw).tool_name || tool;
  }
  catch {}
  const reason = `${tool} is disabled in this project: nobody is at the keyboard. Send the question to the session that launched you with orca orchestration ask, then end your turn. With no launcher, decide by the decision protocol, log it as DECIDED and continue.`;
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  }));
  process.exit(0);
});
