import { NextResponse } from "next/server";
import { ragSearch } from "@/lib/rag";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  if (!q.trim()) return NextResponse.json({ ok: false, error: "Missing q" }, { status: 400 });
  const results = ragSearch(q, 5);
  return NextResponse.json({ ok: true, query: q, results });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log("MCP POST body:", JSON.stringify(body, null, 2));
    
    // Extract request ID for JSON-RPC response
    const requestId = body.id || "1";
    
    // Handle MCP initialization requests
    if (body.method === "initialize") {
      const initResponse = {
        jsonrpc: "2.0",
        id: requestId,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: {
            tools: {}
          },
          serverInfo: {
            name: "tamboforge-rag",
            version: "1.0.0"
          }
        }
      };
      console.log("MCP Initialize response:", JSON.stringify(initResponse, null, 2));
      return NextResponse.json(initResponse);
    }
    
    // Handle tools/list requests
    if (body.method === "tools/list") {
      const toolsResponse = {
        jsonrpc: "2.0",
        id: requestId,
        result: {
          tools: [
            {
              name: "search_docs",
              description: "Search local documentation using RAG",
              inputSchema: {
                type: "object",
                properties: {
                  query: {
                    type: "string",
                    description: "Search query for documentation"
                  }
                },
                required: ["query"]
              }
            }
          ]
        }
      };
      console.log("MCP Tools list response:", JSON.stringify(toolsResponse, null, 2));
      return NextResponse.json(toolsResponse);
    }
    
    // Handle tools/call requests
    if (body.method === "tools/call") {
      const params = body.params || {};
      const toolName = params.name;
      const toolArgs = params.arguments || {};
      
      if (toolName === "search_docs") {
        const q = toolArgs.query || "setup";
        const results = ragSearch(q, 5);
        
        const callResponse = {
          jsonrpc: "2.0",
          id: requestId,
          result: {
            content: [
              {
                type: "text",
                text: `Search results for "${q}":\n\n${results.map(r => `**${r.source}** (score: ${r.score.toFixed(3)})\n${r.content}\n`).join('\n')}`
              }
            ]
          }
        };
        
        console.log("MCP Tool call response:", JSON.stringify(callResponse, null, 2));
        return NextResponse.json(callResponse);
      }
    }
    
    // Handle different MCP request formats for backward compatibility
    let q = "";
    
    // Try different possible field names
    if (body.q) q = body.q;
    else if (body.query) q = body.query;
    else if (body.text) q = body.text;
    else if (body.message) q = body.message;
    else if (body.content) q = body.content;
    else if (body.input) q = body.input;
    else if (typeof body === "string") q = body;
    else if (body.params && body.params.q) q = body.params.q;
    else if (body.params && body.params.query) q = body.params.query;
    else if (body.params && typeof body.params === "string") q = body.params;
    
    // If still no query, use a default for MCP protocol testing
    if (!q.trim()) {
      console.log("No query found, using default for MCP protocol");
      q = "setup"; // Default query for MCP protocol testing
    }
    
    const results = ragSearch(q, 5);
    
    // Return JSON-RPC 2.0 format response
    const jsonRpcResponse = {
      jsonrpc: "2.0",
      id: requestId,
      result: {
        ok: true,
        query: q,
        results: results
      }
    };
    
    console.log("MCP JSON-RPC response:", JSON.stringify(jsonRpcResponse, null, 2));
    return NextResponse.json(jsonRpcResponse);
    
  } catch (error) {
    console.log("POST error:", error);
    
    // Return JSON-RPC 2.0 error response
    const errorResponse = {
      jsonrpc: "2.0",
      id: "1",
      error: {
        code: -32600,
        message: "Invalid Request",
        data: "Failed to parse request"
      }
    };
    
    return NextResponse.json(errorResponse, { status: 400 });
  }
}
