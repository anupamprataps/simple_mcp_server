#!/usr/bin/env node

// Simple test to verify MCP server startup
console.error('Starting MCP server test...');
console.error('Working directory:', process.cwd());
console.error('Node version:', process.version);

try {
  const { Server } = await import('@modelcontextprotocol/sdk/server/index.js');
  console.error('MCP SDK imported successfully');
  
  const server = new Server({
    name: 'test-server',
    version: '1.0.0'
  }, {
    capabilities: {
      tools: {}
    }
  });
  
  console.error('Server created successfully');
  console.error('Server ready for Claude Desktop connection');
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}