import React, { memo } from 'react';

/**
 * Format teks Markdown sederhana (bold, list, newline, bullet) menjadi elemen React bersih
 * tanpa tanda ** atau format mentah yang aneh.
 */
function FormattedText({ content }) {
  if (!content) return null;

  // Pisahkan baris
  const lines = content.split('\n');

  return (
    <div className="space-y-1.5 leading-relaxed text-xs sm:text-sm">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lineIdx} className="h-1.5" />;

        // Deteksi bullet point (* atau - atau angka)
        const isBullet = trimmed.startsWith('* ') || trimmed.startsWith('- ') || /^\d+\.\s/.test(trimmed);
        const cleanLine = trimmed.replace(/^(\*|-|\d+\.)\s+/, '');

        // Parse format bold (**text**)
        const parts = cleanLine.split(/(\*\*.*?\*\*)/g);

        const renderedContent = parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            const boldText = part.slice(2, -2);
            return (
              <strong key={partIdx} className="font-bold text-slate-900 dark:text-white">
                {boldText}
              </strong>
            );
          }
          return part;
        });

        if (isBullet) {
          return (
            <div key={lineIdx} className="flex items-start gap-2 pl-1">
              <span className="text-blue-500 font-bold leading-tight select-none">•</span>
              <div className="flex-1">{renderedContent}</div>
            </div>
          );
        }

        return <div key={lineIdx}>{renderedContent}</div>;
      })}
    </div>
  );
}

export default memo(FormattedText);
