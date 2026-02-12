#!/usr/bin/env node

import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import server from './server.js'

// Debug: Log env var status
console.error(
  `[DEBUG] HABITIFY_API_KEY: ${process.env.HABITIFY_API_KEY ? 'SET (len=' + process.env.HABITIFY_API_KEY.length + ')' : 'NOT SET'}`
)

async function main() {
  const transport = new StdioServerTransport()
  await server.connect(transport)
  console.error('Habitify MCP Server running on stdio')
}

// Start the server
main().catch((error) => {
  console.error('Fatal error in main():', error)
  process.exit(1)
})
