// The language of the browser preview and of the names it makes up: ?lang=en|zh, otherwise the browser's (T14.4, T24.1).
const asked = new URLSearchParams(location.search).get('lang');
export const previewLanguage = asked === 'en' || asked === 'zh' ? asked : 'system';
export const previewIsEnglish =
  previewLanguage === 'en' || (previewLanguage === 'system' && !/^zh/i.test(navigator.language));
export const sampleName = (name) => `${name} · ${previewIsEnglish ? 'sample' : '示例'}`;
export const SAMPLE_SOURCE = previewIsEnglish ? 'Sample source' : '示例来源';
