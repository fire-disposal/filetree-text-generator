# File Tree Generator for Obsidian

一个用于生成当前库文件树结构的 Obsidian 插件，支持多种格式输出，便于知识管理与结构分析。

## 功能亮点

- 🗂️ 扫描整个库的文件夹与文件结构
- 🚫 自动忽略 `.obsidian` 文件夹
- 📝 支持多种输出格式：
  - 嵌套 YAML 格式
  - 缩进树形文本
  - 带图标的缩进树形文本
  - 紧凑 JSON 模式
  - S 表达式
  - 路径展开模式
- ⚙️ 可自定义输出文件路径
- 🎯 左侧面板一键生成
- 📋 命令面板快速触发
- 🌐 支持中英文界面
- 🛠️ 设置面板可选多种输出样式与参数
- 📋 一键复制文件树到剪贴板

## 安装方法

### 开发版安装

1. 将所有文件复制到您的插件目录：
   ```
   <vault>/.obsidian/plugins/file-tree-generator/
   ```
2. 确保目录包含以下文件：
   - `main.ts` 主插件文件
   - `manifest.json` 插件清单
   - `styles.css` 样式文件（可选）
   - `package.json` 依赖配置
   - `esbuild.js` 构建配置
   - `locales/zh.json` 中文语言包
   - `locales/en.json` 英文语言包

3. 安装依赖：
   ```bash
   npm install
   ```

4. 构建插件：
   ```bash
   npm run build
   ```

5. 在 Obsidian 设置 → 第三方插件中启用 File Tree Generator

## 使用说明

### 生成文件树

- 左侧面板点击文件树图标
- 命令面板搜索“生成文件树”

### 设置选项

- 输出文件路径（默认：`file-tree.md`）
- 文件树样式（多种格式可选）
- 是否排除自身输出文件
- 一键复制当前文件树内容到剪贴板

## 输出格式示例

### 嵌套 YAML 格式
```yaml
Root:
  Documents:
    - note.md
    Attachments:
      - image.png
```

### 缩进树形格式
```
Documents/
  note.md
  Attachments/
    image.png
```

### 带图标缩进树形格式
```
📁 Documents/
  📝 note.md
  📁 Attachments/
    🖼️ image.png
```

### 紧凑 JSON 模式
```json
["Root", [["Documents", ["note.md", ["Attachments", ["image.png"]]]]]]
```

### S 表达式
```
(folder Root (folder Documents note.md (folder Attachments image.png)))
```

### 路径展开模式
```
Documents/note.md
Documents/Attachments/image.png
```

## 开发与构建

- 开发模式：`npm run dev`（自动监听文件变化）
- 生产构建：`npm run build`

## 文件结构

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

## 更新日志

### v1.0.0
- 初始版本发布
- 支持多种输出格式
- 可配置输出路径
- 左侧面板与命令面板集成
- 国际化支持
- 一键复制功能

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 支持

如有问题或建议，请在 GitHub 创建 Issue。