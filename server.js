#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

class SimpleMCPServer {
  constructor() {
    this.server = new Server(
      {
        name: 'simple-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
    this.setupErrorHandling();
  }

  setupToolHandlers() {
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'echo',
            description: 'Echo back the input text',
            inputSchema: {
              type: 'object',
              properties: {
                text: {
                  type: 'string',
                  description: 'Text to echo back',
                },
              },
              required: ['text'],
            },
          },
          {
            name: 'greet',
            description: 'Generate a greeting message',
            inputSchema: {
              type: 'object',
              properties: {
                name: {
                  type: 'string',
                  description: 'Name to greet',
                },
              },
              required: ['name'],
            },
          },
          {
            name: 'calculate',
            description: 'Perform simple arithmetic calculations',
            inputSchema: {
              type: 'object',
              properties: {
                operation: {
                  type: 'string',
                  enum: ['add', 'subtract', 'multiply', 'divide'],
                  description: 'The operation to perform',
                },
                a: {
                  type: 'number',
                  description: 'First number',
                },
                b: {
                  type: 'number',
                  description: 'Second number',
                },
              },
              required: ['operation', 'a', 'b'],
            },
          },
        ],
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      switch (name) {
        case 'echo':
          return {
            content: [
              {
                type: 'text',
                text: `Echo: ${args.text}`,
              },
            ],
          };

        case 'greet':
          return {
            content: [
              {
                type: 'text',
                text: `Hello, ${args.name}! Welcome to the simple MCP server.`,
              },
            ],
          };

        case 'calculate':
          let result;
          try {
            switch (args.operation) {
              case 'add':
                result = args.a + args.b;
                break;
              case 'subtract':
                result = args.a - args.b;
                break;
              case 'multiply':
                result = args.a * args.b;
                break;
              case 'divide':
                if (args.b === 0) {
                  throw new Error('Division by zero is not allowed');
                }
                result = args.a / args.b;
                break;
              default:
                throw new Error(`Unknown operation: ${args.operation}`);
            }

            return {
              content: [
                {
                  type: 'text',
                  text: `${args.a} ${args.operation} ${args.b} = ${result}`,
                },
              ],
            };
          } catch (error) {
            return {
              content: [
                {
                  type: 'text',
                  text: `Error: ${error.message}`,
                },
              ],
              isError: true,
            };
          }

        default:
          throw new Error(`Unknown tool: ${name}`);
      }
    });
  }

  setupErrorHandling() {
    this.server.onerror = (error) => {
      console.error('[MCP Error]', error);
    };

    process.on('SIGINT', async () => {
      await this.server.close();
      process.exit(0);
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Simple MCP server running on stdio');
  }
}

const server = new SimpleMCPServer();
server.run().catch(console.error);