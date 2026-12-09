import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

export default function Markdown({ children, className = '' }) {
  return (
    <div className={`prose prose-zinc max-w-none dark:prose-invert prose-a:text-indigo-500 prose-pre:bg-zinc-900 ${className}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>{children || ''}</ReactMarkdown>
    </div>
  );
}
