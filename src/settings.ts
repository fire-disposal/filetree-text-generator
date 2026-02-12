import { App, Plugin, PluginSettingTab, Setting, Notice } from 'obsidian';
import type { FileTreeSettings, IFileTreePlugin } from './types';
import { t } from './i18n';

/**
 * 文件树生成器设置面板
 */
export class FileTreeSettingTab extends PluginSettingTab {
    plugin: Plugin & IFileTreePlugin;

    constructor(app: App, plugin: Plugin & IFileTreePlugin) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const { containerEl } = this;
        containerEl.empty();
        containerEl.addClass('file-tree-generator-settings');

        // ── 基本设置 ─────────────────────────────────
        containerEl.createEl('h2', { text: t('fileTreeGeneratorSettings') });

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
                .onChange(async (value) => {
                    this.plugin.settings.treeStyle = value as FileTreeSettings['treeStyle'];
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName(t('sortOrder'))
            .setDesc(t('sortOrderDesc'))
            .addDropdown(dropdown => dropdown
                .addOption('foldersFirst', t('sortFoldersFirst'))
                .addOption('filesFirst', t('sortFilesFirst'))
                .addOption('nameAsc', t('sortNameAsc'))
                .addOption('nameDesc', t('sortNameDesc'))
                .setValue(this.plugin.settings.sortOrder)
                .onChange(async (value) => {
                    this.plugin.settings.sortOrder = value as FileTreeSettings['sortOrder'];
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName(t('maxDepth'))
            .setDesc(t('maxDepthDesc'))
            .addText(text => text
                .setPlaceholder('0')
                .setValue(String(this.plugin.settings.maxDepth))
                .onChange(async (value) => {
                    const num = parseInt(value, 10);
                    this.plugin.settings.maxDepth = isNaN(num) || num < 0 ? 0 : num;
                    await this.plugin.saveSettings();
                }));

        // ── 开关选项 ─────────────────────────────────
        new Setting(containerEl)
            .setName(t('excludeSelf'))
            .setDesc(t('excludeSelfDesc'))
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.excludeSelf)
                .onChange(async (value) => {
                    this.plugin.settings.excludeSelf = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName(t('includeHeader'))
            .setDesc(t('includeHeaderDesc'))
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.includeHeader)
                .onChange(async (value) => {
                    this.plugin.settings.includeHeader = value;
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName(t('wrapInCodeBlock'))
            .setDesc(t('wrapInCodeBlockDesc'))
            .addToggle(toggle => toggle
                .setValue(this.plugin.settings.wrapInCodeBlock)
                .onChange(async (value) => {
                    this.plugin.settings.wrapInCodeBlock = value;
                    await this.plugin.saveSettings();
                }));

        // ── 忽略文件夹 ──────────────────────────────
        new Setting(containerEl)
            .setName(t('ignoredFolders'))
            .setDesc(t('ignoredFoldersDesc'))
            .addTextArea(text => {
                text.inputEl.rows = 3;
                text.inputEl.cols = 50;
                text
                    .setPlaceholder('.obsidian, .trash, temp')
                    .setValue(this.plugin.settings.ignoredFolders.join(', '))
                    .onChange(async (value) => {
                        this.plugin.settings.ignoredFolders = value
                            .split(',')
                            .map(f => f.trim())
                            .filter(f => f.length > 0);
                        await this.plugin.saveSettings();
                    });
            });

        // ── 快捷操作 ─────────────────────────────────
        containerEl.createEl('h3', { text: t('actions') });

        new Setting(containerEl)
            .setName(t('writeNow'))
            .setDesc(t('writeNowDesc'))
            .addButton(btn => btn
                .setButtonText(t('writeNowBtn'))
                .setCta()
                .onClick(async () => {
                    try {
                        await this.plugin.generateFileTree();
                    } catch (err: unknown) {
                        const msg = err instanceof Error ? err.message : String(err);
                        new Notice(t('fileTreeError') + msg);
                    }
                }));

        new Setting(containerEl)
            .setName(t('copyNow'))
            .setDesc(t('copyNowDesc'))
            .addButton(btn => btn
                .setButtonText(t('copyNowBtn'))
                .onClick(async () => {
                    try {
                        const text = this.plugin.getFileTreeText();
                        await navigator.clipboard.writeText(text);
                        new Notice(t('copySuccess'));
                    } catch (err: unknown) {
                        const msg = err instanceof Error ? err.message : String(err);
                        new Notice(t('copyError') + msg);
                    }
                }));

        // ── 使用说明 ─────────────────────────────────
        containerEl.createEl('h3', { text: t('usage') });

        const styleDescriptions: Array<[string, string]> = [
            ['nestedYaml', 'usageNestedYaml'],
            ['indented', 'usageIndented'],
            ['indentedIcon', 'usageIndentedIcon'],
            ['compactJson', 'usageCompactJson'],
            ['sExpr', 'usageSExpr'],
            ['flatPath', 'usageFlatPath'],
        ];

        const list = containerEl.createEl('ul');
        for (const [styleKey, descKey] of styleDescriptions) {
            list.createEl('li', { text: `${t(styleKey)}: ${t(descKey)}` });
        }

        containerEl.createEl('p', { text: t('trigger') });
        const triggerList = containerEl.createEl('ul');
        triggerList.createEl('li', { text: t('triggerRibbon') });
        triggerList.createEl('li', { text: t('triggerCommand') });
    }
}
