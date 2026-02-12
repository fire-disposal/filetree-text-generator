import { Plugin, TFile, Notice } from 'obsidian';
import { FileTreeSettings, DEFAULT_SETTINGS, TreeStyle } from './types';
import { initI18n, t } from './i18n';
import { buildFileTree } from './tree-builder';
import { generateTree } from './generators';
import { FileTreeSettingTab } from './settings';

/**
 * Obsidian 文件树生成器插件
 *
 * 扫描当前 Vault 的目录结构，并以多种格式输出文件树。
 */
export default class FileTreePlugin extends Plugin {
    settings: FileTreeSettings = { ...DEFAULT_SETTINGS };

    async onload(): Promise<void> {
        initI18n();
        await this.loadSettings();

        // Ribbon 按钮
        this.addRibbonIcon('folder-tree', t('generateFileTree'), () => {
            this.generateFileTree();
        });

        // 命令：生成文件树并写入文件
        this.addCommand({
            id: 'generate-file-tree',
            name: t('generateFileTree'),
            callback: () => this.generateFileTree(),
        });

        // 命令：复制文件树到剪贴板
        this.addCommand({
            id: 'copy-file-tree',
            name: t('copyNow'),
            callback: async () => {
                try {
                    const text = this.getFileTreeText();
                    await navigator.clipboard.writeText(text);
                    new Notice(t('copySuccess'));
                } catch (err: unknown) {
                    const msg = err instanceof Error ? err.message : String(err);
                    new Notice(t('copyError') + msg);
                }
            },
        });

        // 设置面板
        this.addSettingTab(new FileTreeSettingTab(this.app, this));
    }

    onunload(): void {
        // 清理资源（当前无需特殊处理）
    }

    // ── 设置读写 ───────────────────────────────────

    async loadSettings(): Promise<void> {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings(): Promise<void> {
        await this.saveData(this.settings);
    }

    // ── 核心功能 ───────────────────────────────────

    /**
     * 生成文件树并写入输出文件
     */
    async generateFileTree(): Promise<void> {
        try {
            const text = this.getFileTreeText();
            await this.writeOutputFile(text);
            new Notice(t('fileTreeGenerated'));
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : String(err);
            console.error('FileTreeGenerator:', msg);
            new Notice(t('fileTreeError') + msg);
        }
    }

    /**
     * 获取当前设置下的文件树纯文本（不写文件）
     */
    getFileTreeText(): string {
        const root = this.app.vault.getRoot();
        const tree = buildFileTree(root, this.settings);
        let output = generateTree(tree, this.settings.treeStyle);

        if (this.settings.wrapInCodeBlock) {
            output = '```\n' + output + '\n```';
        }

        if (this.settings.includeHeader) {
            output = this.buildHeader() + '\n\n' + output;
        }

        return output;
    }

    // ── 私有方法 ───────────────────────────────────

    /**
     * 生成文件头部元信息
     */
    private buildHeader(): string {
        const STYLE_LABELS: Record<TreeStyle, string> = {
            nestedYaml: 'Nested YAML',
            indented: 'Indented Text',
            indentedIcon: 'Indented with Icons',
            compactJson: 'Compact JSON',
            sExpr: 'S-Expression',
            flatPath: 'Flat Paths',
        };
        const timestamp = new Date().toISOString();
        return `Generated: ${timestamp}\nStyle: ${STYLE_LABELS[this.settings.treeStyle]}`;
    }

    /**
     * 将内容写入输出文件，自动创建父目录
     */
    private async writeOutputFile(content: string): Promise<void> {
        const { vault } = this.app;
        const path = this.settings.outputPath;

        // 确保父目录存在
        const lastSlash = path.lastIndexOf('/');
        if (lastSlash > 0) {
            const dir = path.substring(0, lastSlash);
            if (!vault.getAbstractFileByPath(dir)) {
                await vault.createFolder(dir);
            }
        }

        const existing = vault.getAbstractFileByPath(path);
        if (existing instanceof TFile) {
            await vault.modify(existing, content);
        } else {
            await vault.create(path, content);
        }
    }
}
