// 国际化支持
import zh from './locales/zh.json';
import en from './locales/en.json';

function getLangPack(): Record<string, string> {
    const lang = navigator.language.startsWith('zh') ? 'zh' : 'en';
    return lang === 'zh' ? zh : en;
}
const i18n = getLangPack();
function t(key: string): string {
    return i18n[key] || key;
}
import { App, Plugin, PluginSettingTab, Setting, TFile, TFolder, Notice } from 'obsidian';

interface FileTreeSettings {
    outputPath: string;
    treeStyle: 'nestedYaml' | 'indented' | 'indentedIcon' | 'compactJson' | 'sExpr' | 'flatPath';
    excludeSelf: boolean;
}

const DEFAULT_SETTINGS: FileTreeSettings = {
    outputPath: 'file-tree.md',
    treeStyle: 'nestedYaml',
    excludeSelf: true,
}

export default class FileTreePlugin extends Plugin {
    settings: FileTreeSettings;

    async onload() {
        await this.loadSettings();

        // 添加左侧面板按钮
        this.addRibbonIcon('folder-tree', t('generateFileTree'), (evt: MouseEvent) => {
            this.generateFileTree();
        });

        // 添加命令
        this.addCommand({
            id: 'generate-file-tree',
            name: t('generateFileTree'),
            callback: () => {
                this.generateFileTree();
            }
        });

        // 添加设置标签页
        this.addSettingTab(new FileTreeSettingTab(this.app, this));
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
    }

    async generateFileTree() {
        try {
            const vault = this.app.vault;
            const rootFolder = vault.getRoot();

            // 获取文件树结构
            const fileTree = this.buildFileTree(rootFolder);

            // 根据设置的样式生成输出
            let output = '';
            switch (this.settings.treeStyle) {
                case 'nestedYaml':
                    output = this.generateNestedYaml(fileTree);
                    break;
                case 'indented':
                    output = this.generateIndentedYaml(fileTree);
                    break;
                case 'indentedIcon':
                    output = this.generateIndentedIconText(fileTree, 0);
                    break;
                case 'compactJson':
                    output = this.generateCompactJson(fileTree);
                    break;
                case 'sExpr':
                    output = this.generateSExpr(fileTree);
                    break;
                case 'flatPath':
                    output = this.generateFlatPath(fileTree);
                    break;
            }

            // 写入文件
            await this.writeOutputFile(output);

            new Notice(t('fileTreeGenerated'));
        } catch (error) {
            console.error('生成文件树时出错:', error);
            new Notice(t('fileTreeError') + error.message);
        }
    }

    buildFileTree(folder: TFolder): any {
        const result: any = {
            name: folder.name || 'Root',
            type: 'folder',
            children: []
        };

        // 排序：文件夹在前，文件在后
        const children = folder.children.sort((a, b) => {
            if (a instanceof TFolder && b instanceof TFile) return -1;
            if (a instanceof TFile && b instanceof TFolder) return 1;
            return a.name.localeCompare(b.name);
        });

        const outputPath = this.settings.outputPath;
        for (const child of children) {
            const configDirName = this.app.vault.configDir;
            if (child.name === configDirName) continue;
            // 排除地图文件自身
            if (this.settings.excludeSelf && child instanceof TFile && child.path === outputPath) continue;

            if (child instanceof TFolder) {
                result.children.push(this.buildFileTree(child));
            } else if (child instanceof TFile) {
                // YAML模式下只保留文件名字符串
                if (this.settings.treeStyle === 'nestedYaml') {
                    result.children.push(child.name);
                } else {
                    result.children.push({
                        name: child.name,
                        type: 'file'
                    });
                }
            }
        }

        return result;
    }
    generateNestedYaml(tree: any): string {
        const header = `---\ngenerated: "${new Date().toISOString()}"\nstyle: "nested yaml"\n---\n\n`;
        const yamlContent = this.objectToNestedYaml(tree, 0);
        return header + '```yaml\n' + yamlContent + '\n```';
    }

    objectToNestedYaml(obj: any, indent: number = 0): string {
        const spaces = '  '.repeat(indent);
        let result = '';
        if (obj.type === 'folder') {
            result += `${spaces}${obj.name}:`;
            if (obj.children.length === 0) {
                result += ' {}\n';
            } else {
                result += '\n';
                obj.children.forEach((child: any) => {
                    result += this.objectToNestedYaml(child, indent + 1);
                });
            }
        } else if (typeof obj === 'string') {
            // 文件名字符串作为数组项
            result += `${spaces}- ${obj}\n`;
        } else if (obj.type === 'file') {
            result += `${spaces}- ${obj.name}\n`;
        }
        return result;
    }

    generateIndentedYaml(tree: any): string {
        const header = `---\ngenerated: "${new Date().toISOString()}"\nstyle: "indented"\n---\n\n`;

        const indentedContent = this.generateIndentedText(tree, 0);
        return header + '```\n' + indentedContent + '\n```';
    }

