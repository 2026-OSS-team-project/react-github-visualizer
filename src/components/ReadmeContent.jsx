import Markdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import remarkGfm from 'remark-gfm';
import { createUrlTransform, decodeBase64Utf8, isMarkdownFile } from '../utils/readme';

function ReadmeContent({ readme }) {
  const text = decodeBase64Utf8(readme.content);

  // README.rst, README.txt and the like are shown as they are
  if (!isMarkdownFile(readme.name)) {
    return <pre className="whitespace-pre-wrap break-words text-sm text-gray-800 dark:text-gray-200">{text}</pre>;
  }

  const urlTransform = createUrlTransform(readme);

  return (
    <div className="prose dark:prose-invert max-w-none break-words prose-img:inline-block prose-img:my-1 prose-code:before:content-none prose-code:after:content-none">
      <Markdown
        remarkPlugins={[remarkGfm]}
        // Order matters: parse the embedded HTML first, then strip anything unsafe from it
        rehypePlugins={[rehypeRaw, rehypeSanitize]}
        urlTransform={urlTransform}
        components={{
          // react-markdown also passes `node`, which must not reach the DOM
          a: (props) => <a {...props} node={undefined} target="_blank" rel="noopener noreferrer" />,
          // urlTransform does not cover srcset (used by <picture> for light/dark images)
          source: (props) => (
            <source {...props} node={undefined} srcSet={props.srcSet && urlTransform(props.srcSet, 'src')} />
          ),
          table: (props) => (
            <div className="overflow-x-auto">
              <table {...props} node={undefined} />
            </div>
          ),
        }}
      >
        {text}
      </Markdown>
    </div>
  );
}

export default ReadmeContent;
