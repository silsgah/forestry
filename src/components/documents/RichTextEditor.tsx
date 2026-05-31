'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import './editor.css';

interface RichTextEditorProps {
  value?: string;
  onChange?: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({ value, onChange, placeholder }: RichTextEditorProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({
        placeholder: placeholder || 'Start typing your document content...',
      }),
    ],
    content: value || '',
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    editorProps: {
      attributes: {
        spellcheck: 'true',
      },
    },
  });

  if (!editor) return null;

  const charCount = editor.storage.characterCount?.characters?.() ?? editor.getText().length;
  const wordCount = editor.getText().split(/\s+/).filter(Boolean).length;

  return (
    <div className="editor-wrap">
      {/* Toolbar */}
      <div className="editor-toolbar">
        {/* Text Style Group */}
        <div className="editor-toolbar-group">
          <button type="button" className={`editor-btn ${editor.isActive('heading', { level: 1 }) ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} title="Heading 1">
            H1
          </button>
          <button type="button" className={`editor-btn ${editor.isActive('heading', { level: 2 }) ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} title="Heading 2">
            H2
          </button>
          <button type="button" className={`editor-btn ${editor.isActive('heading', { level: 3 }) ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} title="Heading 3">
            H3
          </button>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Format Group */}
        <div className="editor-toolbar-group">
          <button type="button" className={`editor-btn ${editor.isActive('bold') ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleBold().run()} title="Bold"
            style={{ fontWeight: 800 }}>
            B
          </button>
          <button type="button" className={`editor-btn ${editor.isActive('italic') ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleItalic().run()} title="Italic"
            style={{ fontStyle: 'italic' }}>
            I
          </button>
          <button type="button" className={`editor-btn ${editor.isActive('underline') ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleUnderline().run()} title="Underline"
            style={{ textDecoration: 'underline' }}>
            U
          </button>
          <button type="button" className={`editor-btn ${editor.isActive('strike') ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleStrike().run()} title="Strikethrough"
            style={{ textDecoration: 'line-through' }}>
            S
          </button>
        </div>

        <div className="editor-toolbar-divider" />

        {/* List Group */}
        <div className="editor-toolbar-group">
          <button type="button" className={`editor-btn ${editor.isActive('bulletList') ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleBulletList().run()} title="Bullet List">
            ☰
          </button>
          <button type="button" className={`editor-btn ${editor.isActive('orderedList') ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleOrderedList().run()} title="Numbered List">
            1.
          </button>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Alignment Group */}
        <div className="editor-toolbar-group">
          <button type="button" className={`editor-btn ${editor.isActive({ textAlign: 'left' }) ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().setTextAlign('left').run()} title="Align Left">
            ≡
          </button>
          <button type="button" className={`editor-btn ${editor.isActive({ textAlign: 'center' }) ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().setTextAlign('center').run()} title="Align Center">
            ≡
          </button>
          <button type="button" className={`editor-btn ${editor.isActive({ textAlign: 'right' }) ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().setTextAlign('right').run()} title="Align Right">
            ≡
          </button>
          <button type="button" className={`editor-btn ${editor.isActive({ textAlign: 'justify' }) ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().setTextAlign('justify').run()} title="Justify">
            ≡
          </button>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Block Group */}
        <div className="editor-toolbar-group">
          <button type="button" className={`editor-btn ${editor.isActive('blockquote') ? 'is-active' : ''}`}
            onClick={() => editor.chain().focus().toggleBlockquote().run()} title="Quote">
            "
          </button>
          <button type="button" className="editor-btn"
            onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Divider">
            ―
          </button>
        </div>

        <div className="editor-toolbar-divider" />

        {/* Undo/Redo */}
        <div className="editor-toolbar-group">
          <button type="button" className="editor-btn"
            onClick={() => editor.chain().focus().undo().run()}
            disabled={!editor.can().undo()} title="Undo"
            style={{ opacity: editor.can().undo() ? 1 : 0.3 }}>
            ↶
          </button>
          <button type="button" className="editor-btn"
            onClick={() => editor.chain().focus().redo().run()}
            disabled={!editor.can().redo()} title="Redo"
            style={{ opacity: editor.can().redo() ? 1 : 0.3 }}>
            ↷
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="editor-content">
        <EditorContent editor={editor} />
      </div>

      {/* Footer */}
      <div className="editor-footer">
        <span>{wordCount} words • {charCount} characters</span>
        <span>Rich Text Editor</span>
      </div>
    </div>
  );
}
