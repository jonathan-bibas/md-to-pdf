// Type declarations for modules without TypeScript support

declare module 'markdown-it-footnote' {
    import MarkdownIt from 'markdown-it';
    const footnote: MarkdownIt.PluginSimple;
    export default footnote;
}

declare module 'markdown-it-katex' {
    import MarkdownIt from 'markdown-it';
    const katex: MarkdownIt.PluginSimple;
    export default katex;
}
