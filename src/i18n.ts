import zh from '../locales/zh.json';
import en from '../locales/en.json';

const locales: Record<string, Record<string, string>> = { zh, en };

let currentLang: Record<string, string> | null = null;

/**
 * 根据浏览器语言初始化国际化资源包
 */
export function initI18n(): void {
    const lang = window.navigator.language?.startsWith('zh') ? 'zh' : 'en';
    currentLang = locales[lang] ?? locales['en'];
}

/**
 * 获取国际化翻译文本
 * @param key - 翻译键
 * @returns 翻译后的文本，若未找到则返回 key 本身
 */
export function t(key: string): string {
    if (!currentLang) {
        initI18n();
    }
    return currentLang![key] ?? key;
}
