[中文版](readme.md)

# Filetree Text Generator

A plugin for generating the file tree structure of the current workspace, supporting multiple output formats for knowledge management and structural analysis.

## Features

- 🗂️ Scan all folders and files in the repository
- 🚫 Automatically ignore hidden folders
- 📝 Supports multiple output formats:
  - Nested YAML format
  - Indented tree text
  - Indented tree text with icons
  - Compact JSON mode
  - S-expression
  - Path expansion mode
- ⚙️ Customizable output file path
- 🎯 One-click generation from the left panel
- 📋 Quick trigger via command palette
- 🌐 Supports both Chinese and English interface
- 🛠️ Settings panel with various output styles and parameters
- 📋 One-click copy file tree to clipboard

## Usage

### Generate File Tree

- Click the file tree icon in the left panel
- Search "Generate File Tree" in the command palette

### Settings

- Output file path (default: `file-tree.md`)
- File tree style (multiple formats available)
- Exclude the output file itself
- One-click copy current file tree content to clipboard

## Output Format Examples

### Nested YAML Format
```yaml
Root:
  Documents:
    - note.md
    Attachments:
      - image.png
```

### Indented Tree Format
```
Documents/
  note.md
  Attachments/
    image.png
```

### Indented Tree Format with Icons
```
📁 Documents/
  📝 note.md
  📁 Attachments/
    🖼️ image.png
```

### Compact JSON Mode
```json
["Root", [["Documents", ["note.md", ["Attachments", ["image.png"]]]]]]
```

### S-expression
```
(folder Root (folder Documents note.md (folder Attachments image.png)))
```

### Path Expansion Mode
```
Documents/note.md
Documents/Attachments/image.png
```

## Development & Build

- Development mode: `npm run dev` (auto watch file changes)
- Production build: `npm run build`

## File Structure

```
plugin-directory/
├── main.ts
├── manifest.json
├── styles.css
├── package.json
├── esbuild.js
├── locales/
│   ├── zh.json
│   └── en.json
└── README.md
```

## Changelog

### 1.0.0
- Initial release
- Supports multiple output formats
- Configurable output path
- Integrated with left panel and command palette
- Internationalization support
- One-click copy feature

## License

MIT License

## Contribution

Issues and Pull Requests are welcome!

## Support

For questions or suggestions, please create an Issue on GitHub.