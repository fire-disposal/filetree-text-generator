/**
 * 文件树风格类型
 */
export type TreeStyle =
    | 'nestedYaml'
    | 'indented'
    | 'indentedIcon'
    | 'compactJson'
    | 'sExpr'
    | 'flatPath';

/**
 * 排序方式
 */
export type SortOrder =
    | 'foldersFirst'
    | 'filesFirst'
    | 'nameAsc'
    | 'nameDesc';

/**
 * 插件设置接口
 */
export interface FileTreeSettings {
    /** 输出文件路径（相对于 vault 根目录） */
    outputPath: string;
    /** 文件树输出样式 */
    treeStyle: TreeStyle;
    /** 是否排除输出文件自身 */
    excludeSelf: boolean;
    /** 是否在顶部添加元信息头 */
    includeHeader: boolean;
    /** 忽略的文件夹列表 */
    ignoredFolders: string[];
    /** 最大深度（0 表示不限制） */
    maxDepth: number;
    /** 排序方式 */
    sortOrder: SortOrder;
    /** 是否将输出包裹在 Markdown 代码块中 */
    wrapInCodeBlock: boolean;
}

/**
 * 默认设置
 */
export const DEFAULT_SETTINGS: FileTreeSettings = {
    outputPath: 'file-tree.md',
    treeStyle: 'nestedYaml',
    excludeSelf: true,
    includeHeader: false,
    ignoredFolders: ['.obsidian', '.trash'],
    maxDepth: 0,
    sortOrder: 'foldersFirst',
    wrapInCodeBlock: false,
};

/**
 * 文件树节点结构
 */
export interface TreeNode {
    /** 节点名称（文件或文件夹名） */
    name: string;
    /** 节点类型 */
    type: 'folder' | 'file';
    /** 节点在 vault 中的相对路径 */
    path: string;
    /** 文件扩展名（仅 file 类型有） */
    extension?: string;
    /** 子节点（仅 folder 类型有） */
    children?: TreeNode[];
}

/**
 * 插件实例接口（供 settings 等模块使用，避免循环引用）
 */
export interface IFileTreePlugin {
    settings: FileTreeSettings;
    saveSettings(): Promise<void>;
    generateFileTree(): Promise<void>;
    getFileTreeText(): string;
}
