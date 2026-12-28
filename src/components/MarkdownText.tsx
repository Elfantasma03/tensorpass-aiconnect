import React from 'react';

interface MarkdownTextProps {
  content: string;
  className?: string;
}

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export function MarkdownText({ content, className = '' }: MarkdownTextProps) {
  const blocks = content.split(/\n{2,}/);

  return (
    <div className={`space-y-2.5 ${className}`}>
      {blocks.map((block, blockIndex) => {
        const lines = block.split('\n').filter((line) => line.trim().length > 0);
        const isBulletList = lines.length > 0 && lines.every((line) => line.trim().startsWith('- '));

        if (isBulletList) {
          return (
            <ul key={blockIndex} className="space-y-1.5 pl-4 text-slate-700 list-disc marker:text-slate-400">
              {lines.map((line, lineIndex) => (
                <li key={lineIndex} className="leading-relaxed">
                  {renderInlineBold(line.trim().slice(2))}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={blockIndex} className="leading-relaxed text-slate-700">
            {lines.map((line, lineIndex) => (
              <React.Fragment key={lineIndex}>
                {lineIndex > 0 && <br />}
                {renderInlineBold(line)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
