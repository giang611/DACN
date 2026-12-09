import { TextStyle } from '@tiptap/extension-text-style';

/**
 * Mở rộng TextStyle để hỗ trợ fontFamily và fontSize theo từng vùng văn bản được bôi đen
 * (hoặc từ vị trí con trỏ trở đi), đồng bộ chuẩn qua HTML và Yjs CRDT.
 */
export const CustomTextStyle = TextStyle.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      fontFamily: {
        default: null,
        parseHTML: (element) => element.style.fontFamily || null,
        renderHTML: (attributes) => {
          if (!attributes.fontFamily) return {};
          return { style: `font-family: ${attributes.fontFamily}` };
        },
      },
      fontSize: {
        default: null,
        parseHTML: (element) => element.style.fontSize || null,
        renderHTML: (attributes) => {
          if (!attributes.fontSize) return {};
          return { style: `font-size: ${attributes.fontSize}` };
        },
      },
    };
  },
});

