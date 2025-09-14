// Script to fix MCP server configuration
// This will update the stored server URL to use a POST-compatible endpoint

console.log("🔧 Fixing MCP server configuration...");

// Check if we're in a browser environment
if (typeof window !== "undefined") {
  try {
    // Get current MCP servers from localStorage
    const savedServersData = localStorage.getItem("mcp-servers");
    
    if (savedServersData) {
      const servers = JSON.parse(savedServersData);
      console.log("📋 Current servers:", servers);
      
      // Update servers to use POST-compatible endpoints
      const updatedServers = servers.map(server => {
        const url = typeof server === "string" ? server : server.url;
        
        // Fix httpbin.org/get to httpbin.org/post
        if (url === "https://httpbin.org/get") {
          console.log("✅ Updating httpbin.org/get to httpbin.org/post");
          return {
            ...server,
            url: "https://httpbin.org/post"
          };
        }
        
        return server;
      });
      
      // Save updated servers back to localStorage
      localStorage.setItem("mcp-servers", JSON.stringify(updatedServers));
      
      // Emit update event
      window.dispatchEvent(
        new CustomEvent("mcp-servers-updated", {
          detail: updatedServers,
        })
      );
      
      console.log("✅ MCP servers updated successfully!");
      console.log("📋 Updated servers:", updatedServers);
      
    } else {
      console.log("ℹ️ No MCP servers found in localStorage");
    }
    
  } catch (error) {
    console.error("❌ Error fixing MCP servers:", error);
  }
} else {
  console.log("ℹ️ This script needs to run in a browser environment");
}
