
import React from 'react';

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  // Simple regex-based markdown light renderer
  const formatted = content
    .split('\n')
    .map((line, i) => {
      // Bold
      let l = line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-blue-400 font-bold">$1</strong>');
      // Bullet points
      if (l.trim().startsWith('* ') || l.trim().startsWith('- ')) {
        return `<li class="ml-4 mb-2 list-disc">${l.trim().substring(2)}</li>`;
      }
      // Heading 3
      if (l.startsWith('### ')) {
        return `<h3 class="text-lg font-bold mt-4 mb-2 text-slate-100 border-l-4 border-blue-500 pl-3">${l.substring(4)}</h3>`;
      }
      return `<p class="mb-2 leading-relaxed text-slate-300">${l}</p>`;
    })
    .join('');

  return (
    <div 
      className="prose prose-invert max-w-none"
      dangerouslySetInnerHTML={{ __html: formatted }} 
    />
  );
};

export default MarkdownRenderer;
