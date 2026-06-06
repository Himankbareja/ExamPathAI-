import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

export default function ChatMessage({ role, content }) {
  const isUser = role === "user";

  return (
    <div className={`chat-message ${isUser ? "user-message" : "ai-message"}`}>
      <div className="message-avatar">
        {isUser ? (
          <div className="avatar-badge user-badge">You</div>
        ) : (
          <div className="avatar-badge ai-badge">AI</div>
        )}
      </div>
      <div className="message-content">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            p: ({ node, ...props }) => <p {...props} />,
            code: ({ node, inline, className, children, ...props }) => {
              const match = /language-(\w+)/.exec(className || "");
              return !inline && match ? (
                <pre className="code-block">
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              ) : (
                <code className="inline-code" {...props}>
                  {children}
                </code>
              );
            },
            ul: ({ node, ...props }) => <ul className="markdown-list" {...props} />,
            ol: ({ node, ...props }) => <ol className="markdown-list ordered" {...props} />,
            li: ({ node, ...props }) => <li {...props} />,
            blockquote: ({ node, ...props }) => <blockquote className="markdown-blockquote" {...props} />,
            strong: ({ node, ...props }) => <strong {...props} />,
            em: ({ node, ...props }) => <em {...props} />,
            h1: ({ node, ...props }) => <h3 {...props} />,
            h2: ({ node, ...props }) => <h4 {...props} />,
            h3: ({ node, ...props }) => <h5 {...props} />,
            table: ({ node, ...props }) => <table className="markdown-table" {...props} />,
            thead: ({ node, ...props }) => <thead {...props} />,
            tbody: ({ node, ...props }) => <tbody {...props} />,
            tr: ({ node, ...props }) => <tr {...props} />,
            td: ({ node, ...props }) => <td {...props} />,
            th: ({ node, ...props }) => <th {...props} />
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
