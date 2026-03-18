import { Plugin, Editor, MarkdownView } from 'obsidian';
import { EditorView, ViewPlugin, ViewUpdate } from "@codemirror/view";

export default class VimCursorTrail extends Plugin {
    async onload() {
        console.log('Loading Vim Cursor Trail');

        // 注册编辑器扩展
        this.registerEditorExtension(this.createCursorTrailPlugin());
    }

    createCursorTrailPlugin() {
        const pluginInstance = this;

        return ViewPlugin.fromClass(class {
            lastPos: number | null = null;

            constructor(public view: EditorView) {}

            update(update: ViewUpdate) {
                // 仅当光标位置改变时触发（例如 Vim 移动）
                if (update.selectionSet || update.docChanged) {
                    const head = update.state.selection.main.head;
                    
                    if (this.lastPos !== null && this.lastPos !== head) {
                        this.spawnTrail(this.lastPos);
                    }
                    this.lastPos = head;
                }
            }

            spawnTrail(pos: number) {
                const { view } = this;
                
                // 获取旧位置的坐标
                const coords = view.coordsAtPos(pos);
                if (!coords) return;

                // 获取编辑器容器的偏移量
                const rect = view.dom.getBoundingClientRect();

                // 创建拖影 div
                const trail = document.createElement('div');
                trail.className = 'cursor-trail cursor-trail-animate';

                // 设置大小（通常与光标大小一致）
                // Vim Block 光标大约是 10px 宽，20px 高，这里根据实际调整
                const isBlock = view.dom.querySelector('.cm-fat-cursor');
                
                trail.style.width = isBlock ? '10px' : '2px';
                trail.style.height = `${coords.bottom - coords.top}px`;
                trail.style.left = `${coords.left - rect.left}px`;
                trail.style.top = `${coords.top - rect.top}px`;

                // 插入到编辑器 DOM 中
                view.dom.appendChild(trail);

                // 动画结束后移除
                setTimeout(() => {
                    trail.remove();
                }, 300);
            }
        });
    }
}
