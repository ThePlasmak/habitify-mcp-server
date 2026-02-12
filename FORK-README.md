# Habitify MCP Server Fork

This is a fork of [`@sargonpiraev/habitify-mcp-server`](https://gitlab.com/sargonpiraev/habitify-mcp-server) with enhanced features.

## Upstream

- **Original:** https://gitlab.com/sargonpiraev/habitify-mcp-server
- **Version:** Based on habitify-mcp-server v1.22.0

## Added Features

### 1. **Habit Completion Timestamps** ✅

The `get-journal` tool now includes completion timestamps from habit logs.

**Changes:**

- Modified `src/tools/get-journal.ts` to fetch log data for completed habits
- Added `include_logs` optional parameter (default: true)
- Enriches completed habits with timestamp data from `/logs/{habitId}` API

**Usage:**

```javascript
{
  "targetDate": "2026-02-12T00:00:00+08:00",
  "includeLogs": true  // Optional, defaults to true
}
```

**Output example:**

```json
{
  "data": [
    {
      "id": "-NzhoTyIEkZy2I4Uik_L",
      "name": "Daily adventure",
      "status": "completed",
      "logs": [
        {
          "id": "-OlFM9V85DfkezBkqXjy",
          "value": 1,
          "created_date": "2026-02-12T05:39:35.496Z",
          "unit_type": "rep",
          "habit_id": "-NzhoTyIEkZy2I4Uik_L"
        }
      ]
    }
  ]
}
```

### 2. **Image Note Support** 🖼️

Added `add-image-note` tool for uploading image notes to habits.

**New file:** `src/tools/add-image-note.ts`

**Features:**

- Accepts base64-encoded images, data URLs, or image URLs
- Automatically converts to Blob format for API
- Supports all standard image formats (JPEG, PNG, GIF, WebP)

**Usage:**

```javascript
{
  "habitId": "-NzhoTyIEkZy2I4Uik_L",
  "image": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",  // or URL
  "createdAt": "2026-02-12T13:52:00+08:00"
}
```

### 3. **All Parameters Optional**

Made all `get-journal` parameters optional to match API behavior.

**Before:**

```typescript
{
  target_date: z.string(),  // Required
  order_by: z.enum([...]),  // Required
  ...
}
```

**After:**

```typescript
{
  target_date: z.string().optional(),  // Optional
  order_by: z.enum([...]).optional(),  // Optional
  ...
}
```

## Installation

### Local Development

```bash
cd /home/sarah/clawd/habitify-mcp-server
npm install
npm run build
```

### mcporter Configuration

Update `~/.clawdbot/workspace/config/mcporter.json`:

```json
{
  "mcpServers": {
    "habitify": {
      "command": "node",
      "args": ["/home/sarah/clawd/habitify-mcp-server/build/main.js"],
      "env": {
        "HABITIFY_API_KEY": "your-api-key-here"
      }
    }
  }
}
```

**Important:** The fork requires a `.env` file or environment variables to be set:

```bash
# Create .env file
echo "HABITIFY_API_KEY=your-api-key-here" > /home/sarah/clawd/habitify-mcp-server/.env
echo "LOG_LEVEL=info" >> /home/sarah/clawd/habitify-mcp-server/.env
```

## Testing

```bash
# Test get-journal with logs
mcporter --config /path/to/mcporter.json call habitify.get-journal "targetDate=$(date -Iseconds)"

# Test add-image-note
mcporter --config /path/to/mcporter.json call habitify.add-image-note \
  "habitId=-NzhoTyIEkZy2I4Uik_L" \
  "image=data:image/jpeg;base64,..." \
  "createdAt=$(date -Iseconds)"
```

## Changed Files

- `src/tools/get-journal.ts` - Added log enrichment
- `src/tools/add-image-note.ts` - **NEW** - Image note support
- `src/tools/index.ts` - Added addImageNoteTool export
- `src/env.ts` - Fixed .env file path resolution

## Known Issues

- **Auth not working via mcporter:** The fork currently has issues with environment variable loading when run via mcporter. Direct API calls work fine.
- **Workaround:** Use the existing direct API approach in review scripts

## Future Plans

1. Fix environment variable handling for mcporter compatibility
2. Add support for updating existing notes
3. Add batch operations for logs
4. Improve error messages with more context

## Maintainer

Sarah Mak (@sarahmak)

## License

Same as upstream (see LICENSE file)
