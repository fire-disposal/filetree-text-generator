import { TFile, TFolder, TAbstractFile } from 'obsidian';
import { TreeNode, FileTreeSettings, SortOrder } from './types';

/**
 * 从 Obsidian Vault 的文件夹递归构建文件树
 * @param folder - 起始文件夹
 * @param settings - 插件设置
 * @param currentDepth - 当前递归深度（内部使用）
 * @returns 文件树节点
 */
export function buildFileTree(
    folder: TFolder,
    settings: FileTreeSettings,
    currentDepth = 0,
): TreeNode {
    const node: TreeNode = {
        name: folder.name || 'Root',
        type: 'folder',
        path: folder.path,
        children: [],
    };

    // maxDepth 为 0 表示不限制深度
    if (settings.maxDepth > 0 && currentDepth >= settings.maxDepth) {
        return node;
    }

    const ignoredSet = new Set(settings.ignoredFolders);
    const sorted = sortChildren([...folder.children], settings.sortOrder);

    for (const child of sorted) {
        // 跳过忽略的文件夹
        if (ignoredSet.has(child.name)) continue;

        // 跳过输出文件自身
        if (settings.excludeSelf && child instanceof TFile && child.path === settings.outputPath) {
            continue;
        }

        if (child instanceof TFolder) {
            node.children!.push(buildFileTree(child, settings, currentDepth + 1));
        } else if (child instanceof TFile) {
            node.children!.push({
                name: child.name,
                type: 'file',
                path: child.path,
                extension: child.extension,
            });
        }
    }

    return node;
}

/**
 * 对子节点进行排序
 */
function sortChildren(children: TAbstractFile[], order: SortOrder): TAbstractFile[] {
    return children.sort((a, b) => {
        const aIsFolder = a instanceof TFolder;
        const bIsFolder = b instanceof TFolder;

        switch (order) {
            case 'foldersFirst':
                if (aIsFolder && !bIsFolder) return -1;
                if (!aIsFolder && bIsFolder) return 1;
                return a.name.localeCompare(b.name);
            case 'filesFirst':
                if (!aIsFolder && bIsFolder) return -1;
                if (aIsFolder && !bIsFolder) return 1;
                return a.name.localeCompare(b.name);
            case 'nameAsc':
                return a.name.localeCompare(b.name);
            case 'nameDesc':
                return b.name.localeCompare(a.name);
            default:
                return a.name.localeCompare(b.name);
        }
    });
}
