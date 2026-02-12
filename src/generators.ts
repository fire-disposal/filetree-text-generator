import { TreeNode, TreeStyle } from './types';

// ─────────────────────────────────────────────────────────
//  公共入口
// ─────────────────────────────────────────────────────────

/**
 * 根据指定的样式生成文件树文本
 */
export function generateTree(tree: TreeNode, style: TreeStyle): string {
    switch (style) {
        case 'nestedYaml':   return generateNestedYaml(tree);
        case 'indented':     return generateIndented(tree);
        case 'indentedIcon': return generateIndentedIcon(tree);
        case 'compactJson':  return generateCompactJson(tree);
        case 'sExpr':        return generateSExpr(tree);
        case 'flatPath':     return generateFlatPath(tree);
        default:             return generateNestedYaml(tree);
    }
}

// ─────────────────────────────────────────────────────────
//  嵌套 YAML 格式
// ─────────────────────────────────────────────────────────

function generateNestedYaml(tree: TreeNode): string {
    return nodeToYaml(tree, 0).trimEnd();
}

function nodeToYaml(node: TreeNode, indent: number): string {
    const pad = '  '.repeat(indent);

    if (node.type === 'file') {
        return `${pad}- ${node.name}\n`;
    }

    // folder
    let result = `${pad}${node.name}:`;
    if (!node.children || node.children.length === 0) {
        return result + ' {}\n';
    }
    result += '\n';
    for (const child of node.children) {
        result += nodeToYaml(child, indent + 1);
    }
    return result;
}

// ─────────────────────────────────────────────────────────
//  缩进树形格式（├── └── │）
// ─────────────────────────────────────────────────────────

function generateIndented(tree: TreeNode): string {
    return renderTree(tree, '', true, true, false).trimEnd();
}

/**
 * 通用递归渲染：支持有/无图标两种模式
 */
function renderTree(
    node: TreeNode,
    prefix: string,
    isLast: boolean,
    isRoot: boolean,
    withIcons: boolean,
): string {
    let result = '';

    if (isRoot) {
        const icon = withIcons ? '📁 ' : '';
        result += `${icon}${node.name}/\n`;
    } else {
        const connector = isLast ? '└── ' : '├── ';
        const suffix = node.type === 'folder' ? '/' : '';

        if (withIcons) {
            const icon = node.type === 'folder'
                ? '📁 '
                : getFileIcon(node.extension ?? '') + ' ';
            result += `${prefix}${connector}${icon}${node.name}${suffix}\n`;
        } else {
            result += `${prefix}${connector}${node.name}${suffix}\n`;
        }
    }

    if (node.children && node.children.length > 0) {
        const childPrefix = isRoot ? '' : prefix + (isLast ? '    ' : '│   ');
        for (let i = 0; i < node.children.length; i++) {
            const childIsLast = i === node.children.length - 1;
            result += renderTree(node.children[i], childPrefix, childIsLast, false, withIcons);
        }
    }

    return result;
}

// ─────────────────────────────────────────────────────────
//  带图标缩进树形格式
// ─────────────────────────────────────────────────────────

function generateIndentedIcon(tree: TreeNode): string {
    return renderTree(tree, '', true, true, true).trimEnd();
}

// ─────────────────────────────────────────────────────────
//  紧凑 JSON 格式
// ─────────────────────────────────────────────────────────

function generateCompactJson(tree: TreeNode): string {
    return JSON.stringify(nodeToCompact(tree), null, 2);
}

function nodeToCompact(node: TreeNode): unknown {
    if (node.type === 'file') {
        return node.name;
    }
    return [node.name, (node.children ?? []).map(nodeToCompact)];
}

// ─────────────────────────────────────────────────────────
//  S 表达式
// ─────────────────────────────────────────────────────────

function generateSExpr(tree: TreeNode): string {
    return nodeToSExpr(tree);
}

function nodeToSExpr(node: TreeNode): string {
    if (node.type === 'file') {
        // 文件名含空格时用引号包裹
        return node.name.includes(' ') ? `"${node.name}"` : node.name;
    }
    const name = node.name.includes(' ') ? `"${node.name}"` : node.name;
    const children = (node.children ?? []).map(nodeToSExpr).join(' ');
    return `(folder ${name}${children ? ' ' + children : ''})`;
}

// ─────────────────────────────────────────────────────────
//  路径展开（Flat Path）
// ─────────────────────────────────────────────────────────

function generateFlatPath(tree: TreeNode): string {
    const paths: string[] = [];
    collectPaths(tree, '', paths);
    return paths.join('\n');
}

function collectPaths(node: TreeNode, prefix: string, paths: string[]): void {
    const current = prefix ? `${prefix}/${node.name}` : node.name;

    if (node.type === 'file') {
        paths.push(current);
        return;
    }

    // 空文件夹也输出，以 / 结尾标识
    if (!node.children || node.children.length === 0) {
        paths.push(current + '/');
        return;
    }

    for (const child of node.children) {
        collectPaths(child, current, paths);
    }
}

// ─────────────────────────────────────────────────────────
//  文件图标映射
// ─────────────────────────────────────────────────────────

const ICON_MAP: Record<string, string> = {
    // 文档
    md: '📝', txt: '📄', pdf: '📕', doc: '📕', docx: '📕', rtf: '📄',
    // 图片
    png: '🖼️', jpg: '🖼️', jpeg: '🖼️', gif: '🖼️', svg: '🖼️',
    webp: '🖼️', bmp: '🖼️', ico: '🖼️', avif: '🖼️',
    // 音频
    mp3: '🎵', wav: '🎵', flac: '🎵', ogg: '🎵', aac: '🎵', m4a: '🎵',
    // 视频
    mp4: '🎬', mkv: '🎬', avi: '🎬', mov: '🎬', webm: '🎬', wmv: '🎬',
    // 压缩包
    zip: '📦', rar: '📦', '7z': '📦', tar: '📦', gz: '📦', bz2: '📦',
    // 编程
    js: '📜', ts: '📜', jsx: '📜', tsx: '📜',
    py: '🐍', java: '☕', go: '📜', rs: '📜', c: '📜', cpp: '📜', h: '📜',
    rb: '📜', php: '📜', swift: '📜', kt: '📜',
    css: '🎨', scss: '🎨', less: '🎨', sass: '🎨',
    html: '🌐', htm: '🌐', xml: '🌐', vue: '🌐', svelte: '🌐',
    json: '📋', yaml: '📋', yml: '📋', toml: '📋',
    // 数据
    csv: '📊', xls: '📊', xlsx: '📊', db: '📊', sqlite: '📊', sql: '📊',
    // 配置
    ini: '⚙️', conf: '⚙️', cfg: '⚙️', env: '⚙️',
    // 脚本 / 工具
    sh: '🔧', bat: '🔧', ps1: '🔧', cmd: '🔧',
    // Obsidian 专用
    canvas: '🎨', excalidraw: '🎨',
    // 字体
    ttf: '🔤', otf: '🔤', woff: '🔤', woff2: '🔤',
};

function getFileIcon(extension: string): string {
    return ICON_MAP[extension.toLowerCase()] ?? '📄';
}
