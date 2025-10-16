import React, { useState, useRef, useEffect } from 'react';

interface TinymceEditorProps {
  initialvalue?: string;
  onChange?: (content: string) => void;
  height?: number;
  placeholder?: string;
}

const TinymceEditor: React.FC<TinymceEditorProps> = ({ 
  initialvalue = '', 
  onChange,
  height = 500,
  placeholder = 'Enter your content here...'
}) => {
  const [content, setContent] = useState(initialvalue);
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);

  // Handle content changes
  useEffect(() => {
    if (onChange) {
      onChange(content);
    }
  }, [content, onChange]);

  // Update content when initialvalue changes
  useEffect(() => {
    setContent(initialvalue);
  }, [initialvalue]);

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key) {
        case 'b':
          e.preventDefault();
          formatText('**');
          break;
        case 'i':
          e.preventDefault();
          formatText('*');
          break;
        case 'u':
          e.preventDefault();
          formatText('_');
          break;
      }
    }
  };

  // Simple text formatting
  const formatText = (wrapper: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = content.substring(start, end);
    
    if (selectedText) {
      const wrappedText = `${wrapper}${selectedText}${wrapper}`;
      const newContent = content.substring(0, start) + wrappedText + content.substring(end);
      setContent(newContent);
      
      // Update cursor position
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + wrapper.length;
          textareaRef.current.selectionEnd = start + wrapper.length + selectedText.length;
        }
      }, 0);
    }
  };

  // Apply formatting functions
  const applyBold = () => formatText('**');
  const applyItalic = () => formatText('*');
  const applyUnderline = () => formatText('_');
  const applyStrikethrough = () => formatText('~~');

  // Insert special characters
  const insertCharacter = (char: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    const newContent = content.substring(0, start) + char + content.substring(end);
    setContent(newContent);
    
    // Update cursor position
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.selectionStart = start + char.length;
        textareaRef.current.selectionEnd = start + char.length;
      }
    }, 0);
  };

  // Toolbar buttons
  const ToolbarButton = ({ 
    onClick, 
    children, 
    title,
    active = false
  }: { 
    onClick: () => void; 
    children: React.ReactNode; 
    title: string;
    active?: boolean;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`toolbar-button ${active ? 'active' : ''}`}
      onMouseDown={(e) => e.preventDefault()} // Prevent losing focus
    >
      {children}
    </button>
  );

  return (
    <div 
      className="tinymce-editor"
    >
      {/* Toolbar */}
      <div
        ref={toolbarRef}
        className="editor-toolbar"
      >
        <ToolbarButton onClick={applyBold} title="Bold (Ctrl+B)">
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton onClick={applyItalic} title="Italic (Ctrl+I)">
          <em>I</em>
        </ToolbarButton>
        <ToolbarButton onClick={applyUnderline} title="Underline (Ctrl+U)">
          <span className="underline">U</span>
        </ToolbarButton>
        <ToolbarButton onClick={applyStrikethrough} title="Strikethrough">
          <span className="line-through">S</span>
        </ToolbarButton>
        
        <div className="toolbar-divider" />
        
        <ToolbarButton onClick={() => insertCharacter('•')} title="Bullet List">
          •
        </ToolbarButton>
        <ToolbarButton onClick={() => insertCharacter('1. ')} title="Numbered List">
          1.
        </ToolbarButton>
        
        <div className="toolbar-divider" />
        
        <ToolbarButton onClick={() => insertCharacter('**Heading**\n')} title="Heading">
          H
        </ToolbarButton>
        <ToolbarButton onClick={() => insertCharacter('[Link](url)')} title="Insert Link">
          🔗
        </ToolbarButton>
        <ToolbarButton onClick={() => insertCharacter('![Image](image-url)')} title="Insert Image">
          🖼️
        </ToolbarButton>
      </div>
      
      {/* Editor Area */}
      <div 
        className="editor-wrapper"
      >
        <textarea
          ref={textareaRef}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder}
          className="editor-textarea"
          style={{ '--editor-height': `${height}px` } as React.CSSProperties}
        />
        
        {/* Placeholder when empty and not focused */}
        {!content && !isFocused && (
          <div 
            className="editor-placeholder"
          >
            {placeholder}
          </div>
        )}
      </div>
      
      {/* Status Bar */}
      <div
        className="editor-statusbar"
      >
        <div>
          Words: {content.trim() ? content.trim().split(/\s+/).length : 0}
        </div>
        <div>
          Characters: {content.length}
        </div>
      </div>
    </div>
  );
};

export default TinymceEditor;