    // 1️⃣ 缩进式纯文本（最直观）
    generateIndentedText(tree: any, depth: number = 0): string {
        const indent = '  '.repeat(depth);
        let result = '';
        if (tree.type === 'folder') {
            result += `${indent}${tree.name}/\n`;
            if (tree.children) {
                tree.children.forEach((child: any) => {
                    result += this.generateIndentedText(child, depth + 1);
                });
            }
        } else {
            result += `${indent}${tree.name}\n`;
        }
        return result;
    }

    // 带图标缩进树模式
    generateIndentedIconText(tree: any, depth: number = 0): string {
        const indent = '  '.repeat(depth);
        let result = '';
        if (tree.type === 'folder') {
            result += `${indent}📁 ${tree.name}/\n`;
            if (tree.children) {
                tree.children.forEach((child: any) => {
                    result += this.generateIndentedIconText(child, depth + 1);
                });
            }
        } else {
            const ext = tree.name.split('.').pop() || '';
            const icon = this.getFileIcon(ext);
            result += `${indent}${icon ? icon + ' ' : ''}${tree.name}\n`;
        }
        return result;
    }

    // 2️⃣ JSON 紧凑模式
    generateCompactJson(tree: any): string {
        function toCompact(node: any): any {
            if (node.type === 'folder') {
                const children = node.children.map((child: any) => toCompact(child));
                return [node.name, children];
            } else {
                return node.name;
            }
        }
        const header = `---\ngenerated: "${new Date().toISOString()}"\nstyle: "compactJson"\n---\n\n`;
        return header + '```json\n' + JSON.stringify(toCompact(tree), null, 2) + '\n```';
    }

    // 3️⃣ S 表达式
    generateSExpr(tree: any): string {
        function toSExpr(node: any): string {
            if (node.type === 'folder') {
                let children = node.children.map((child: any) => toSExpr(child)).join(' ');
                return `(folder ${node.name}${children ? ' ' + children : ''})`;
            } else {
                return node.name;
            }
        }
        const header = `---\ngenerated: "${new Date().toISOString()}"\nstyle: "sExpr"\n---\n\n`;
        return header + '```\n' + toSExpr(tree) + '\n```';
    }

    // 4️⃣ 路径展开
    generateFlatPath(tree: any): string {
        const paths: string[] = [];
        function walk(node: any, prefix: string) {
            if (node.type === 'folder') {
                const current = prefix ? `${prefix}/${node.name}` : node.name;
                if (node.children.length === 0) {
                    paths.push(current);
                } else {
                    node.children.forEach((child: any) => walk(child, current));
                }
            } else {
                paths.push(`${prefix}/${node.name}`);
            }
        }
        walk(tree, '');
        const header = `---\ngenerated: "${new Date().toISOString()}"\nstyle: "flatPath"\n---\n\n`;
        return header + '```\n' + paths.join('\n') + '\n```';
    }
    objectToYaml(obj: any, indent: number = 0): string {
        const spaces = '  '.repeat(indent);
        let result = '';

        if (Array.isArray(obj)) {
            obj.forEach(item => {
                result += `${spaces}- ${this.objectToYaml(item, indent + 1).trim()}\n`;
            });
        } else if (typeof obj === 'object' && obj !== null) {
            Object.keys(obj).forEach(key => {
                const value = obj[key];
                if (Array.isArray(value) && value.length > 0) {
                    result += `${spaces}${key}:\n`;
                    result += this.objectToYaml(value, indent + 1);
                } else if (typeof value === 'object' && value !== null) {
                    result += `${spaces}${key}:\n`;
                    result += this.objectToYaml(value, indent + 1);
                } else {
                    result += `${spaces}${key}: ${JSON.stringify(value)}\n`;
                }
            });
        } else {
            return String(obj);
        }

        return result;
    }

    // 文件类型图标
    getFileIcon(extension: string): string {
        const iconMap: { [key: string]: string } = {
            'md': '📝',
            'txt': '📄',
            'pdf': '📕',
            'png': '🖼️',
            'jpg': '🖼️',
            'jpeg': '🖼️',
            'gif': '🖼️',
            'mp3': '🎵',
            'mp4': '🎬',
            'zip': '📦',
            'js': '📜',
            'ts': '📜',
            'css': '🎨',
            'html': '🌐'
        };
        return iconMap[extension] || '📄';
    }

    // 写入输出文件
    async writeOutputFile(content: string) {
        const vault = this.app.vault;
        const outputPath = this.settings.outputPath;

        try {
            const existingFile = vault.getAbstractFileByPath(outputPath);
            if (existingFile instanceof TFile) {
                await vault.modify(existingFile, content);
            } else {
                await vault.create(outputPath, content);
            }
        } catch (error) {
            console.error('写入文件时出错:', error);
            throw new Error(`无法写入文件 ${outputPath}: ${error.message}`);
        }
    }
    // 获取当前模式下的文件树文本（不写文件，仅返回字符串）
    getCurrentFileTreeText(): string {
        const vault = this.app.vault;
        const rootFolder = vault.getRoot();
        const fileTree = this.buildFileTree(rootFolder);

        let output = '';
        switch (this.settings.treeStyle) {
            case 'nestedYaml':
                output = this.generateNestedYaml(fileTree);
                break;
            case 'indented':
                output = this.generateIndentedYaml(fileTree);
                break;
            case 'indentedIcon':
                output = this.generateIndentedIconText(fileTree, 0);
                break;
            case 'compactJson':
                output = this.generateCompactJson(fileTree);
                break;
            case 'sExpr':
                output = this.generateSExpr(fileTree);
                break;
            case 'flatPath':
                output = this.generateFlatPath(fileTree);
                break;
        }
        return output;
    }
}

class FileTreeSettingTab extends PluginSettingTab {
    plugin: FileTreePlugin;

    constructor(app: App, plugin: FileTreePlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();

        containerEl.createEl('h2', { text: t('fileTreeGeneratorSettings') });

        // 输出文件路径设置
        new Setting(containerEl)
            .setName(t('outputFilePath'))
            .setDesc(t('outputFilePathDesc'))
            .addText(text => text
                .setPlaceholder('file-tree.md')
                .setValue(this.plugin.settings.outputPath)
                .onChange(async (value) => {
                    this.plugin.settings.outputPath = value || 'file-tree.md';
                    await this.plugin.saveSettings();
                }));

        // 文件树样式设置
        new Setting(containerEl)
            .setName(t('fileTreeStyle'))
            .setDesc(t('fileTreeStyleDesc'))
            .addDropdown(dropdown => dropdown
                .addOption('nestedYaml', t('nestedYaml'))
                .addOption('indented', t('indented'))
                .addOption('indentedIcon', t('indentedIcon'))
                .addOption('compactJson', t('compactJson'))
                .addOption('sExpr', t('sExpr'))
                .addOption('flatPath', t('flatPath'))
                .setValue(this.plugin.settings.treeStyle)
                .onChange(async (value: string) => {
                    this.plugin.settings.treeStyle = value as FileTreeSettings['treeStyle'];
                    await this.plugin.saveSettings();
                }));

        // 排除地图文件自身开关
        new Setting(containerEl)
            .setName(t('excludeSelf'))
            .setDesc(t('excludeSelfDesc'))
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.excludeSelf)
                .onChange(async (value: boolean) => {
                    this.plugin.settings.excludeSelf = value;
                    await this.plugin.saveSettings();
                }));


        // 立即写入目标文件按钮
        new Setting(containerEl)
            .setName(t('writeNow'))
            .setDesc(t('writeNowDesc'))
            .addButton(button => {
                button.setButtonText(t('writeNowBtn'));
                button.onClick(async () => {
                    try {
                        await this.plugin.generateFileTree();
                        new Notice(t('fileTreeGenerated'));
                    } catch (err) {
                        console.error(t('fileTreeError'), err);
                        new Notice(t('fileTreeError') + err.message);
                    }
                });
            });

        // 使用说明
        containerEl.createEl('h3', { text: t('usage') });

        const usageEl = containerEl.createEl('div');
        // 使用 Obsidian DOM API 构建内容
        const list = usageEl.createEl('ul');
        list.createEl('li', { text: `${t('nestedYaml')}: ${t('usageNestedYaml')}` });
        list.createEl('li', { text: `${t('indented')}: ${t('usageIndented')}` });
        list.createEl('li', { text: `${t('indentedIcon')}: ${t('usageIndentedIcon')}` });
        list.createEl('li', { text: `${t('compactJson')}: ${t('usageCompactJson')}` });
        list.createEl('li', { text: `${t('sExpr')}: ${t('usageSExpr')}` });
        list.createEl('li', { text: `${t('flatPath')}: ${t('usageFlatPath')}` });

        usageEl.createEl('p', { text: t('trigger') });

        const triggerList = usageEl.createEl('ul');
        triggerList.createEl('li', { text: t('triggerRibbon') });
        triggerList.createEl('li', { text: t('triggerCommand') });
        // 立即复制文件树按钮
        new Setting(containerEl)
            .setName(t('copyNow'))
            .setDesc(t('copyNowDesc'))
            .addButton(button => {
                button.setButtonText(t('copyNowBtn'));
                button.onClick(async () => {
                    try {
                        const treeText = this.plugin.getCurrentFileTreeText();
                        await navigator.clipboard.writeText(treeText);
                        new Notice(t('copySuccess'));
                    } catch (err) {
                        console.error(t('copyError'), err);
                        new Notice(t('copyError') + err.message);
                    }
                });
            });
    }
}